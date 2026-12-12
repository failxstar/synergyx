import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Search, Sparkles } from 'lucide-react';
import { SITE_CONFIG, type FaqItem } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

const CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'Studio',
  'Services & Pricing',
  'Process & Tech',
  'Tools & Careers',
];

export const FaqPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FaqItem['category']>('All');
  const [openSlugs, setOpenSlugs] = useState<Record<string, boolean>>({
    [SITE_CONFIG.faqs[0].slug]: true,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITE_CONFIG.faqs.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    });
  }, [query, category]);

  const toggle = (slug: string) => {
    setOpenSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const faqSchema = {
    '@context': 'https://schema.org',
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
        title="FAQ & Answers"
        description="Direct, verified answers about SynergyX services, indicative project estimation, our 5-stage build process, local browser tools, and internships."
        path="/faq"
        breadcrumbs={[{ name: 'FAQ', path: '/faq' }]}
        jsonLd={faqSchema}
      />
      <SectionWrapper
        eyebrow="Straight Answers"
        title="Questions we hear before every build."
        subtitle="Factual answers grounded in how SynergyX works—covering capabilities, cost estimation, privacy in our browser tools, and internships."
      >
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter FAQ by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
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
                  No matching FAQ entries found. Try clearing your filter or ask the SynergyX AI
                  Consultant directly.
                </p>
              </ModuleCard>
            ) : (
              filtered.map((item) => {
                const isOpen = Boolean(openSlugs[item.slug]);
                const panelId = `faq-panel-${item.slug}`;
                return (
                  <ModuleCard key={item.slug} code={item.category} interactive>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(item.slug)}
                      className="flex w-full items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <h2 className="type-h3 font-bold text-[var(--color-fg)] group-hover:text-[var(--color-accent-text)] transition-colors">
                        {item.question}
                      </h2>
                      <ChevronDown
                        className={`mt-1 h-5 w-5 shrink-0 text-[var(--color-accent-text)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="mt-4 border-t border-[var(--color-divider)] pt-4"
                      >
                        <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                          {item.answer}
                        </p>
                      </div>
                    )}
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
                Walk through our 4-step Guided Scope Wizard or calculate an indicative range first.
              </p>
              <div className="space-y-3">
                <ButtonLink to="/contact?mode=wizard" variant="primary" className="w-full">
                  <Sparkles className="h-4 w-4" />
                  Launch Guided Wizard
                </ButtonLink>
                <ButtonLink to="/estimator" variant="secondary" className="w-full">
                  Open Cost Estimator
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
                <div>
                  <dt className="text-xs font-medium text-[var(--color-fg-subtle)]">Location</dt>
                  <dd className="mt-0.5 text-[var(--color-fg-muted)]">
                    {SITE_CONFIG.origin.campusLocation}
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
