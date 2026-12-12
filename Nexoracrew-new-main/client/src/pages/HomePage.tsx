import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronRight, Code2, ExternalLink, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { HeroSection } from '@/components/hero/HeroSection';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';
import { getProjectStatusTone } from '@/utils/projectStatus';

const LazyTechnicalExplorer = lazy(() =>
  import('@/components/expertise/TechnicalExplorer').then((m) => ({
    default: m.TechnicalExplorer,
  }))
);

export const HomePage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.brand.bodyName,
    url: SITE_CONFIG.brand.siteUrl,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phone,
    foundingDate: '2025-09-25',
  };

  return (
    <>
      <SEOHead
        title="INSYRAA | Intelligent Software & Digital Systems"
        description={SITE_CONFIG.brand.positioning}
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* 1. HERO */}
      <HeroSection />

      {/* 2. COMPANY INTRODUCTION */}
      <SectionWrapper
        id="studio"
        eyebrow="Company Overview"
        title="Software, design, and AI engineered as one coherent system."
        subtitle={SITE_CONFIG.brand.positioning}
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { heading: 'What We Build', body: SITE_CONFIG.studioIntro.whatWeDo },
            { heading: 'Who We Help', body: SITE_CONFIG.studioIntro.whoWeHelp },
            { heading: 'Problems We Solve', body: SITE_CONFIG.studioIntro.problemsWeSolve },
            { heading: 'Engineering Discipline', body: SITE_CONFIG.studioIntro.whyDifferent },
          ].map((block) => (
            <ModuleCard key={block.heading} variant="none">
              <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">{block.heading}</h3>
              <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                {block.body}
              </p>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>

      {/* 3. CORE SERVICES */}
      <SectionWrapper
        id="services"
        eyebrow="Core Services"
        title="Eight focused capabilities from interface to infrastructure."
        subtitle="Each module operates cleanly on its own or integrates into a complete production build."
        showTopConnector
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.services.map((service) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <ModuleCard
                variant="secondary"
                status={service.status}
                statusTone={service.status === 'LIVE' ? 'live' : 'active'}
                interactive
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2 group-hover:text-[var(--color-accent-text)] transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                    {service.tagline}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--color-divider)] pt-3 text-xs font-semibold text-[var(--color-accent-text)]">
                  <span>Inspect module</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </ModuleCard>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <ButtonLink to="/services" variant="secondary" size="md">
            View All 8 Services
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>

      {/* 4. FEATURED WORK (VERIFIED INSYRAA SYSTEMS) */}
      <SectionWrapper
        id="work"
        eyebrow="Featured Systems"
        title="Built systems running across the INSYRAA platform."
        subtitle="Inspect architecture, problem statements, stacks, and case studies for products we actively engineer and maintain."
        showTopConnector
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.projects.map((project, idx) => (
            <Reveal key={project.slug} delayMs={idx * 60}>
              <ModuleCard
                variant="secondary"
                code={project.code}
                status={project.status}
                statusTone={getProjectStatusTone(project.status)}
                interactive
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <Link
                    to={`/work/${project.slug}`}
                    className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <WorkMockupPreview
                      slug={project.slug}
                      title={project.title}
                      category={project.category}
                      screenshotUrl={project.screenshotUrl}
                    />
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-accent-text)] font-medium mb-1.5">
                      <span>{project.category}</span>
                      <span className="text-[var(--color-fg-subtle)]">{project.year}</span>
                    </div>
                    <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-3 group-hover:text-[var(--color-accent-text)] transition-colors">
                      {project.title}
                    </h3>
                  </Link>
                  <div className="space-y-3 text-sm text-[var(--color-fg-muted)]">
                    <p>
                      <strong className="text-[var(--color-fg)] font-semibold">Problem: </strong>
                      {project.problem}
                    </p>
                    <p>
                      <strong className="text-[var(--color-fg)] font-semibold">Solution: </strong>
                      {project.solution}
                    </p>
                    <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs text-[var(--color-fg-muted)]">
                      <strong className="text-[var(--color-fg)]">Outcome: </strong>
                      {project.outcome}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-0.5 text-xs text-[var(--color-fg-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-divider)] pt-4">
                  <Link
                    to={`/work/${project.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                  >
                    Read Case Study
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="flex items-center gap-3 text-xs text-[var(--color-fg-subtle)]">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1 hover:text-[var(--color-fg)]"
                      >
                        Live <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      project.appRoute && (
                        <Link
                          to={project.appRoute}
                          className="inline-flex min-h-[44px] items-center gap-1 hover:text-[var(--color-fg)]"
                        >
                          Open Module <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )
                    )}
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1 hover:text-[var(--color-fg)]"
                      >
                        GitHub <Code2 className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[var(--color-fg-subtle)]">
                        <Code2 className="h-3.5 w-3.5" /> Private
                      </span>
                    )}
                  </div>
                </div>
              </ModuleCard>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <ButtonLink to="/work" variant="secondary" size="md">
            View All Case Studies
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>

      {/* 5. FULL-STACK TECHNICAL EXPERTISE EXPLORER */}
      <SectionWrapper
        id="capabilities"
        eyebrow="Engineering Matrix"
        title="Full-stack technical expertise explorer."
        subtitle="Inspect ten connected engineering layers spanning frontend UI, REST & GraphQL backends, relational/document data stores, API security, cloud workflows, AI automation, and quality assurance."
        showTopConnector
      >
        <Suspense
          fallback={
            <div className="min-h-[420px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-fg-subtle)]">
              Loading technical architecture explorer...
            </div>
          }
        >
          <LazyTechnicalExplorer />
        </Suspense>
      </SectionWrapper>

      {/* 6. ENGINEERING PROCESS (5-STAGE PIPELINE) */}
      <SectionWrapper
        id="process"
        eyebrow="The Build Pipeline"
        title="Five sequential stages from discovery to release."
        subtitle="Inspect each stage of our build workflow. Every step delivers a verified artifact before the next begins."
        showTopConnector
      >
        <div className="module-surface rounded-2xl p-6 md:p-8">
          <div
            role="tablist"
            aria-label="INSYRAA 5-stage process"
            className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-8"
          >
            {SITE_CONFIG.processStages.map((stage, idx) => {
              const selected = idx === activeStageIdx;
              const compiled = idx <= activeStageIdx;
              return (
                <button
                  key={stage.stage}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] cursor-pointer ${
                    selected
                      ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                      : compiled
                        ? 'border-[var(--color-badge-active-bd)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-fg)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span
                      className={
                        selected
                          ? 'text-[var(--color-accent-text)] font-semibold'
                          : 'text-[var(--color-fg-subtle)]'
                      }
                    >
                      Stage {stage.stage}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${
                        compiled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border-strong)]'
                      }`}
                    />
                  </div>
                  <p className="font-display font-bold text-base">{stage.title}</p>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-accent-text)]">
                <Terminal className="h-4 w-4" />
                <span>{SITE_CONFIG.processStages[activeStageIdx].verb}</span>
              </div>
              <StatusPill label={`Stage ${SITE_CONFIG.processStages[activeStageIdx].stage} of 5`} />
            </div>
            <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
              {SITE_CONFIG.processStages[activeStageIdx].title}
            </h3>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed mb-5 max-w-[65ch]">
              {SITE_CONFIG.processStages[activeStageIdx].summary}
            </p>
            <div className="flex flex-wrap gap-2">
              {SITE_CONFIG.processStages[activeStageIdx].deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs text-[var(--color-fg)]"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <ButtonLink to="/process" variant="ghost" size="sm">
              Explore Full Engineering Process
            </ButtonLink>
          </div>
        </div>
      </SectionWrapper>

      {/* 7. TECHNOLOGY ECOSYSTEM */}
      <SectionWrapper
        id="ecosystem"
        eyebrow="Technology Ecosystem"
        title="Tools our engineering team actively ships with."
        subtitle="Organized by architectural layer—verified frameworks and tooling maintained across production and active development."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {SITE_CONFIG.ecosystem.map((group) => (
            <div key={group.layer} className="border-t-2 border-[var(--color-accent)] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-4">
                {group.layer}
              </h3>
              <ul className="space-y-2 text-sm text-[var(--color-fg)]">
                {group.tools.map((tool) => (
                  <li key={tool} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-warm)]"
                    />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* 8. WHY INSYRAA */}
      <SectionWrapper
        id="principles"
        eyebrow="Operating Principles"
        title="Why teams build with INSYRAA."
        subtitle="How we work, stated as verifiable engineering practices rather than inflated promises."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SITE_CONFIG.principles.map((p) => (
            <div key={p.code} className="border-t border-[var(--color-divider)] pt-5">
              <span className="text-xs font-semibold text-[var(--color-accent-text)]">
                Principle {p.code}
              </span>
              <h3 className="type-h3 font-bold text-[var(--color-fg)] mt-1.5 mb-2">{p.title}</h3>
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                {p.description}
              </p>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* 9. FAQ */}
      <SectionWrapper
        id="answers"
        eyebrow="Straight Answers"
        title="Direct answers before you start."
        subtitle="Verified facts on scope, engineering workflow, AI assistant security, and local browser tools."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SITE_CONFIG.faqs.slice(0, 4).map((faq) => (
            <ModuleCard key={faq.slug} variant="none" className="h-full">
              <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2.5">{faq.question}</h3>
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">{faq.answer}</p>
            </ModuleCard>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <ButtonLink to="/faq" variant="secondary" size="md">
            See All FAQs
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>

      {/* 10. FINAL CONTACT CTA */}
      <SectionWrapper showTopConnector className="pb-24">
        <ModuleCard variant="primary" interactive className="text-center">
          <div className="relative overflow-hidden py-6 md:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-build-grid opacity-35"
            />
            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="type-h1 font-bold text-[var(--color-fg)] mb-4">
                HAVE AN IDEA? LET&apos;S ENGINEER IT.
              </h2>
              <p className="text-base text-[var(--color-fg-muted)] mb-8 max-w-[58ch] mx-auto">
                Walk through our 4-Step Guided Scope Wizard or submit a project enquiry directly to
                our engineering team.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4">
                <ButtonLink to="/contact?mode=wizard" variant="primary" size="lg">
                  Guided Scope Wizard
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink to="/contact" variant="secondary" size="lg">
                  Start a Project
                </ButtonLink>
              </div>
            </div>
          </div>
        </ModuleCard>
      </SectionWrapper>
    </>
  );
};
