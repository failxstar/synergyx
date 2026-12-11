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

const INITIAL_MESSAGE: ChatTurn = {
  role: 'model',
  text: 'Welcome to SynergyX. Ask about our services and process, or tell me what you want to build and I can prepare a structured project brief for the team.',
};

export const SynergyXConsultant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [savingBrief, setSavingBrief] = useState(false);
  const [savedReference, setSavedReference] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const [sessionId] = useState(() => `sess_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, isOpen]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener('synergyx:open-consultant', onOpen);
    return () => window.removeEventListener('synergyx:open-consultant', onOpen);
  }, []);

  const cleanWhatsapp = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const historyPayload = turns
      .slice(1)
      .filter((t) => !t.isError)
      .map((t) => ({ role: t.role, text: t.text }));

    setTurns((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setIsLoading(true);
    setSaveError(null);

    try {
      const res = await fetch(apiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sessionId,
          history: historyPayload,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        brief?: AiProjectBrief;
        error?: string;
      };

      if (!res.ok) {
        setTurns((prev) => [
          ...prev,
          {
            role: 'model',
            text: data.error || 'Unable to process chat request right now.',
            isError: true,
          },
        ]);
      } else {
        setTurns((prev) => [
          ...prev,
          {
            role: 'model',
            text: data.reply || 'How else can I assist?',
            brief: data.brief,
          },
        ]);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Network error reaching the studio AI consultant. You can reach us directly via email or the Contact page.',
          isError: true,
        },
      ]);
    } finally {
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
        setSaveError(data.error || 'Could not submit brief. Please use /contact.');
      } else {
        setSavedReference(data.referenceId);
      }
    } catch {
      setSaveError('Network error saving brief. Please use /contact.');
    } finally {
      setSavingBrief(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label="SynergyX AI Consultant"
          className="glass-overlay mb-3 flex h-[min(540px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-electric-bright/35 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-navy-surface px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric/20 text-electric-bright">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-offwhite">
                  SynergyX AI Consultant
                </h2>
                <p className="text-[11px] text-slate-muted">
                  Studio discovery &amp; brief assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Minimize AI Consultant"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-slate-copy hover:bg-white/10 hover:text-offwhite"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {turns.map((turn, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-electric text-white rounded-tr-sm'
                      : turn.isError
                        ? 'border border-red-500/35 bg-red-500/10 text-red-200 rounded-tl-sm'
                        : 'border border-white/10 bg-navy-surface text-offwhite rounded-tl-sm'
                  }`}
                >
                  {turn.text}
                </div>

                {turn.brief && (
                  <div className="mt-2 w-full rounded-xl border border-electric-bright/35 bg-navy-elevated p-3.5 text-xs space-y-1.5">
                    <p className="font-mono uppercase tracking-wider text-electric-bright font-semibold">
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
                    <p className="text-slate-copy pt-1">{turn.brief.summary}</p>

                    {savedReference ? (
                      <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2 text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Saved as enquiry {savedReference}</span>
                      </div>
                    ) : (
                      <div className="pt-2">
                        {saveError && <p className="text-red-300 mb-1.5">{saveError}</p>}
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
                <div className="rounded-xl border border-white/10 bg-navy-surface px-3 py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-electric-bright" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {turns.length === 1 && (
            <div className="border-t border-white/10 bg-midnight/70 px-3 py-2 flex flex-wrap gap-1.5">
              {[
                'What services do you offer?',
                'Help me scope a project',
                'Tell me about your past work',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-white/10 bg-navy-surface px-2.5 py-1 text-[11px] text-slate-copy hover:border-electric-bright/40 hover:text-offwhite cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="border-t border-white/10 bg-navy-surface p-3 space-y-2">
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
                aria-label="Message SynergyX AI Consultant"
                className="flex-1 rounded-xl border border-white/15 bg-midnight px-3 py-2 text-sm text-offwhite placeholder:text-slate-muted focus:border-electric-bright focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isLoading || !input.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric text-white hover:bg-electric-bright disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-muted px-1">
              <span>Talk to a human:</span>
              <div className="flex items-center gap-3">
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="inline-flex items-center gap-1 hover:text-offwhite"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-offwhite"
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
        aria-label={isOpen ? 'Close SynergyX AI Consultant' : 'Open SynergyX AI Consultant'}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-electric-bright/50 bg-electric text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] hover:bg-electric-bright transition-colors cursor-pointer"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </div>
  );
};
