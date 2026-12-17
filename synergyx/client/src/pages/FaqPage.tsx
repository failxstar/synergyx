import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowRight, ChevronDown, Search, Sparkles } from 'lucide-react';
import { SITE_CONFIG, type FaqItem } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { buildSearch } from '@/utils/search';

const searchQuestions = buildSearch(
  SITE_CONFIG.faqs.map((item) => ({
    item,
    label: item.question,
    subtitle: item.category,
    keywords: item.answer,
  }))
);

const CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'Company',
  'Services & Scoping',
  'Process & Architecture',
  'Tools & Security',
];

export const FaqPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const { hash } = useLocation();
  const [category, setCategory] = useState<'All' | FaqItem['category']>('All');
  const [openSlugs, setOpenSlugs] = useState<Record<string, boolean>>({
    [SITE_CONFIG.faqs[0].slug]: true,
  });
  React.useEffect(() => {
    const slug = hash.slice(1);
    if (!SITE_CONFIG.faqs.some((item) => item.slug === slug)) return;
    setCategory('All');
    setQuery('');
    setOpenSlugs({ [slug]: true });
  }, [hash]);

  const filtered = useMemo(() => {
    return searchQuestions(query)
      .map((result) => result.item)
      .filter((item) => category === 'All' || item.category === category);
  }, [query, category]);

  const toggle = (slug: string) => {
    setOpenSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const faqSchema = {
    '@type': 'FAQPage',
    mainEntity: SITE_CONFIG.faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <SEOHead
        title="INSYRAA FAQ | Project Scoping, AI & Browser Tools"
        description="Find answers about starting a project, software delivery, AI assistant development, application security and tools for QR codes, images and documents."
        path="/faq"
        breadcrumbs={[{ name: 'FAQ', path: '/faq' }]}
        jsonLd={faqSchema}
      />
      <SectionWrapper
        eyebrow="Straight Answers"
        title="Questions about our services and tools."
        asH1
        subtitle="Factual answers grounded in how INSYRAA works—covering capabilities, project scoping, browser tool privacy, and engineering process."
      >
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter FAQ by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  category === cat
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-accent-text)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter questions..."
              aria-label="Filter frequently asked questions"
              className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {filtered.length === 0 ? (
              <ModuleCard code="No Match">
                <p className="text-sm text-[var(--color-fg-muted)]">
                  No matching FAQ entries found. Try clearing your filter or ask the INSYRAA AI
                  Consultant directly.
                </p>
              </ModuleCard>
            ) : (
              filtered.map((item) => {
                const isOpen = Boolean(openSlugs[item.slug]);
                const panelId = `faq-panel-${item.slug}`;
                return (
                  <ModuleCard key={item.slug} code={item.category} interactive>
                    <h2 id={item.slug} className="scroll-mt-28">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(item.slug)}
                        className="flex w-full min-h-[44px] items-start justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="type-h3 font-bold text-[var(--color-fg)] group-hover:text-[var(--color-accent-text)] transition-colors">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`mt-1 h-5 w-5 shrink-0 text-[var(--color-accent-text)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </h2>
                    <div
                      id={panelId}
                      className={`mt-4 border-t border-[var(--color-divider)] pt-4 ${isOpen ? '' : 'hidden'}`}
                    >
                      <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                        {item.answer}
                      </p>
                    </div>
                  </ModuleCard>
                );
              })
            )}
          </div>

          <div className="space-y-5">
            <ModuleCard
              variant="primary"
              interactive
              code="Next Step"
              status="Interactive"
              statusTone="live"
            >
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
                Ready to scope your build?
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-5">
                Walk through our 4-step Guided Scope Wizard or submit a direct brief to receive a
                tailored engineering proposal.
              </p>
              <div className="space-y-3">
                <ButtonLink to="/contact?mode=wizard" variant="primary" className="w-full">
                  <Sparkles className="h-4 w-4" />
                  Launch Guided Wizard
                </ButtonLink>
                <ButtonLink to="/contact" variant="secondary" className="w-full">
                  Contact Engineering
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
            </ModuleCard>

            <ModuleCard code="Direct Contact">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[var(--color-fg-subtle)]">Email</dt>
                  <dd className="mt-0.5 break-all">
                    <a
                      href={`mailto:${SITE_CONFIG.contact.email}`}
                      className="text-[var(--color-accent-text)] hover:underline"
                    >
                      {SITE_CONFIG.contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[var(--color-fg-subtle)]">Phone</dt>
                  <dd className="mt-0.5">
                    <a
                      href={SITE_CONFIG.contact.phoneHref}
                      className="text-[var(--color-fg)] hover:text-[var(--color-accent-text)]"
                    >
                      {SITE_CONFIG.contact.phone}
                    </a>
                  </dd>
                </div>
              </dl>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
