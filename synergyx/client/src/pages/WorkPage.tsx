import React, { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';
import { getProjectStatusTone } from '@/utils/projectStatus';

export const WorkPage: React.FC = () => {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(SITE_CONFIG.projects.map((p) => p.category)))],
    []
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const visibleProjects = useMemo(
    () =>
      selectedCategory === 'All'
        ? SITE_CONFIG.projects
        : SITE_CONFIG.projects.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <>
      <SEOHead
        title="Software & AI Engineering Case Studies"
        description="Explore how INSYRAA built its AI project brief assistant, enquiry dashboard and browser-based QR generator, with implementation details for each system."
        path="/work"
        breadcrumbs={[{ name: 'Work', path: '/work' }]}
      />
      <SectionWrapper
        eyebrow="Selected Systems"
        title="Verified systems and engineering case studies."
        asH1
        subtitle="Inspect full-stack systems shipped on this platform—including problem context, technical solution, architecture, and real implementation details."
      >
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project) => (
            <ModuleCard
              key={project.slug}
              code={project.code}
              status={project.status}
              statusTone={getProjectStatusTone(project.status)}
              variant="secondary"
              interactive
              className="flex flex-col justify-between"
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
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-accent-text)] mb-1">
                    <span>{project.category}</span>
                    <span className="text-[var(--color-fg-subtle)]">{project.year}</span>
                  </div>
                  <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3 group-hover:text-[var(--color-accent-text)] transition-colors">
                    {project.title}
                  </h2>
                </Link>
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

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-divider)] pt-4">
                <Link
                  to={`/work/${project.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                >
                  View Case Study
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
                      Code <Code2 className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--color-fg-subtle)]">
                      <Code2 className="h-3.5 w-3.5" /> Private
                    </span>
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
