import React, { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CheckCircle2, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { useTheme } from '@/context/ThemeContext';

export const ProcessPage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const axisColor = isDark ? '#9aa7b8' : '#3d4653';
  const appliedColor = isDark ? '#475569' : '#94a3b8';
  const selectedColor = isDark ? '#0f76c0' : '#0a6f8c';

  return (
    <>
      <SEOHead
        title="Process & Delivery"
        description="How SynergyX takes products from Discovery and Strategy to Design, Engineering, and Launch."
        path="/process"
      />
      <SectionWrapper
        eyebrow="Engineering Workflow"
        title="Five structured stages from discovery to release."
        subtitle="Discover, Strategise, Design, Engineer, and Launch & Evolve. Each stage locks in clear deliverables before advancing."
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

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-2">
              Studio Internship Cohort
            </p>
            <h2 className="type-h2 font-bold text-[var(--color-fg)] mb-4">
              Built with mentorship and live client sprints.
            </h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed mb-6 max-w-[60ch]">
              {SITE_CONFIG.internshipOverview.duration}.{' '}
              {SITE_CONFIG.internshipOverview.compensation}.{' '}
              {SITE_CONFIG.internshipOverview.certification}.
            </p>
            <ButtonLink to="/careers" variant="primary">
              Explore Careers &amp; Internships
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <ModuleCard code="Cohort Intake Snapshot">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-sm font-semibold text-[var(--color-fg)]">
                Intake Breakdown (Codebase Record)
              </h3>
              <div className="flex items-center gap-4 text-xs text-[var(--color-fg-subtle)]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: appliedColor }}
                  />
                  Applied
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: selectedColor }}
                  />
                  Selected
                </span>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...SITE_CONFIG.internshipOverview.cohortSnapshot]}>
                  <XAxis
                    dataKey="track"
                    stroke={axisColor}
                    tick={{ fill: axisColor, fontSize: 12 }}
                  />
                  <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 12 }} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#11151d' : '#ffffff',
                      border: `1px solid ${isDark ? '#2a303d' : 'rgba(18,33,46,0.16)'}`,
                      borderRadius: '10px',
                      color: isDark ? '#e8ebf0' : '#12212e',
                    }}
                  />
                  <Bar dataKey="applied" name="Applied" fill={appliedColor} radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="selected"
                    name="Selected"
                    fill={selectedColor}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ModuleCard>
        </div>
      </SectionWrapper>
    </>
  );
};
