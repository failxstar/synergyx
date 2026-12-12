import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  Compass,
  Copy,
  Cpu,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { TECHNICAL_EXPERTISE_LAYERS } from '@/config/technicalExpertise';

type SearchGroup =
  'Actions' | 'Navigation' | 'Services' | 'Case Studies' | 'Technical Topics' | 'FAQ';

interface PaletteAction {
  id: string;
  group: SearchGroup;
  label: string;
  subtitle: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const GROUP_ORDER: SearchGroup[] = [
  'Actions',
  'Navigation',
  'Services',
  'Case Studies',
  'Technical Topics',
  'FAQ',
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const isMac = useMemo(
    () =>
      typeof navigator !== 'undefined' &&
      /mac/i.test(navigator.platform || navigator.userAgent || ''),
    []
  );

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
        subtitle: 'INSYRAA overview and architectural build showcase',
        keywords: 'home landing overview start insyraa',
        run: go('/'),
      },
      {
        id: 'nav-services',
        group: 'Navigation',
        label: 'Services Index',
        subtitle: 'All 8 modular engineering, AI, cloud, and design services',
        keywords: 'services capabilities modules web ai design seo cloud security',
        run: go('/services'),
      },
      {
        id: 'nav-work',
        group: 'Navigation',
        label: 'Work & Systems',
        subtitle: 'INSYRAA case studies and engineering architecture breakdowns',
        keywords: 'work portfolio case studies projects systems',
        run: go('/work'),
      },
      {
        id: 'nav-expertise',
        group: 'Navigation',
        label: 'Full-Stack Technical Explorer',
        subtitle: 'Interactive 10-layer engineering stack & architecture diagram',
        keywords: 'technical expertise explorer stack architecture frontend backend database',
        run: () => {
          onClose();
          navigate('/#capabilities');
          window.setTimeout(() => {
            document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        },
      },
      {
        id: 'nav-process',
        group: 'Navigation',
        label: '5-Stage Engineering Process',
        subtitle: 'Discover, Strategise, Design, Engineer, Launch & Evolve',
        keywords: 'process workflow timeline stages delivery',
        run: go('/process'),
      },
      {
        id: 'nav-tools',
        group: 'Navigation',
        label: 'QR Code Generator',
        subtitle: 'Browser-local QR encoder with PNG and SVG downloads',
        keywords: 'tools utility qr code generator png svg url',
        run: go('/tools'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'About INSYRAA',
        subtitle: 'Company overview, engineering mission, and focus',
        keywords: 'about company mission vision insyraa',
        run: go('/about'),
      },
      {
        id: 'nav-faq',
        group: 'Navigation',
        label: 'FAQ & Answers',
        subtitle: 'Questions on scoping, engineering workflow, AI assistant, and tools',
        keywords: 'faq answers help questions scoping',
        run: go('/faq'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Contact & Project Enquiry',
        subtitle: 'Submit a project brief or start the 4-step guided wizard',
        keywords: 'contact enquiry hire quote email phone whatsapp',
        run: go('/contact'),
      },
    ];

    const serviceActions: PaletteAction[] = SITE_CONFIG.services.map((s) => ({
      id: `svc-${s.slug}`,
      group: 'Services',
      label: s.title,
      subtitle: `${s.code} — ${s.tagline}`,
      keywords: `${s.title} ${s.shortTitle} ${s.stack.join(' ')} ${s.tagline}`,
      run: go(`/services/${s.slug}`),
    }));

    const workActions: PaletteAction[] = SITE_CONFIG.projects.map((p) => ({
      id: `work-${p.slug}`,
      group: 'Case Studies',
      label: p.title,
      subtitle: `${p.category} (${p.status}) — ${p.stack.join(', ')}`,
      keywords: `${p.title} ${p.category} ${p.status} ${p.stack.join(' ')} ${p.summary}`,
      run: go(`/work/${p.slug}`),
    }));

    const layerActions: PaletteAction[] = TECHNICAL_EXPERTISE_LAYERS.map((layer) => ({
      id: `tech-layer-${layer.id}`,
      group: 'Technical Topics',
      label: `${layer.letter}. ${layer.title}`,
      subtitle: layer.overview,
      keywords: `${layer.title} ${layer.subtopics.join(' ')} ${layer.practicalApplications.join(' ')}`,
      run: () => {
        onClose();
        navigate(`/?layer=${encodeURIComponent(layer.id)}#capabilities`);
        window.dispatchEvent(
          new CustomEvent('insyraa:select-tech-layer', {
            detail: { layerId: layer.id, topic: '' },
          })
        );
        window.setTimeout(() => {
          document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      },
    }));

    const subtopicActions: PaletteAction[] = TECHNICAL_EXPERTISE_LAYERS.flatMap((layer) =>
      layer.subtopics.map((topic) => ({
        id: `tech-topic-${layer.id}-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        group: 'Technical Topics',
        label: topic,
        subtitle: `${layer.title} (${layer.capabilityLevel})`,
        keywords: `${topic} ${layer.title} ${layer.shortTitle}`,
        run: () => {
          onClose();
          navigate(
            `/?layer=${encodeURIComponent(layer.id)}&topic=${encodeURIComponent(topic)}#capabilities`
          );
          window.dispatchEvent(
            new CustomEvent('insyraa:select-tech-layer', {
              detail: { layerId: layer.id, topic },
            })
          );
          window.setTimeout(() => {
            document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        },
      }))
    );

    const faqActions: PaletteAction[] = SITE_CONFIG.faqs.map((faq) => ({
      id: `faq-${faq.slug}`,
      group: 'FAQ',
      label: faq.question,
      subtitle: faq.category,
      keywords: `${faq.question} ${faq.answer} ${faq.category}`,
      run: go('/faq'),
    }));

    const quickActions: PaletteAction[] = [
      {
        id: 'act-wizard',
        group: 'Actions',
        label: 'Launch 4-Step Guided Scope Wizard',
        subtitle: 'Structured module-by-module project scoping flow',
        keywords: 'wizard scope guided questionnaire start project',
        run: go('/contact?mode=wizard'),
      },
      {
        id: 'act-ai',
        group: 'Actions',
        label: 'Ask INSYRAA AI Consultant',
        subtitle: 'Interactive capability Q&A and structured brief builder',
        keywords: 'ai chatbot gemini consultant brief',
        run: () => {
          onClose();
          window.dispatchEvent(new Event('insyraa:open-consultant'));
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: `Copy Contact Email (${SITE_CONFIG.contact.email})`,
        subtitle: 'Copy direct INSYRAA contact address to clipboard',
        keywords: 'email copy contact mailto',
        run: () => {
          void navigator.clipboard?.writeText(SITE_CONFIG.contact.email);
          setCopiedEmail(true);
          window.setTimeout(() => setCopiedEmail(false), 1400);
        },
      },
    ];

    return [
      ...quickActions,
      ...navActions,
      ...serviceActions,
      ...workActions,
      ...layerActions,
      ...subtopicActions,
      ...faqActions,
    ];
  }, [navigate, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Without a query, show curated high-signal entries first (skip 130+ granular subtopics until typing)
      return actions.filter((item) => !item.id.startsWith('tech-topic-'));
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = actions
      .map((item) => {
        const label = item.label.toLowerCase();
        const haystack = `${label} ${item.group.toLowerCase()} ${item.subtitle.toLowerCase()} ${item.keywords.toLowerCase()}`;
        const matches = tokens.every((token) => haystack.includes(token));
        if (!matches) return null;

        let rank = 2;
        if (label === q) rank = 0;
        else if (label.startsWith(q)) rank = 1;
        else if (label.includes(q)) rank = 1.5;

        return { item, rank };
      })
      .filter((entry): entry is { item: PaletteAction; rank: number } => entry !== null);

    scored.sort((a, b) => a.rank - b.rank);
    return scored.map((entry) => entry.item);
  }, [actions, query]);

  const groupedResults = useMemo(() => {
    const map = new Map<SearchGroup, Array<{ item: PaletteAction; flatIndex: number }>>();
    for (const grp of GROUP_ORDER) {
      map.set(grp, []);
    }
    filtered.forEach((item, idx) => {
      map.get(item.group)?.push({ item, flatIndex: idx });
    });
    return GROUP_ORDER.map((grp) => ({ group: grp, entries: map.get(grp) || [] })).filter(
      (section) => section.entries.length > 0
    );
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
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
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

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
    if (item.id === 'act-copy-email') {
      return copiedEmail ? (
        <Check className="h-4 w-4 text-[var(--color-status-live)] shrink-0" />
      ) : (
        <Copy className={cls} />
      );
    }
    if (item.id === 'nav-tools') return <Wrench className={cls} />;
    if (item.group === 'Case Studies') return <Briefcase className={cls} />;
    if (item.group === 'Services') return <Layers className={cls} />;
    if (item.group === 'Technical Topics') return <Cpu className={cls} />;
    if (item.group === 'FAQ' || item.id === 'nav-faq') return <HelpCircle className={cls} />;
    return <Compass className={cls} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-[8vh] sm:pt-[12vh] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--color-backdrop)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Global site and technical search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sx-chamfer w-full max-w-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] overflow-hidden"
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
            placeholder="Search pages, services, projects, or technical topics (e.g. FastAPI, RAG)..."
            aria-label="Search quick navigation commands and technical topics"
            className="flex-1 min-h-[36px] bg-transparent text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-9 px-2 items-center justify-center rounded-lg text-xs text-[var(--color-fg-subtle)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-3 space-y-4">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--color-fg)]">
                No matching pages, services, projects, or technical topics for &ldquo;{query}
                &rdquo;.
              </p>
              <p className="text-xs text-[var(--color-fg-subtle)]">
                Try searching for a service (&ldquo;AI Automation&rdquo;), a stack topic
                (&ldquo;PostgreSQL&rdquo;, &ldquo;Kubernetes&rdquo;), or &ldquo;QR&rdquo;.
              </p>
            </div>
          ) : (
            groupedResults.map((section) => (
              <div key={section.group}>
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                  {section.group}
                </p>
                <div className="space-y-1">
                  {section.entries.map(({ item, flatIndex }) => {
                    const selected = flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[flatIndex] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={item.run}
                        className={`w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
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
                                ? 'Copied INSYRAA email to clipboard!'
                                : item.label}
                            </p>
                            <p className="text-xs text-[var(--color-fg-subtle)] truncate">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-text)]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-divider)] bg-[var(--color-bg)] px-4 py-2.5 text-xs text-[var(--color-fg-subtle)]">
          <span>Up/Down navigate • Enter open</span>
          <span>{isMac ? 'Cmd + K' : 'Ctrl + K'} toggle • Esc close</span>
        </div>
      </div>
    </div>
  );
};
