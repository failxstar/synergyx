import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { ProjectStage } from '@/components/portfolio/ProjectStage';
import { ButtonLink } from '@/components/system/Button';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { PORTFOLIO } from '@/config/portfolio';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/utils/cn';

const GROUPS = ['All', ...new Set(PORTFOLIO.map((p) => p.group))];

/** Repeating 12-column rhythm: a wide feature, then an uneven pair, mirrored each time. */
const SPANS = ['md:col-span-12', 'md:col-span-6 lg:col-span-7', 'md:col-span-6 lg:col-span-5'];

export const WorkPage: React.FC = () => {
  const [group, setGroup] = useState('All');
  const visible = group === 'All' ? PORTFOLIO : PORTFOLIO.filter((p) => p.group === group);

  return (
    <>
      <SEOHead
        title="Website Projects & Case Studies"
        description="See websites by INSYRAA for fashion, events, photography, gifting, beauty, restaurants, car rental, cafés and interior design, with live links."
        path="/work"
        breadcrumbs={[{ name: 'Work', path: '/work' }]}
      />
      <SectionWrapper
        title="Nine websites. Nine different identities."
        asH1
        subtitle="Open any project to see how it looks and what a visitor can do there, then try the live site yourself."
      >
        <div
          className="mb-10 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by type of business"
        >
          {GROUPS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={group === name}
              onClick={() => setGroup(name)}
              className={cn(
                'min-h-[44px] cursor-pointer rounded-md border px-4 text-sm font-semibold transition-colors',
                group === name
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                  : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)] hover:border-[var(--color-accent)]'
              )}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-12 lg:gap-x-10 lg:gap-y-20">
          {visible.map((project, index) => {
            const slot = index % 3;
            const feature = slot === 0;
            return (
              <article key={project.slug} className={cn('sx-swap min-w-0', SPANS[slot])}>
                <Reveal variant="rise">
                  <div
                    className={cn(feature && 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-10')}
                  >
                    <ProjectStage
                      project={project}
                      linked
                      priority={index === 0}
                      className={cn(feature && 'lg:col-span-8')}
                    />
                    <div className={cn('mt-6', feature && 'lg:col-span-4 lg:mt-0')}>
                      <p className="text-sm font-semibold text-[var(--color-accent-text)]">
                        {project.sector}
                        {project.demo ? ' (demo build)' : ''}
                      </p>
                      <h2 className="type-h2 mt-1 font-bold text-[var(--color-fg)]">
                        {project.name}
                      </h2>
                      <p className="mt-3 max-w-[56ch] text-[var(--color-fg-muted)]">
                        {project.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-6">
                        <Link
                          to={`/work/${project.slug}`}
                          aria-label={`View the ${project.name} case study`}
                          className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-accent-text)] hover:underline"
                        >
                          View case study
                          <ArrowRight aria-hidden="true" className="h-4 w-4" />
                        </Link>
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit the live ${project.name} site (opens in a new tab)`}
                          className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-fg)] hover:underline"
                        >
                          Live site
                          <ExternalLink aria-hidden="true" className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>

        <section className="mt-24 border-t border-[var(--color-border-strong)] pt-10">
          <h2 className="type-h3 font-bold text-[var(--color-fg)]">
            Systems running behind this website
          </h2>
          <p className="mt-2 max-w-[60ch] text-[var(--color-fg-muted)]">
            We also build the parts visitors do not see. These three run on insyraa.com.
          </p>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {SITE_CONFIG.projects.map((system) => (
              <li key={system.slug}>
                <Link
                  to={`/work/${system.slug}`}
                  className="flex min-h-11 items-center gap-2 font-semibold text-[var(--color-accent-text)] hover:underline"
                >
                  {system.title}
                </Link>
                <p className="mt-1 text-sm text-[var(--color-fg-muted)]">{system.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-20 flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[28ch] font-display text-3xl font-semibold text-[var(--color-fg)]">
            Your business deserves its own look too.
          </p>
          <ButtonLink to="/contact" variant="primary" size="lg">
            Start a Project
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>
    </>
  );
};
