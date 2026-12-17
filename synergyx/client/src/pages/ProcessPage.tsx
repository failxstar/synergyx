import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const ProcessPage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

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
        subtitle="Discover, Strategise, Design, Engineer, and Launch & Evolve. Each stage locks in verified deliverables before advancing."
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {SITE_CONFIG.processStages.map((stage, idx) => {
              const active = idx === activeStageIdx;
              return (
                <button
                  key={stage.stage}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                    active
                      ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-fg)]'
                  }`}
                >
                  <p className="text-xs font-medium text-[var(--color-accent-text)] mb-1">
                    Stage {stage.stage}
                  </p>
                  <p className="font-display font-bold">{stage.title}</p>
                </button>
              );
            })}
          </div>

          <ModuleCard
            code={`Stage ${SITE_CONFIG.processStages[activeStageIdx].stage}`}
            status={SITE_CONFIG.processStages[activeStageIdx].verb}
          >
            <div className="flex items-center gap-2 text-[var(--color-accent-text)] text-xs font-medium mb-2">
              <Terminal className="h-4 w-4" />
              <span>Active Build Stage</span>
            </div>
            <h2 className="type-h2 font-bold text-[var(--color-fg)] mb-3">
              {SITE_CONFIG.processStages[activeStageIdx].title}
            </h2>
            <p className="text-base text-[var(--color-fg-muted)] mb-6 max-w-[65ch]">
              {SITE_CONFIG.processStages[activeStageIdx].summary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SITE_CONFIG.processStages[activeStageIdx].deliverables.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-fg)]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-accent-text)] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </ModuleCard>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {SITE_CONFIG.principles.slice(0, 3).map((item) => (
            <ModuleCard key={item.code} variant="none">
              <p className="text-xs font-semibold text-[var(--color-accent-text)]">
                Principle {item.code}
              </p>
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mt-1.5 mb-2">{item.title}</h2>
              <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                {item.description}
              </p>
            </ModuleCard>
          ))}
        </div>

        <ModuleCard variant="primary" interactive className="mt-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                Explore our modular service capabilities
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mt-1 max-w-[60ch]">
                Review all eight capabilities across our Design, Engineering, and Deployment
                pillars—from React &amp; TypeScript interfaces to APIs, cloud pipelines, and AI
                orchestration.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/services" variant="secondary">
                <Layers className="h-4 w-4" /> Explore Services
              </ButtonLink>
              <ButtonLink to="/contact" variant="primary">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </ModuleCard>
      </SectionWrapper>
    </>
  );
};
