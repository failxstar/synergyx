import { lockScroll } from '@/utils/lockScroll';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  Compass,
  Copy,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { serviceGuides } from '@/config/serviceGuides';
import { browserTools } from '@/config/tools';
import { buildSearch } from '@/utils/search';

type SearchGroup = 'Actions' | 'Navigation' | 'Services' | 'Case Studies' | 'FAQ';

interface PaletteAction {
  id: string;
  group: SearchGroup;
  label: string;
  heading?: string;
  subtitle: string;
  keywords: string;
  to?: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const GROUP_ORDER: SearchGroup[] = ['Actions', 'Navigation', 'Services', 'Case Studies', 'FAQ'];

function paletteActions(): PaletteAction[] {
  // Local search qualifiers for the service area, not office locations.
  const region = `${SITE_CONFIG.serviceArea.name} ${SITE_CONFIG.serviceArea.country} TN Chennai Coimbatore Kovai Madurai Tiruppur Tirupur Tiruchirappalli Trichy Salem Erode சென்னை கோவை மதுரை திருப்பூர் திருச்சி சேலம் ஈரோடு`;
  const navActions: PaletteAction[] = [
    {
      id: 'nav-home',
      group: 'Navigation',
      label: 'INSYRAA Home',
      subtitle: 'INSYRAA overview and architectural build showcase',
      keywords: 'home landing overview start insyraa',
      to: '/',
    },
    {
      id: 'nav-services',
      group: 'Navigation',
      label: 'Services Index',
      subtitle: `Software engineering, AI and design for ${SITE_CONFIG.serviceArea.name} businesses`,
      keywords: `services capabilities modules ${region}`,
      to: '/services',
    },
    {
      id: 'nav-work',
      group: 'Navigation',
      label: 'Work & Systems',
      subtitle: 'INSYRAA case studies and engineering architecture breakdowns',
      keywords: 'work portfolio software case studies projects systems',
      to: '/work',
    },
    {
      id: 'nav-process',
      group: 'Navigation',
      label: '5-Stage Engineering Process',
      subtitle: 'Discover, Strategise, Design, Engineer, Launch & Evolve',
      keywords: 'process workflow timeline stages delivery software development',
      to: '/process',
    },
    {
      id: 'nav-tools',
      group: 'Navigation',
      label: 'Browser Tools',
      subtitle: 'Local QR, image and document utilities',
      keywords: 'tools utility local private browser',
      to: '/tools',
    },
    ...browserTools.map((tool) => ({
      id: `tool-${tool.id}`,
      group: 'Navigation' as const,
      label: tool.name,
      subtitle: tool.description,
      keywords: `${tool.keywords} tools browser insyraa`,
      to: `/tools#${tool.id}`,
    })),
    {
      id: 'nav-about',
      group: 'Navigation',
      label: 'About INSYRAA',
      subtitle: 'Company overview, engineering mission, and focus',
      keywords: 'about company mission vision insyraa team',
      to: '/about',
    },
    {
      id: 'nav-faq',
      group: 'Navigation',
      label: 'FAQ & Answers',
      subtitle: 'Questions on scoping, engineering workflow, AI assistant, and tools',
      keywords: 'insyraa faq answers help questions scoping',
      to: '/faq',
    },
    {
      id: 'nav-contact',
      group: 'Navigation',
      label: 'Contact INSYRAA & Project Enquiry',
      subtitle: 'Submit a project brief or start the 4-step guided wizard',
      keywords: `insyraa contact enquiry hire quote email phone whatsapp ${region}`,
      to: '/contact',
    },
    {
      id: 'nav-privacy',
      group: 'Navigation',
      label: 'Privacy Policy',
      subtitle: 'How INSYRAA handles personal data',
      keywords: 'privacy data policy',
      to: '/privacy',
    },
    {
      id: 'nav-terms',
      group: 'Navigation',
      label: 'Terms of Service',
      subtitle: 'Terms for using the INSYRAA website',
      keywords: 'terms conditions legal',
      to: '/terms',
    },
  ];

  const topics: Record<string, string> = {
    'web-mobile-development':
      'build business software create startup mvp saas developer fullstack frontend backend website custom app REST replace manual data entry மென்பொருள் இணையதளம் செயலி உருவாக்கம்',
    'ai-automation':
      'assistant chatbot development lead qualification qualify leads automatically document extraction copilot தானியக்கம்',
    'product-ui-ux-design': 'development prototyping simplify product interface',
    'seo-growth': 'improve website performance optimization speed audit metadata',
    'cloud-hosting': 'deploy web application plan',
    'network-infrastructure': 'secure API authentication access control system',
    'branding-identity': 'logo brand colors launch kit லோகோ வடிவமைப்பு',
    'corporate-printing':
      'brochure banners stationery product deck print conference prepare print-ready files',
  };
  const serviceActions: PaletteAction[] = SITE_CONFIG.services.map((s) => ({
    id: `svc-${s.slug}`,
    group: 'Services',
    label: s.title,
    heading: serviceGuides[s.slug].title,
    subtitle: `${s.code} — ${s.tagline}`,
    keywords: [
      'insyraa hire services company agency request proposal approach founders startups growing businesses product teams established organizations',
      region,
      s.shortTitle,
      ...s.stack,
      s.description,
      ...s.benefits,
      ...s.useCases,
      ...serviceGuides[s.slug].questions.map(({ question }) => question),
      topics[s.slug],
    ].join(' '),
    to: `/services/${s.slug}`,
  }));

  const workActions: PaletteAction[] = SITE_CONFIG.projects.map((p) => ({
    id: `work-${p.slug}`,
    group: 'Case Studies',
    label: p.title,
    subtitle: `${p.category} (${p.status}) — ${p.stack.join(', ')}`,
    keywords: `case study architecture ${p.summary}`,
    to: `/work/${p.slug}`,
  }));

  const faqActions: PaletteAction[] = SITE_CONFIG.faqs.map((faq) => ({
    id: `faq-${faq.slug}`,
    group: 'FAQ',
    label: faq.question,
    subtitle: faq.category,
    keywords: `${faq.question} ${faq.answer} ${faq.category}`,
    to: `/faq#${faq.slug}`,
  }));

  const quickActions: PaletteAction[] = [
    {
      id: 'act-wizard',
      group: 'Actions',
      label: 'Launch 4-Step Guided Scope Wizard',
      subtitle: 'Structured module-by-module project scoping flow',
      keywords: 'wizard scope guided questionnaire start project',
      to: '/contact?mode=wizard',
    },
    {
      id: 'act-ai',
      group: 'Actions',
      label: 'Ask INSYRAA AI Consultant',
      subtitle: 'Interactive capability Q&A and structured brief builder',
      keywords: 'ai gemini consultant brief',
    },
    {
      id: 'act-copy-email',
      group: 'Actions',
      label: `Copy Email (${SITE_CONFIG.contact.email})`,
      subtitle: 'Copy the INSYRAA email address to the clipboard',
      keywords: 'email copy mailto',
    },
  ];

  return [...quickActions, ...navActions, ...serviceActions, ...workActions, ...faqActions];
}

export const searchPalette = buildSearch(paletteActions());

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const run = (action: PaletteAction) => {
    if (action.id === 'act-copy-email') {
      void navigator.clipboard?.writeText(SITE_CONFIG.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1400);
      return;
    }
    onClose();
    if (action.to) navigate(action.to);
    else if (action.id === 'act-ai') window.dispatchEvent(new Event('insyraa:open-consultant'));
  };

