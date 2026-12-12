import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowRight,
  Bot,
  Calculator,
  Check,
  Compass,
  Copy,
  HelpCircle,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

interface PaletteAction {
  id: string;
  group: 'Navigation' | 'Services' | 'Case Studies' | 'Actions';
  label: string;
  subtitle: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const go = (to: string) => () => {
      onClose();
      navigate(to);
    };

    const navActions: PaletteAction[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Home',
        subtitle: 'Studio overview and interactive build architecture',
        keywords: 'home landing overview start',
        run: go('/'),
      },
      {
        id: 'nav-services',
        group: 'Navigation',
        label: 'Services Index',
        subtitle: 'All 8 modular engineering and design offerings',
        keywords: 'services capabilities modules web ai design seo cloud security',
        run: go('/services'),
      },
      {
        id: 'nav-work',
        group: 'Navigation',
        label: 'Work & Case Studies',
        subtitle: 'Deployed projects and system breakdowns',
        keywords: 'work portfolio case studies projects',
        run: go('/work'),
      },
      {
        id: 'nav-process',
        group: 'Navigation',
        label: '5-Stage Build Process',
        subtitle: 'Discover, Strategise, Design, Engineer, Launch',
        keywords: 'process workflow timeline stages',
        run: go('/process'),
      },
      {
        id: 'nav-faq',
        group: 'Navigation',
        label: 'Frequently Asked Questions',
        subtitle: 'Straight answers on scope, stack, timeline, and pricing',
        keywords: 'faq answers help pricing questions',
        run: go('/faq'),
      },
      {
        id: 'nav-estimator',
        group: 'Navigation',
        label: 'Project Cost Estimator',
        subtitle: 'Interactive scope and indicative range calculator',
        keywords: 'estimator pricing cost calculator quote',
        run: go('/estimator'),
      },
      {
        id: 'nav-tools',
        group: 'Navigation',
        label: 'Developer Utilities',
        subtitle: 'QR generator, password analyzer, JSON formatter, HTML SEO check',
        keywords: 'tools qr password json seo checklist client-side',
        run: go('/tools'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Contact & Project Enquiry',
        subtitle: 'Submit a structured brief or open guided wizard',
        keywords: 'contact enquiry hire quote message',
        run: go('/contact'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'About & Team',
        subtitle: 'MSME studio incubated at JJ College, Trichy',
        keywords: 'about team careers incubation trichy',
        run: go('/about'),
      },
    ];

    const serviceActions: PaletteAction[] = SITE_CONFIG.services.map((s) => ({
      id: `svc-${s.slug}`,
      group: 'Services',
      label: s.title,
      subtitle: `${s.code} — ${s.tagline}`,
      keywords: `${s.title} ${s.stack.join(' ')} ${s.tagline}`,
      run: go(`/services/${s.slug}`),
    }));

    const workActions: PaletteAction[] = SITE_CONFIG.projects.map((p) => ({
      id: `work-${p.slug}`,
      group: 'Case Studies',
      label: p.title,
      subtitle: `${p.category} (${p.stack.join(', ')})`,
      keywords: `${p.title} ${p.category} ${p.stack.join(' ')}`,
      run: go(`/work/${p.slug}`),
    }));

    const quickActions: PaletteAction[] = [
      {
        id: 'act-wizard',
        group: 'Actions',
        label: 'Launch 4-Step Guided Project Wizard',
        subtitle: 'Interactive service-tailored scope questionnaire',
        keywords: 'wizard scope guided questionnaire start project',
        run: go('/contact?mode=wizard'),
      },
      {
        id: 'act-ai',
        group: 'Actions',
        label: 'Ask SynergyX AI Consultant',
        subtitle: 'Interactive studio Q&A and brief builder',
        keywords: 'ai chatbot gemini consultant brief',
        run: () => {
          onClose();
          window.dispatchEvent(new Event('synergyx:open-consultant'));
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: `Copy Studio Email (${SITE_CONFIG.contact.email})`,
        subtitle: 'Copy direct studio contact address to clipboard',
        keywords: 'email copy contact mailto',
        run: () => {
          void navigator.clipboard?.writeText(SITE_CONFIG.contact.email);
          setCopiedEmail(true);
          window.setTimeout(() => setCopiedEmail(false), 1400);
        },
      },
    ];

    return [...quickActions, ...navActions, ...serviceActions, ...workActions];
  }, [navigate, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  const getIcon = (item: PaletteAction) => {
    const cls = 'h-4 w-4 text-[var(--color-accent-text)] shrink-0';
    if (item.id === 'act-ai') return <Bot className={cls} />;
    if (item.id === 'act-wizard') return <Sparkles className={cls} />;
    if (item.id === 'act-copy-email')
      return copiedEmail ? (
        <Check className="h-4 w-4 text-[var(--color-status-live)] shrink-0" />
      ) : (
        <Copy className={cls} />
      );
    if (item.id === 'nav-estimator') return <Calculator className={cls} />;
    if (item.id === 'nav-tools') return <Wrench className={cls} />;
    if (item.id === 'nav-faq') return <HelpCircle className={cls} />;
    return <Compass className={cls} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--color-backdrop)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sx-chamfer w-full max-w-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] overflow-hidden"
        style={{ boxShadow: 'var(--color-shadow-overlay)' }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-divider)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--color-accent-text)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search pages, services, tools, or launch scope wizard..."
            aria-label="Search quick navigation commands"
            className="flex-1 bg-transparent text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--color-fg-subtle)]">
              No matching routes or actions for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--color-badge-active-bg)] border border-[var(--color-badge-active-bd)] text-[var(--color-fg)]'
                      : 'border border-transparent text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {getIcon(item)}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-fg)] truncate">
                        {item.id === 'act-copy-email' && copiedEmail
                          ? 'Copied studio email to clipboard!'
                          : item.label}
                      </p>
                      <p className="text-xs text-[var(--color-fg-subtle)] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-xs font-medium text-[var(--color-fg-subtle)]">
                      {item.group}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--color-accent-text)]" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--color-divider)] bg-[var(--color-bg)] px-4 py-2 text-xs text-[var(--color-fg-subtle)]">
          <span>Up/Down to move, Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
