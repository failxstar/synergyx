import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hammer,
  Layers,
  PenTool,
  Rocket,
  Route,
  Search,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { cn } from '@/utils/cn';

const STAGE_ICONS = [Search, Route, PenTool, Hammer, Rocket];

export const ProcessPage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const stages = SITE_CONFIG.processStages;
  const stage = stages[activeStageIdx];
  const previous = stages[activeStageIdx - 1];
  const next = stages[activeStageIdx + 1];
  const StageIcon = STAGE_ICONS[activeStageIdx % STAGE_ICONS.length];

  return (
    <>
      <SEOHead
        title="Our Software Development Process in Five Stages"
        description="Follow a software project from discovery and system architecture through interface design, development, testing, launch and ongoing improvements."
        path="/process"
        breadcrumbs={[{ name: 'Process', path: '/process' }]}
      />
      <SectionWrapper
        eyebrow="Engineering Workflow"
        title="Five stages of software development."
        asH1
        subtitle="Each stage locks in verified deliverables before the next one starts."
        className="py-10 md:py-14 lg:py-14 [&>div>div]:mb-0"
      >
        {null}
      </SectionWrapper>

      <div className="sx-ink sx-glow py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div role="group" aria-label="Project stages" className="relative">
            {/* The rail fills up to the chosen stage (wide screens, where the stages share a row). */}
            <span
              aria-hidden="true"
              className="absolute top-6 right-[10%] left-[10%] hidden h-0.5 bg-[var(--color-border-strong)] md:block"
            >
              <span
                className="block h-full origin-left bg-[var(--color-accent-text)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `scaleX(${activeStageIdx / (stages.length - 1)})` }}
              />
            </span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-5 md:gap-y-3">
              {stages.map((item, idx) => {
                const active = idx === activeStageIdx;
                const Icon = STAGE_ICONS[idx % STAGE_ICONS.length];
                return (
                  <button
                    key={item.stage}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveStageIdx(idx)}
                    className="group relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl text-left last:col-span-2 md:flex-col md:justify-start md:text-center md:last:col-span-1"
                  >
                    <span
                      className={cn(
                        'grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 transition-all duration-300 group-hover:-translate-y-1',
                        idx <= activeStageIdx
                          ? 'border-[var(--color-accent-text)]'
                          : 'border-[var(--color-border-strong)]',
                        active
                          ? 'sx-pulse bg-[var(--color-accent-text)] text-[var(--color-bg)]'
                          : 'bg-[var(--color-bg)] text-[var(--color-accent-text)]'
                      )}
                    >
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-[var(--color-accent-text)]">
                        Stage {item.stage}
                      </span>
                      <span
                        className={cn(
                          'font-display text-base font-bold md:text-lg',
                          active ? 'text-[var(--color-fg)]' : 'text-[var(--color-fg-muted)]'
                        )}
                      >
                        {item.title}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Keyed so every stage change replays the entrance. */}
          <div
            key={stage.stage}
            className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <div className="sx-swap relative overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6 md:p-8 lg:col-span-7">
              <span
                aria-hidden="true"
                className="font-display pointer-events-none absolute -top-4 right-3 text-[8rem] leading-none font-bold text-[var(--color-accent-text)] opacity-10"
              >
                {stage.stage}
              </span>
              <StageIcon aria-hidden="true" className="h-8 w-8 text-[var(--color-accent-text)]" />
              <p className="mt-5 text-sm font-semibold text-[var(--color-accent-text)]">
                {stage.verb}
              </p>
              <h2 className="type-h2 mt-2 font-bold text-[var(--color-fg)]">{stage.title}</h2>
              <p className="mt-4 max-w-[60ch] text-[var(--color-fg-muted)]">{stage.summary}</p>
              <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--color-divider)] pt-5">
                {previous && (
                  <button
                    type="button"
                    onClick={() => setActiveStageIdx(activeStageIdx - 1)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border-strong)] px-4 text-sm font-semibold text-[var(--color-fg)] hover:border-[var(--color-accent-text)]"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Back: {previous.title}
                  </button>
                )}
                {next && (
                  <button
                    type="button"
                    onClick={() => setActiveStageIdx(activeStageIdx + 1)}
                    className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-accent-text)] px-4 text-sm font-semibold text-[var(--color-bg)]"
                  >
                    Next: {next.title}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    />
                  </button>
                )}
              </div>
            </div>
            <div className="lg:col-span-5 lg:pt-8">
              <p className="mb-3 text-sm font-semibold text-[var(--color-fg)]">
                What you get at this stage
              </p>
              <ul className="space-y-3">
                {stage.deliverables.map((item, idx) => (
                  <li
                    key={item}
                    style={{ animationDelay: `${150 + idx * 110}ms` }}
                    className={cn(
                      'sx-rise flex items-center gap-3 rounded-xl border border-l-4 border-[var(--color-border-strong)] border-l-[var(--color-accent-text)] bg-[var(--color-surface)] p-4 text-[var(--color-fg)] transition-colors hover:bg-[var(--color-surface-elevated)]',
                      idx === 1 && 'sm:ml-6'
                    )}
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="sx-sage py-12 md:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:px-6 md:grid-cols-3 md:gap-6 lg:px-8">
          {SITE_CONFIG.principles.slice(0, 3).map((item, idx) => (
            <div
              key={item.code}
              className={cn(
                'sx-lift rounded-2xl border border-t-4 border-[var(--color-border-strong)] border-t-[var(--color-accent)] bg-[var(--color-surface)] p-6',
                idx === 1 && 'md:translate-y-5'
              )}
            >
              <h2 className="type-h3 font-bold text-[var(--color-fg)]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-fg-muted)]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <h2 className="type-h2 font-bold text-[var(--color-fg)]">Ready to start at stage one?</h2>
        <p className="mt-3 max-w-[60ch] text-[var(--color-fg-muted)]">
          Tell us about your project, or look through the eight services first.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink to="/contact" variant="primary" size="lg">
            Start a Project
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink to="/services" variant="secondary" size="lg">
            <Layers className="h-4 w-4" /> Explore Services
          </ButtonLink>
        </div>
      </div>
    </>
  );
};
