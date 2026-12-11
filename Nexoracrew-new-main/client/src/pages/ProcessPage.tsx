import React, { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CheckCircle2, Terminal } from 'lucide-react';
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
        title="Process & Delivery"
        description="How NexoraCrew takes products from Discovery and Strategy to Design, Engineering, and Launch."
        path="/process"
      />
      <SectionWrapper
        index="PROC // 05"
        eyebrow="Engineering Workflow"
        title="Discover → Strategise → Design → Engineer → Launch & Evolve."
        subtitle="Each stage locks in clear deliverables and verification gates before advancing."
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
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-bright ${
                    active
                      ? 'border-electric-bright bg-electric/15 text-offwhite'
                      : 'border-white/10 bg-navy-surface text-slate-copy hover:border-white/25 hover:text-offwhite'
                  }`}
                >
                  <p className="font-mono text-xs text-electric-bright mb-1">STAGE {stage.stage}</p>
                  <p className="font-display font-bold">{stage.title}</p>
                </button>
              );
            })}
          </div>

          <ModuleCard
            code={`STAGE ${SITE_CONFIG.processStages[activeStageIdx].stage}`}
            status={SITE_CONFIG.processStages[activeStageIdx].verb}
          >
            <div className="flex items-center gap-2 text-electric-bright font-mono text-xs mb-2">
              <Terminal className="h-4 w-4" />
              <span>ACTIVE BUILD STAGE</span>
            </div>
            <h2 className="type-h2 font-bold text-offwhite mb-3">
              {SITE_CONFIG.processStages[activeStageIdx].title}
            </h2>
            <p className="text-base text-slate-copy mb-6 max-w-3xl">
              {SITE_CONFIG.processStages[activeStageIdx].summary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SITE_CONFIG.processStages[activeStageIdx].deliverables.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-midnight p-3 text-sm text-offwhite"
                >
                  <CheckCircle2 className="h-4 w-4 text-electric-bright shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </ModuleCard>
        </div>

        {/* Cohort Chart from real codebase stats */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-electric-bright mb-2">
              STUDIO INTERNSHIP COHORT
            </p>
            <h2 className="type-h2 font-bold text-offwhite mb-4">
              Built with mentorship and real client sprints.
            </h2>
            <p className="text-sm md:text-base text-slate-copy leading-relaxed mb-6">
              {SITE_CONFIG.internshipOverview.duration}.{' '}
              {SITE_CONFIG.internshipOverview.compensation}.{' '}
              {SITE_CONFIG.internshipOverview.certification}.
            </p>
            <ButtonLink to="/careers" variant="primary">
              Explore Careers &amp; Internships
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <ModuleCard code="COHORT // SNAPSHOT">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-sm font-semibold text-offwhite">
                Cohort Intake Snapshot (Codebase Record)
              </h3>
              <div className="flex items-center gap-4 text-xs text-slate-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-600" /> Applied
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-electric" /> Selected
                </span>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...SITE_CONFIG.internshipOverview.cohortSnapshot]}>
                  <XAxis
                    dataKey="track"
                    stroke="#8290AA"
                    tick={{ fill: '#A6B2C9', fontSize: 12 }}
                  />
                  <YAxis stroke="#8290AA" tick={{ fill: '#A6B2C9', fontSize: 12 }} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0F1C',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#F4F6FB',
                    }}
                  />
                  <Bar dataKey="applied" name="Applied" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="selected" name="Selected" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ModuleCard>
        </div>
      </SectionWrapper>
    </>
  );
};
