import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Calculator, ChevronRight, Code2, ExternalLink, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { HeroSection } from '@/components/hero/HeroSection';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';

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
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'JJ College of Engineering and Technology',
      addressLocality: 'Trichy',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
  };

  return (
    <>
      <SEOHead
        title="SYNERGYX | We Engineer What's Next"
        description={SITE_CONFIG.brand.positioning}
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* 1. HERO */}
      <HeroSection />

      {/* 2. STUDIO OVERVIEW — structural borderless ledger grid (variant="none") */}
      <SectionWrapper
        id="studio"
        eyebrow="Studio Overview"
        title="Software, design, and AI built as one coherent system."
        subtitle={`${SITE_CONFIG.origin.registrationNote} incubated at ${SITE_CONFIG.origin.campusLocation}.`}
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { heading: 'What We Do', body: SITE_CONFIG.studioIntro.whatWeDo },
            { heading: 'Who We Help', body: SITE_CONFIG.studioIntro.whoWeHelp },
            { heading: 'Problems We Solve', body: SITE_CONFIG.studioIntro.problemsWeSolve },
            { heading: 'Why We Are Different', body: SITE_CONFIG.studioIntro.whyDifferent },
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

      {/* 3. SERVICES PREVIEW — secondary bordered cards */}
      <SectionWrapper
        id="services"
        eyebrow="Service Modules"
        title="Eight focused capabilities from interface to infrastructure."
        subtitle="Each module operates cleanly on its own or integrates into a complete product build."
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

      {/* 4. FEATURED WORK */}
      <SectionWrapper
        id="work"
        eyebrow="Deployed Builds"
        title="Real systems shipped for campus and institutional partners."
        subtitle="Verified deployments from our studio logbook. Case study details open on each project page."
        showTopConnector
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.projects.map((project, idx) => (
            <Reveal key={project.slug} delayMs={idx * 60}>
              <ModuleCard
                variant="secondary"
                status={project.status}
                statusTone="live"
                interactive
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <WorkMockupPreview slug={project.slug} category={project.category} />
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-accent-text)] font-medium mb-1.5">
                    <span>{project.category}</span>
                    <span className="text-[var(--color-fg-subtle)]">{project.year}</span>
                  </div>
                  <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-3">{project.title}</h3>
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
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                  >
                    Read Case Study
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="flex items-center gap-3 text-xs text-[var(--color-fg-subtle)]">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--color-fg)]"
                      >
                        Live <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--color-fg)]"
                      >
                        GitHub <Code2 className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </ModuleCard>
            </Reveal>
          ))}
        </div>

        {/* Partner pull-quotes rendered as editorial citations rather than boxed cards */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 border-t border-[var(--color-divider)]">
          {SITE_CONFIG.testimonials.map((t) => (
            <blockquote
              key={t.author}
              className="border-l-2 border-[var(--color-accent)] pl-5 flex flex-col justify-between"
            >
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <footer className="mt-4">
                <p className="text-sm font-semibold text-[var(--color-fg)]">{t.author}</p>
                <p className="text-xs text-[var(--color-fg-subtle)]">{t.affiliation}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </SectionWrapper>

      {/* 5. CAPABILITIES — architectural structural grid (variant="none") */}
      <SectionWrapper
        id="capabilities"
        eyebrow="Engineering Matrix"
        title="Full-stack technical capabilities."
        subtitle="Eight engineering disciplines wired together so design, APIs, data, AI, and security never live in silos."
        showTopConnector
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SITE_CONFIG.capabilities.map((cap) => (
            <ModuleCard key={cap.code} variant="none">
              <h3 className="text-base font-bold text-[var(--color-fg)] mb-2">{cap.title}</h3>
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">{cap.summary}</p>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>

      {/* 6. WHY SYNERGYX — numbered operating principles */}
      <SectionWrapper
        id="principles"
        eyebrow="Operating Principles"
        title="Why teams choose SynergyX."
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

      {/* 7. PROCESS (5-STAGE SEQUENTIAL BUILD PIPELINE) */}
      <SectionWrapper
        id="process"
        eyebrow="The Build Pipeline"
        title="Five sequential stages from idea to release."
        subtitle="Inspect each stage of our build workflow. Every step delivers a verified artifact before the next begins."
        showTopConnector
      >
        <div className="module-surface rounded-2xl p-6 md:p-8">
          <div
            role="tablist"
            aria-label="SynergyX 5-stage process"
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
              Explore Full Process &amp; Cohort Metrics
            </ButtonLink>
          </div>
        </div>
      </SectionWrapper>

      {/* 8. TECHNOLOGY ECOSYSTEM — clean layered columns */}
      <SectionWrapper
        id="ecosystem"
        eyebrow="Technology Ecosystem"
        title="Tools our crew actively ships with."
        subtitle="Organized by architectural layer—only frameworks and services we maintain in production or studio labs."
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

      {/* 9. COMMUNITY & INNOVATION */}
      <SectionWrapper
        id="community"
        eyebrow="Community & Studio Lab"
        title="Learning in the open and shipping practical utilities."
        subtitle="Explore our developer tools, technical notes, workshops, and student contributor tracks."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ModuleCard variant="secondary" status="LIVE" statusTone="live" interactive>
            <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">Developer Utilities</h3>
            <p className="text-sm text-[var(--color-fg-muted)] mb-5">
              Client-side QR generator, password strength analyzer, JSON formatter/validator, and
              HTML SEO tag checker.
            </p>
            <Link
              to="/tools"
              className="text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              Open Tools
            </Link>
          </ModuleCard>

          <ModuleCard variant="secondary" status="ACTIVE">
            <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
              Workshops &amp; Events
            </h3>
            <p className="text-sm text-[var(--color-fg-muted)] mb-5">
              Campus technical sessions, 30 Days of AI notes, and hands-on engineering sprints at JJ
              College.
            </p>
            <Link
              to="/community"
              className="text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              Visit Community
            </Link>
          </ModuleCard>

          <ModuleCard variant="secondary" status="OPEN">
            <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">Student Internships</h3>
            <p className="text-sm text-[var(--color-fg-muted)] mb-5">
              {SITE_CONFIG.internshipOverview.duration}. {SITE_CONFIG.internshipOverview.mode}.
            </p>
            <Link
              to="/careers"
              className="text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              View Open Tracks
            </Link>
          </ModuleCard>
        </div>
      </SectionWrapper>

      {/* 10. STRAIGHT ANSWERS (FAQ PREVIEW) */}
      <SectionWrapper
        id="answers"
        eyebrow="Straight Answers"
        title="Direct answers before you start."
        subtitle="Verified facts on scope, estimation, technology, browser tool privacy, and studio origin."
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

      {/* 11. FINAL CTA — ONE deliberate chamfered spotlight moment */}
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
                Share your scope through our Guided Wizard, submit a direct brief, or calculate an
                indicative build range first.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4">
                <ButtonLink to="/contact?mode=wizard" variant="primary" size="lg">
                  Guided Scope Wizard
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink to="/estimator" variant="secondary" size="lg">
                  <Calculator className="h-4 w-4" />
                  Project Cost Estimator
                </ButtonLink>
              </div>
            </div>
          </div>
        </ModuleCard>
      </SectionWrapper>
    </>
  );
};
