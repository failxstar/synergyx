import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';

export const WorkPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Work & Case Studies"
        description="Deployed systems and visual identity builds delivered by SynergyX."
        path="/work"
        breadcrumbs={[{ name: 'Work', path: '/work' }]}
      />
      <SectionWrapper
        eyebrow="Selected Work"
        title="Production builds and case studies."
        subtitle="Documented projects from our studio build history—including problem, technical approach, stack, and reported outcomes."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.projects.map((project) => (
            <ModuleCard
              key={project.slug}
              code={project.code}
              status={project.status}
              statusTone="live"
              variant="secondary"
              interactive
              className="flex flex-col justify-between"
            >
              <div>
                <WorkMockupPreview slug={project.slug} category={project.category} />
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-accent-text)] mb-1">
                  <span>{project.category}</span>
                  <span className="text-[var(--color-fg-subtle)]">{project.year}</span>
                </div>
                <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">{project.title}</h2>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-4">
                  {project.summary}
                </p>
                <p className="text-xs text-[var(--color-fg-muted)] rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 mb-4">
                  <strong className="text-[var(--color-fg)]">Outcome: </strong>
                  {project.outcome}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-0.5 text-xs text-[var(--color-fg-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--color-divider)] pt-4">
                <Link
                  to={`/work/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                >
                  View Case Study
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
                      Code <Code2 className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>
    </>
  );
};
