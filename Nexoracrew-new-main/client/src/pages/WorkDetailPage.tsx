import React from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';
import { getProjectStatusTone } from '@/utils/projectStatus';
import { NotFoundPage } from './NotFoundPage';

export const WorkDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = SITE_CONFIG.projects.find((p) => p.slug === slug);

  if (!project) {
    return <NotFoundPage />;
  }

  const workJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    genre: project.category,
    creator: {
      '@type': 'Organization',
      name: SITE_CONFIG.brand.bodyName,
      url: SITE_CONFIG.brand.siteUrl,
    },
  };

  return (
    <>
      <SEOHead
        title={project.title}
        description={project.summary}
        path={`/work/${project.slug}`}
        breadcrumbs={[
          { name: 'Work', path: '/work' },
          { name: project.title, path: `/work/${project.slug}` },
        ]}
        jsonLd={workJsonLd}
      />
      <SectionWrapper
        eyebrow={`${project.category} (${project.year})`}
        title={project.title}
        asH1
        subtitle={project.summary}
      >
        <div className="mb-8">
          <Link
            to="/work"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Case Studies
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <ModuleCard code="System Preview">
              <WorkMockupPreview
                slug={project.slug}
                title={project.title}
                category={project.category}
                screenshotUrl={project.screenshotUrl}
              />
            </ModuleCard>
            <ModuleCard
              code="01 Problem Statement"
              status={project.status}
              statusTone={getProjectStatusTone(project.status)}
            >
              <p className="text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                {project.problem}
              </p>
            </ModuleCard>

            <ModuleCard code="02 Technical Solution">
              <p className="text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                {project.solution}
              </p>
            </ModuleCard>

            <ModuleCard code="03 System Architecture">
              <p className="font-mono text-xs md:text-sm text-[var(--color-fg)] leading-relaxed">
                {project.architecture}
              </p>
            </ModuleCard>

            <ModuleCard code="04 Verified Outcome">
              <p className="text-base text-[var(--color-fg)] leading-relaxed max-w-[65ch]">
                {project.outcome}
              </p>
            </ModuleCard>
          </div>

          <div className="space-y-6">
            <ModuleCard code="Technology Stack">
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-3">
                Stack &amp; Access
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 text-xs text-[var(--color-fg)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--color-divider)] pt-4">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--color-accent-text)] hover:underline"
                  >
                    Live Deployment <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  project.appRoute && (
                    <Link
                      to={project.appRoute}
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--color-accent-text)] hover:underline"
                    >
                      Inspect Live Module <ExternalLink className="h-4 w-4" />
                    </Link>
                  )
                )}
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--color-accent-text)] hover:underline"
                  >
                    GitHub Repo <Code2 className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[var(--color-fg-subtle)]">
                    <Code2 className="h-4 w-4" /> Repository: Private
                  </span>
                )}
              </div>
            </ModuleCard>

            <ModuleCard variant="primary" interactive>
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-2">
                Planning a similar system?
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mb-5">
                Start a project enquiry or scope requirements with our interactive Guided Wizard.
              </p>
              <ButtonLink to="/contact" variant="primary" className="w-full">
                Discuss Similar Build
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
