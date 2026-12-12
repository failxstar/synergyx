import React, { Suspense, lazy, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ChevronRight,
  Code2,
  ExternalLink,
  Layers,
  Plus,
  Terminal,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { StatusPill } from '@/components/system/StatusPill';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';
import { getProjectStatusTone } from '@/utils/projectStatus';

const loadMotionFeatures = () => import('@/utils/motionFeatures').then((res) => res.default);

const LazyTechnicalExplorer = lazy(() =>
  import('@/components/expertise/TechnicalExplorer').then((mod) => ({
    default: mod.TechnicalExplorer,
  }))
);

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ParallaxFinalCta: React.FC = () => {
  const ctaRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ctaRef,
    offset: ['start end', 'end start'],
  });
  const gridY = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  return (
    <SectionWrapper showTopConnector className="pb-24">
      <div ref={ctaRef}>
        <ModuleCard variant="primary" interactive className="text-center">
          <div className="relative overflow-hidden py-6 md:py-10">
            <m.div
              aria-hidden="true"
              style={shouldReduceMotion ? undefined : { y: gridY }}
              className="pointer-events-none absolute -inset-y-8 inset-x-0 bg-build-grid opacity-40"
            />
            <div className="relative z-10 mx-auto max-w-2xl">
              <Reveal variant="scale">
                <h2 className="type-h1 font-bold text-[var(--color-fg)] mb-4">
                  HAVE AN IDEA? LET&apos;S ENGINEER IT.
                </h2>
              </Reveal>
              <Reveal variant="rise" delayMs={80}>
                <p className="text-base text-[var(--color-fg-muted)] mb-8 max-w-[58ch] mx-auto">
                  Walk through our 4-Step Guided Scope Wizard or submit a project enquiry directly
                  to our engineering team.
                </p>
              </Reveal>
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
      </div>
    </SectionWrapper>
  );
};

