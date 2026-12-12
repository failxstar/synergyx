import React from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';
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
        index={project.code}
        eyebrow={`${project.category} • ${project.year}`}
        title={project.title}
        subtitle={project.summary}
      >
        <div className="mb-8">
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-sm text-slate-copy hover:text-offwhite"
          >
            <ArrowLeft className="h-4 w-4" />
            All Case Studies
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <ModuleCard code="SYSTEM PREVIEW">
              <WorkMockupPreview slug={project.slug} category={project.category} />
            </ModuleCard>
            <ModuleCard code="01 // PROBLEM" status={project.status} statusTone="live">
              <p className="text-base text-slate-copy leading-relaxed">{project.problem}</p>
            </ModuleCard>

            <ModuleCard code="02 // SOLUTION">
              <p className="text-base text-slate-copy leading-relaxed">{project.solution}</p>
            </ModuleCard>

            <ModuleCard code="03 // REPORTED OUTCOME">
              <p className="text-base text-offwhite leading-relaxed">{project.outcome}</p>
            </ModuleCard>
          </div>

          <div className="space-y-6">
            <ModuleCard code="STACK">
              <h2 className="text-base font-bold text-offwhite mb-3">Technologies Used</h2>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-slate-900/15 bg-midnight px-3 py-1 font-mono text-xs text-offwhite"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {(project.liveUrl || project.githubUrl) && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-900/10 pt-4">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-electric-bright hover:underline"
                    >
                      Live Site <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-electric-bright hover:underline"
                    >
                      GitHub Repo <Code2 className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}
            </ModuleCard>

            <ModuleCard code="NEXT">
              <h2 className="text-base font-bold text-offwhite mb-2">Planning a similar build?</h2>
              <p className="text-sm text-slate-copy mb-5">
                Start an enquiry or compute an indicative range with our project estimator.
              </p>
              <ButtonLink to="/contact" variant="primary" className="w-full">
                Discuss Similar Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
