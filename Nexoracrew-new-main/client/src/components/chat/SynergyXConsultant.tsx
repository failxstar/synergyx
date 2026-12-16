import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Minimize2,
  Send,
  X,
} from 'lucide-react';
import type { AiProjectBrief } from '@synergyx/shared';
import { SITE_CONFIG } from '@/config/site';
import { Button } from '@/components/system/Button';
import { apiUrl } from '@/utils/api';

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  brief?: AiProjectBrief;
  isError?: boolean;
}

interface StreamEvent {
  text?: string;
  done?: boolean;
  reply?: string;
  brief?: AiProjectBrief;
  error?: string;
}

const INITIAL_MESSAGE: ChatTurn = {
  role: 'model',
  text: 'Welcome to INSYRAA. Ask about our services, architecture layers, and process, or tell me what you want to build and I can prepare a structured project brief.',
};

export const SynergyXConsultant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [savingBrief, setSavingBrief] = useState(false);
  const [savedReference, setSavedReference] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const [sessionId] = useState(() => `sess_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`);
  const requestAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, isOpen]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener('insyraa:open-consultant', onOpen);
    return () => window.removeEventListener('insyraa:open-consultant', onOpen);
  }, []);

  useEffect(() => {
    return () => requestAbortRef.current?.abort();
  }, []);

  const cleanWhatsapp = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const historyPayload = turns
      .slice(1)
      .filter((t) => !t.isError)
      .slice(-8)
      .map((t) => ({ role: t.role, text: t.text.slice(0, 1200) }));

    setTurns((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setIsLoading(true);
    setStreamingText('');
    setSaveError(null);
    const controller = new AbortController();
    requestAbortRef.current = controller;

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
        const data = (await res.json()) as { error?: string };
        setTurns((prev) => [
          ...prev,
          {
            role: 'model',
            text: data.error || 'Could not process the request. Try again in a moment.',
            isError: true,
            },
          ]);
        return;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/event-stream') || !res.body) {
        const data = (await res.json()) as {
          reply?: string;
          brief?: AiProjectBrief;
          error?: string;
        };
        setTurns((prev) => [
          ...prev,
          {
            role: 'model',
            text: data.reply || 'How else can I assist?',
            brief: data.brief,
            isError: Boolean(data.error),
          },
        ]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamedReply = '';
      let finalReply = '';
      let finalBrief: AiProjectBrief | undefined;
      let streamError = '';

      const consumeEvent = (rawEvent: string) => {
        const dataLine = rawEvent
          .split(/\r?\n/)
          .find((line) => line.startsWith('data:'));
        if (!dataLine) return;

        const event = JSON.parse(dataLine.slice(5).trim()) as StreamEvent;
        if (event.text) {
          streamedReply += event.text;
          setStreamingText(streamedReply);
        }
        if (event.done) {
          finalReply = event.reply || streamedReply;
          finalBrief = event.brief;
          streamError = event.error || '';
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        events.forEach(consumeEvent);
        if (done) break;
      }
      if (buffer.trim()) consumeEvent(buffer);

      if (streamError) {
        setTurns((prev) => [
          ...prev,
          { role: 'model', text: streamError, isError: true },
        ]);
      } else {
        setTurns((prev) => [
          ...prev,
          {
            role: 'model',
            text: finalReply || 'How else can I assist?',
            brief: finalBrief,
          },
        ]);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setTurns((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Connection failed. Reach us directly by email or on the Contact page.',
          isError: true,
        },
      ]);
    } finally {
      if (requestAbortRef.current === controller) {
        requestAbortRef.current = null;
      }
      setStreamingText(null);
      setIsLoading(false);
    }
  };

  const confirmAndSaveBrief = async (brief: AiProjectBrief) => {
    setSavingBrief(true);
    setSaveError(null);
    try {
      const res = await fetch(apiUrl('/api/enquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: brief.name,
          email: brief.email,
          company: brief.businessType,
          service: brief.recommendedService,
          budgetBand: brief.budgetBand,
          timeline: brief.timeline,
          projectDescription: `${brief.goal}\n\nAI Summary: ${brief.summary}`,
          preferredContact: 'Email',
          source: 'ai_consultant',
        }),
      });

      const data = (await res.json()) as { referenceId?: string; error?: string };
      if (!res.ok || !data.referenceId) {
        setSaveError(data.error || 'Could not save brief. Use the Contact form instead.');
      } else {
        setSavedReference(data.referenceId);
      }
    } catch {
      setSaveError('Connection error while saving brief. Use the Contact form instead.');
    } finally {
      setSavingBrief(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label="INSYRAA AI Consultant"
          className="glass-overlay mb-3 flex h-[min(540px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[var(--color-border-strong)]"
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
              aria-label="Minimize AI Consultant"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-2 text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-[var(--color-bg)] p-4 space-y-3">
            {turns.map((turn, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-[var(--color-accent)] text-white rounded-tr-sm'
                      : turn.isError
                        ? 'border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] text-[var(--color-accent-warm)] rounded-tl-sm'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg)] rounded-tl-sm'
                  }`}
                >
                  {turn.text}
                </div>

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

                    {savedReference ? (
                      <div className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] p-2 text-[var(--color-badge-live-fg)]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Saved as enquiry {savedReference}</span>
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
                    <span className="text-sm leading-relaxed text-[var(--color-fg)]">
                      {streamingText}
                    </span>
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent-text)]" />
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
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services or scope a build..."
                aria-label="Message INSYRAA AI Consultant"
                className="flex-1 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isLoading || !input.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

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
