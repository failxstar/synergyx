import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Mail,
  MessageCircle,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Send,
  SquarePen,
  X,
} from 'lucide-react';
import type { AiProjectBrief } from '@synergyx/shared';
import { SITE_CONFIG } from '@/config/site';
import { Button } from '@/components/system/Button';
import { apiUrl } from '@/utils/api';
import { emailEnquiryCopy } from '@/utils/enquiryEmail';
import { ChatText } from './ChatText';

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  brief?: AiProjectBrief;
  isError?: boolean;
  /** On a failed reply: the visitor's message, so it can be sent again. */
  retry?: string;
  savedReference?: string;
  at?: number;
}

interface StreamEvent {
  text?: string;
  done?: boolean;
  reply?: string;
  brief?: AiProjectBrief;
  error?: string;
}

/** Give up when the server sends nothing for this long. */
const IDLE_TIMEOUT_MS = 45_000;
const MAX_MESSAGE_CHARS = 1500;

const now = () => Date.now();
const clock = (at: number) =>
  new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const INITIAL_MESSAGE: ChatTurn = {
  role: 'model',
  text: 'Welcome to INSYRAA. Ask about our services, work and process, or tell me what you want to build and I can prepare a project brief.',
};

export const SynergyXConsultant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [savingBrief, setSavingBrief] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const [sessionId] = useState(() => `sess_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`);
  const requestAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, streamingText, isOpen]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener('insyraa:open-consultant', onOpen);
    return () => window.removeEventListener('insyraa:open-consultant', onOpen);
  }, []);

  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => requestAbortRef.current?.abort();
  }, []);

  const cleanWhatsapp = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  const sendMessage = async (textToSend: string, base: ChatTurn[] = turns) => {
    const trimmed = textToSend.trim();
    if (!trimmed || requestAbortRef.current) return;

    // Failed exchanges are left out, so the model only sees what was really said.
    const historyPayload = base
      .filter((t, i) => i > 0 && !t.isError && !base[i + 1]?.isError)
      .slice(-24)
      .map((t) => ({ role: t.role, text: t.text.slice(0, 1200) }));

    setTurns([...base, { role: 'user', text: trimmed, at: now() }]);
    setInput('');
    setIsLoading(true);
    setStreamingText('');
    setSaveError(null);
    const controller = new AbortController();
    requestAbortRef.current = controller;
    let timedOut = false;
    let timer = 0;
    const waitForMore = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, IDLE_TIMEOUT_MS);
    };
    const addReply = (turn: Omit<ChatTurn, 'role' | 'at'>) =>
      setTurns((prev) => [...prev, { role: 'model', at: now(), ...turn }]);
    const fail = (text: string) => addReply({ text, isError: true, retry: trimmed });
    waitForMore();

    try {
      const res = await fetch(apiUrl('/api/ai/chat/stream'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sessionId,
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        // A missing backend answers with plain text, so the body may not be JSON.
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        fail(
          data.error || 'The assistant cannot be reached right now. You can use /contact instead.'
        );
        return;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/event-stream') || !res.body) {
        const data = (await res.json()) as {
          reply?: string;
          brief?: AiProjectBrief;
          error?: string;
        };
        if (data.error || !data.reply) {
          fail(data.error || 'The assistant sent an empty reply.');
        } else {
          addReply({ text: data.reply, brief: data.brief });
        }
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamedReply = '';
      let finalReply = '';
      let finalBrief: AiProjectBrief | undefined;
      let streamError = '';
      let completed = false;

      const consumeEvent = (rawEvent: string) => {
        const dataLine = rawEvent.split(/\r?\n/).find((line) => line.startsWith('data:'));
        if (!dataLine) return;

        const event = JSON.parse(dataLine.slice(5).trim()) as StreamEvent;
        if (event.text) {
          streamedReply += event.text;
          setStreamingText(streamedReply);
        }
        if (event.done) {
          completed = true;
          finalReply = event.reply || streamedReply;
          finalBrief = event.brief;
          streamError = event.error || '';
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        waitForMore();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        events.forEach(consumeEvent);
        if (done) break;
      }
      if (buffer.trim()) consumeEvent(buffer);

      if (streamError) {
        fail(streamError);
      } else if (!completed || !finalReply) {
        fail('The reply was cut off before it finished.');
      } else {
        addReply({ text: finalReply, brief: finalBrief });
      }
    } catch (error) {
      if (timedOut) {
        fail('The assistant took too long to reply.');
      } else if (!(error instanceof DOMException && error.name === 'AbortError')) {
        fail('Connection failed. Check your network, or reach us on the Contact page.');
      }
    } finally {
      window.clearTimeout(timer);
      if (requestAbortRef.current === controller) {
        requestAbortRef.current = null;
        setStreamingText(null);
        setIsLoading(false);
      }
    }
  };

  const startOver = () => {
    requestAbortRef.current?.abort();
    requestAbortRef.current = null;
    setTurns([INITIAL_MESSAGE]);
    setStreamingText(null);
    setIsLoading(false);
    setSaveError(null);
    setInput('');
  };

  const confirmAndSaveBrief = async (brief: AiProjectBrief) => {
    setSavingBrief(true);
    setSaveError(null);
    const enquiry = {
      fullName: brief.name,
      email: brief.email,
      company: brief.businessType,
      service: brief.recommendedService,
      budgetBand: brief.budgetBand,
      timeline: brief.timeline,
      projectDescription: `${brief.goal}\n\nAI Summary: ${brief.summary}`,
      preferredContact: 'Email' as const,
      source: 'ai_consultant' as const,
    };
    try {
      const res = await fetch(apiUrl('/api/enquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify(enquiry),
      });

      const data = (await res.json()) as { referenceId?: string; error?: string };
      if (!res.ok || !data.referenceId) {
        setSaveError(data.error || 'Could not save brief. Use the Contact form instead.');
      } else {
        emailEnquiryCopy(enquiry, data.referenceId);
        setTurns((prev) =>
          prev.map((turn) =>
            turn.brief === brief ? { ...turn, savedReference: data.referenceId } : turn
          )
        );
      }
    } catch {
      setSaveError('Connection error while saving brief. Use the Contact form instead.');
    } finally {
      setSavingBrief(false);
    }
  };

  return (
    <div className="consultant-anchor fixed right-4 z-30 flex flex-col items-end sm:right-6">
      {isOpen && (
        <div
          role="dialog"
          aria-label="INSYRAA AI Consultant"
          className="consultant-panel glass-overlay mb-3 flex w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[var(--color-border-strong)]"
          style={{ boxShadow: 'var(--color-shadow-overlay)' }}
        >
          <div className="flex items-center justify-between border-b border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-[var(--color-fg)]">
                  INSYRAA AI Consultant
                </h2>
                <p className="text-xs text-[var(--color-fg-subtle)]">
                  Project discovery &amp; brief builder
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Start a new conversation"
              title="Start a new conversation"
              disabled={turns.length === 1}
              onClick={startOver}
              className="ml-auto rounded-lg p-2 text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer disabled:cursor-default disabled:opacity-40"
            >
              <SquarePen className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Minimize AI Consultant"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-2 text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          </div>

          <div
            role="log"
            aria-label="Conversation"
            className="flex-1 overflow-y-auto overscroll-contain bg-[var(--color-bg)] p-4 space-y-3"
          >
            {turns.map((turn, idx) => (
              <div
                key={idx}
                className={`sx-bubble flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-[var(--color-accent)] text-white rounded-tr-sm'
                      : turn.isError
                        ? 'border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] text-[var(--color-accent-warm)] rounded-tl-sm'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg)] rounded-tl-sm'
                  }`}
                >
                  <ChatText text={turn.text} onNavigate={() => setIsOpen(false)} />
                </div>
                {turn.retry && idx === turns.length - 1 && (
                  <button
                    type="button"
                    onClick={() => sendMessage(turn.retry!, turns.slice(0, -2))}
                    className="mt-1 inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--color-accent-text)] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" /> Try again
                  </button>
                )}
                {turn.at && (
                  <span className="mt-1 px-1 text-[0.6875rem] text-[var(--color-fg-subtle)]">
                    {clock(turn.at)}
                  </span>
                )}

                {turn.brief && (
                  <div className="mt-2 w-full rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-surface)] p-3.5 text-xs space-y-1.5">
                    <p className="uppercase tracking-wider text-[var(--color-accent-text)] font-semibold">
                      Project Brief Ready for Review
                    </p>
                    <p>
                      <strong>Name:</strong> {turn.brief.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {turn.brief.email}
                    </p>
                    <p>
                      <strong>Business:</strong> {turn.brief.businessType}
                    </p>
                    <p>
                      <strong>Service:</strong> {turn.brief.recommendedService}
                    </p>
                    <p>
                      <strong>Budget:</strong> {turn.brief.budgetBand}
                    </p>
                    <p>
                      <strong>Timeline:</strong> {turn.brief.timeline}
                    </p>
                    <p className="text-[var(--color-fg-muted)] pt-1">{turn.brief.summary}</p>

                    {turn.savedReference ? (
                      <div className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] p-2 text-[var(--color-badge-live-fg)]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Saved as enquiry {turn.savedReference}</span>
                      </div>
                    ) : (
                      <div className="pt-2">
                        {saveError && (
                          <p className="text-[var(--color-accent-warm)] mb-1.5">{saveError}</p>
                        )}
                        <Button
                          size="sm"
                          variant="primary"
                          className="w-full"
                          disabled={savingBrief}
                          onClick={() => confirmAndSaveBrief(turn.brief!)}
                        >
                          {savingBrief ? 'Saving...' : 'Confirm & Save as Enquiry'}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
                  {streamingText ? (
                    <span className="block whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--color-fg)]">
                      <ChatText text={streamingText.split('```')[0]} />
                    </span>
                  ) : (
                    <span role="status" aria-label="Assistant is typing" className="sx-typing">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {turns.length === 1 && (
            <div className="border-t border-[var(--color-divider)] bg-[var(--color-surface-elevated)] px-3 py-2 flex flex-wrap gap-1.5">
              {[
                'What services do you offer?',
                'Help me scope a project',
                'Tell me about your past work',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] p-3 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-end gap-2"
            >
              <textarea
                rows={1}
                maxLength={MAX_MESSAGE_CHARS}
                autoFocus={window.matchMedia('(pointer: fine)').matches}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  sendMessage(input);
                }}
                placeholder="Ask a question..."
                aria-label="Message INSYRAA AI Consultant"
                className="field-sizing-content max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2.5 text-base text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-accent)] focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isLoading || !input.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {input.length > MAX_MESSAGE_CHARS - 200 && (
              <p className="text-right text-xs text-[var(--color-fg-subtle)]">
                {input.length}/{MAX_MESSAGE_CHARS}
              </p>
            )}
            <div className="flex items-center justify-between text-xs text-[var(--color-fg-subtle)] px-1">
              <span>Talk to a human:</span>
              <div className="flex items-center gap-3">
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="inline-flex items-center gap-1 hover:text-[var(--color-fg)]"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--color-fg)]"
                  >
                    <MessageCircle className="h-3 w-3" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        aria-label={isOpen ? 'Close INSYRAA AI Consultant' : 'Open INSYRAA AI Consultant'}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-accent)] bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
        style={{ boxShadow: 'var(--color-shadow-nav-scrolled)' }}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </div>
  );
};