export const HomeBelowFold: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [openFaqSlug, setOpenFaqSlug] = useState<string>(SITE_CONFIG.faqs[0]?.slug ?? '');
  const shouldReduceMotion = useReducedMotion();

  const activeProject = SITE_CONFIG.projects[activeProjectIdx] ?? SITE_CONFIG.projects[0];
  const activeStage = SITE_CONFIG.processStages[activeStageIdx] ?? SITE_CONFIG.processStages[0];

  const handleStageKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveStageIdx((idx + 1) % SITE_CONFIG.processStages.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveStageIdx(
        (idx - 1 + SITE_CONFIG.processStages.length) % SITE_CONFIG.processStages.length
      );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures}>
        {/* 2. COMPANY INTRODUCTION — STICKY EDITORIAL LOCKUP */}
        <SectionWrapper
          id="studio"
          eyebrow="Company Overview"
          title="Software, design, and AI engineered as one coherent system."
          subtitle={SITE_CONFIG.brand.positioning}
          showTopConnector
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-7">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-accent-text)]">
                    <Layers className="h-4 w-4" />
                    <span>Architectural Manifesto</span>
                  </span>
                  <StatusPill label={`Founded ${SITE_CONFIG.origin.founded}`} tone="neutral" />
                </div>
                <p className="type-h3 font-bold text-[var(--color-fg)] mb-3">
                  Built for long-term clarity, speed, and full-stack resilience.
                </p>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-6">
                  Every frontend interface, validation schema, database model, and AI integration
                  ships as one maintainable TypeScript system rather than disconnected fragments.
                </p>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink to="/about" variant="secondary" size="sm">
                    About INSYRAA
                  </ButtonLink>
                  <ButtonLink to="/process" variant="ghost" size="sm">
                    Inspect Build Process
                  </ButtonLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              {[
                { code: '01', heading: 'What We Build', body: SITE_CONFIG.studioIntro.whatWeDo },
                { code: '02', heading: 'Who We Help', body: SITE_CONFIG.studioIntro.whoWeHelp },
                {
                  code: '03',
                  heading: 'Problems We Solve',
                  body: SITE_CONFIG.studioIntro.problemsWeSolve,
                },
                {
                  code: '04',
                  heading: 'Engineering Discipline',
                  body: SITE_CONFIG.studioIntro.whyDifferent,
                },
              ].map((block, idx) => (
                <Reveal key={block.heading} variant="slide-left" delayMs={idx * 70}>
                  <div className="relative pt-5">
                    <m.span
                      aria-hidden="true"
                      initial={shouldReduceMotion ? false : { scaleX: 0 }}
                      whileInView={shouldReduceMotion ? undefined : { scaleX: 1 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                      className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--color-divider)]"
                    />
                    <span className="font-mono text-xs font-semibold text-[var(--color-accent-text)]">
                      {block.code}
                    </span>
                    <h3 className="type-h3 font-bold text-[var(--color-fg)] mt-1.5 mb-2">
                      {block.heading}
                    </h3>
                    <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                      {block.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </SectionWrapper>

        {/* 3. CORE SERVICES — COMPILING MODULE CASCADE */}
        <SectionWrapper
          id="services"
          eyebrow="Core Services"
          title="Eight focused capabilities from interface to infrastructure."
          subtitle="Each module operates cleanly on its own or integrates into a complete production build."
          className="section-band-surface"
          showTopConnector
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SITE_CONFIG.services.map((service, idx) => (
              <Reveal key={service.slug} variant="scale" delayMs={idx * 45}>
                <Link
                  to={`/services/${service.slug}`}
                  className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <ModuleCard
                    variant="secondary"
                    code={service.code}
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
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </ModuleCard>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 flex justify-end">
            <ButtonLink to="/services" variant="secondary" size="md">
              View All 8 Services
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </SectionWrapper>

        {/* 4. FEATURED WORK — PINNED INTERACTIVE ARCHITECTURE STAGE */}
        <SectionWrapper
          id="work"
          eyebrow="Featured Systems"
          title="Built systems running across the INSYRAA platform."
          subtitle="Inspect architecture, problem statements, stacks, and case studies for products we actively engineer and maintain."
          showTopConnector
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop Sticky Architectural Spotlight */}
            <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--color-accent-text)]">
                    {activeProject.code} — ACTIVE PREVIEW
                  </span>
                  <StatusPill
                    label={activeProject.status}
                    tone={getProjectStatusTone(activeProject.status)}
                  />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={activeProject.slug}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                  >
                    <WorkMockupPreview
                      slug={activeProject.slug}
                      title={activeProject.title}
                      category={activeProject.category}
                      screenshotUrl={activeProject.screenshotUrl}
                      heightClass="h-60"
                    />
                    <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
                      {activeProject.title}
                    </h3>
                    <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-4">
                      {activeProject.summary}
                    </p>
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs text-[var(--color-fg-muted)] mb-5">
                      <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-1">
                        System Architecture
                      </span>
                      <span className="leading-relaxed">{activeProject.architecture}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <ButtonLink to={`/work/${activeProject.slug}`} variant="primary" size="sm">
                        Inspect Case Study
                        <ArrowRight className="h-3.5 w-3.5" />
                      </ButtonLink>
                      <div className="flex gap-1.5">
                        {SITE_CONFIG.projects.map((proj, pIdx) => (
                          <button
                            key={proj.slug}
                            type="button"
                            onClick={() => setActiveProjectIdx(pIdx)}
                            aria-label={`Switch stage preview to ${proj.code}`}
                            className={`h-8 min-w-[44px] rounded-lg border px-2 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                              pIdx === activeProjectIdx
                                ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]'
                                : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-subtle)] hover:border-[var(--color-accent)]'
                            }`}
                          >
                            0{pIdx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  </m.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Interactive Case Study Cards */}
            <div className="lg:col-span-7 space-y-6">
              {SITE_CONFIG.projects.map((project, idx) => {
                const isSpotlight = idx === activeProjectIdx;
                return (
                  <m.div
                    key={project.slug}
                    onMouseEnter={() => setActiveProjectIdx(idx)}
                    onFocusCapture={() => setActiveProjectIdx(idx)}
                    onViewportEnter={() => setActiveProjectIdx(idx)}
                    viewport={{ amount: 0.45 }}
                  >
                    <Reveal variant="rise" delayMs={idx * 50}>
                      <ModuleCard
                        variant="secondary"
                        code={project.code}
                        status={project.status}
                        statusTone={getProjectStatusTone(project.status)}
                        interactive
                        className={`transition-colors ${
                          isSpotlight ? 'lg:border-[var(--color-accent)]' : ''
                        }`}
                      >
                        <div>
                          <Link
                            to={`/work/${project.slug}`}
                            className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                          >
                            <div className="lg:hidden">
                              <WorkMockupPreview
                                slug={project.slug}
                                title={project.title}
                                category={project.category}
                                screenshotUrl={project.screenshotUrl}
                              />
                            </div>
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
                              <strong className="text-[var(--color-fg)] font-semibold">
                                Problem:{' '}
                              </strong>
                              {project.problem}
                            </p>
                            <p>
                              <strong className="text-[var(--color-fg)] font-semibold">
                                Solution:{' '}
                              </strong>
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
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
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
                  </m.div>
                );
              })}
            </div>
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
          className="section-band-surface"
          showTopConnector
        >
          <Suspense
            fallback={
              <div className="min-h-[420px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-6 text-sm text-[var(--color-fg-subtle)]">
                Loading technical architecture explorer...
              </div>
            }
          >
            <LazyTechnicalExplorer />
          </Suspense>
        </SectionWrapper>

        {/* 6. ENGINEERING PROCESS — COMPILED HORIZONTAL TIMELINE */}
        <SectionWrapper
          id="process"
          eyebrow="The Build Pipeline"
          title="Five sequential stages from discovery to release."
          subtitle="Inspect each stage of our build workflow. Every step delivers a verified artifact before the next begins."
          showTopConnector
        >
          <div className="module-surface rounded-2xl p-6 md:p-8">
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between text-xs font-mono text-[var(--color-fg-subtle)]">
                <span>PIPELINE COMPILATION</span>
                <span className="text-[var(--color-accent-text)] font-semibold">
                  {activeStageIdx + 1} / {SITE_CONFIG.processStages.length} STAGES
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border)]"
              >
                <m.div
                  className="h-full origin-left bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-warm)]"
                  animate={{ scaleX: (activeStageIdx + 1) / SITE_CONFIG.processStages.length }}
                  transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                />
              </div>
            </div>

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
                    onKeyDown={(e) => handleStageKeyDown(e, idx)}
                    className={`relative text-left rounded-xl border p-4 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                      selected
                        ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)] -translate-y-0.5'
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
                        className={`h-2 w-2 rounded-full transition-colors ${
                          selected
                            ? 'bg-[var(--color-accent-warm)]'
                            : compiled
                              ? 'bg-[var(--color-accent)]'
                              : 'bg-[var(--color-border-strong)]'
                        }`}
                      />
                    </div>
                    <p className="font-display font-bold text-base">{stage.title}</p>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeStage.stage}
                role="tabpanel"
                initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: -10 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-accent-text)]">
                    <Terminal className="h-4 w-4" />
                    <span>{activeStage.verb}</span>
                  </div>
                  <StatusPill label={`Stage ${activeStage.stage} of 5`} />
                </div>
                <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
                  {activeStage.title}
                </h3>
                <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed mb-5 max-w-[65ch]">
                  {activeStage.summary}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeStage.deliverables.map((item, itemIdx) => (
                    <m.span
                      key={item}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: itemIdx * 0.05, ease: EASE_OUT_EXPO }}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs text-[var(--color-fg)]"
                    >
                      ✓ {item}
                    </m.span>
                  ))}
                </div>
              </m.div>
            </AnimatePresence>

            <div className="mt-6 flex justify-end">
              <ButtonLink to="/process" variant="ghost" size="sm">
                Explore Full Engineering Process
              </ButtonLink>
            </div>
          </div>
        </SectionWrapper>

        {/* 7. TECHNOLOGY ECOSYSTEM — ARCHITECTURAL WAVE REVEAL */}
        <SectionWrapper
          id="ecosystem"
          eyebrow="Technology Ecosystem"
          title="Tools our engineering team actively ships with."
          subtitle="Organized by architectural layer—verified frameworks and tooling maintained across production and active development."
          showTopConnector
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {SITE_CONFIG.ecosystem.map((group, idx) => (
              <m.div
                key={group.layer}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                className="relative pt-4"
              >
                <m.span
                  aria-hidden="true"
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  whileInView={shouldReduceMotion ? undefined : { scaleX: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.52, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
                  className="absolute inset-x-0 top-0 h-0.5 origin-left bg-[var(--color-accent)]"
                />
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
              </m.div>
            ))}
          </div>
        </SectionWrapper>

        {/* 8. WHY INSYRAA — ARCHITECTURAL LEDGER BAND */}
        <SectionWrapper
          id="principles"
          eyebrow="Operating Principles"
          title="Why teams build with INSYRAA."
          subtitle="How we work, stated as verifiable engineering practices rather than inflated promises."
          className="section-band-surface"
          showTopConnector
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SITE_CONFIG.principles.map((p, idx) => (
              <Reveal key={p.code} variant="wipe" delayMs={idx * 45}>
                <div className="border-t border-[var(--color-divider)] pt-5">
                  <span className="font-mono text-xs font-semibold text-[var(--color-accent-text)]">
                    Principle {p.code}
                  </span>
                  <h3 className="type-h3 font-bold text-[var(--color-fg)] mt-1.5 mb-2">
                    {p.title}
                  </h3>
                  <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </SectionWrapper>

        {/* 9. FAQ — SMOOTH ANIMATED ACCORDION */}
        <SectionWrapper
          id="answers"
          eyebrow="Straight Answers"
          title="Direct answers before you start."
          subtitle="Verified facts on scope, engineering workflow, AI assistant security, and local browser tools."
          showTopConnector
        >
          <div className="divide-y divide-[var(--color-divider)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            {SITE_CONFIG.faqs.slice(0, 5).map((faq) => {
              const isOpen = openFaqSlug === faq.slug;
              const panelId = `home-faq-panel-${faq.slug}`;
              const triggerId = `home-faq-trigger-${faq.slug}`;
              return (
                <div key={faq.slug} className="px-5 md:px-7">
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqSlug(isOpen ? '' : faq.slug)}
                      className="flex w-full min-h-[60px] items-center justify-between gap-4 py-4 text-left font-display text-base md:text-lg font-bold text-[var(--color-fg)] hover:text-[var(--color-accent-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                    >
                      <span>{faq.question}</span>
                      <m.span
                        aria-hidden="true"
                        animate={shouldReduceMotion ? undefined : { rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-accent-text)]"
                      >
                        <Plus className="h-4 w-4" />
                      </m.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-8 text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[68ch]">
                          {faq.answer}
                        </p>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex justify-end">
            <ButtonLink to="/faq" variant="secondary" size="md">
              See All FAQs
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </SectionWrapper>

        {/* 10. FINAL CONTACT CTA — SCROLL PARALLAX CHAMBER */}
        <ParallaxFinalCta />
      </LazyMotion>
    </MotionConfig>
  );
};