  const filtered = useMemo(() => searchPalette(query), [query]);

  const groupedResults = useMemo(() => {
    if (query.trim())
      return [
        {
          group: 'Search results',
          entries: filtered.map((item, flatIndex) => ({ item, flatIndex })),
        },
      ];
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
  }, [filtered, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockScroll();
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
      unlockScroll();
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
      run(filtered[activeIndex]);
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
    if (item.id === 'nav-tools' || item.id.startsWith('tool-')) return <Wrench className={cls} />;
    if (item.group === 'Case Studies') return <Briefcase className={cls} />;
    if (item.group === 'Services') return <Layers className={cls} />;
    if (item.group === 'FAQ' || item.id === 'nav-faq') return <HelpCircle className={cls} />;
    return <Compass className={cls} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-[8vh] sm:pt-[12vh] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--color-backdrop)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Global site search"
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>('input,button');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rounded-xl w-full max-w-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] overflow-hidden"
        style={{ boxShadow: 'var(--color-shadow-overlay)' }}
      >
        <div className="flex items-center gap-2 border-b border-[var(--color-divider)] p-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 focus-within:border-[var(--color-accent)] focus-within:ring-1 focus-within:ring-[var(--color-accent)]">
            <Search className="h-4 w-4 text-[var(--color-accent-text)] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              maxLength={200}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search pages, services, projects, or FAQs..."
              aria-label="Search quick navigation commands and technical topics"
              className="flex-1 min-w-0 min-h-11 bg-transparent focus-visible:outline-none! text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)]"
            />
          </div>
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-11 px-2 items-center justify-center rounded-lg text-xs text-[var(--color-fg-subtle)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <span className="sr-only" role="status">
          {filtered.length} results. {filtered[activeIndex]?.label}
        </span>
        <div className="max-h-[58vh] overflow-y-auto p-3 space-y-4">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--color-fg)]">
                No matching pages, services, projects, or technical topics for &ldquo;{query}
                &rdquo;.
              </p>
              <p className="text-xs text-[var(--color-fg-subtle)]">
                Try searching for a service (&ldquo;AI Automation&rdquo;), a stack topic
                (&ldquo;React&rdquo;, &ldquo;MongoDB&rdquo;), or &ldquo;QR&rdquo;.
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
                        onClick={() => run(item)}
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
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
};
