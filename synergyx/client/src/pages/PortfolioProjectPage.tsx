import React from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { ButtonLink } from '@/components/system/Button';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { PORTFOLIO, workImage, workSrcSet, type PortfolioProject } from '@/config/portfolio';

export const PortfolioProjectPage: React.FC<{ project: PortfolioProject }> = ({ project }) => {
  const next = PORTFOLIO[(PORTFOLIO.indexOf(project) + 1) % PORTFOLIO.length]!;
  const path = `/work/${project.slug}`;

  return (
    <>
      <SEOHead
        title={`${project.name}: ${project.sector} Website`}
        description={project.summary}
        path={path}
        breadcrumbs={[
          { name: 'Work', path: '/work' },
          { name: project.name, path },
        ]}
        jsonLd={{ '@type': 'CreativeWork', name: project.name, description: project.summary }}
      />
      <SectionWrapper
        eyebrow={`${project.sector}${project.demo ? ' (demo build)' : ''}`}
        title={project.headline}
        asH1
        subtitle={project.summary}
      >
        <div className="mb-10 flex flex-wrap items-center gap-4">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] items-center gap-2 rounded-md bg-[var(--color-accent)] px-7 font-semibold text-white hover:bg-[var(--color-accent-hover)]"
          >
            Visit {project.name}
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <Link
            to="/work"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-fg)] hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All projects
          </Link>
        </div>

        <div className="sx-window mx-auto max-w-5xl overflow-hidden rounded-xl">
          <span aria-hidden="true" className="sx-window-bar">
            <i />
            <i />
            <i />
          </span>
          <img
            src={workImage(project.slug)}
            srcSet={workSrcSet(project.slug)}
            sizes="(min-width: 1100px) 1024px, 92vw"
            width={1200}
            height={750}
            fetchPriority="high"
            alt={`${project.name} website on a desktop screen`}
            className="block h-auto w-full"
          />
        </div>

        <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <Reveal variant="rise" className="lg:col-span-5">
            <h2 className="type-h3 font-bold text-[var(--color-fg)]">The identity</h2>
            <p className="type-body-lg mt-3 text-[var(--color-fg-muted)]">{project.identity}</p>
            <h2 className="type-h3 mt-10 font-bold text-[var(--color-fg)]">A good fit for</h2>
            <p className="mt-3 text-[var(--color-fg-muted)]">{project.fits}</p>
          </Reveal>
          <Reveal variant="rise" delayMs={90} className="lg:col-span-7">
            <h2 className="type-h3 font-bold text-[var(--color-fg)]">What a visitor can do</h2>
            <ul className="mt-4 space-y-4">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-lg text-[var(--color-fg)]">
                  <Check
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal variant="scale">
          <figure className="mt-20">
            <img
              src={workImage(project.slug, '-detail')}
              srcSet={workSrcSet(project.slug, '-detail')}
              sizes="(min-width: 1280px) 1216px, 92vw"
              width={1200}
              height={750}
              loading="lazy"
              alt={`A section further down the ${project.name} website`}
              className="h-auto w-full rounded-xl border border-[var(--color-border)]"
            />
            <figcaption className="mt-3 text-sm text-[var(--color-fg-subtle)]">
              Further down the page. Screens captured from the live site.
            </figcaption>
          </figure>
        </Reveal>

        <div className="mt-20 grid grid-cols-1 gap-8 border-t border-[var(--color-border-strong)] pt-10 md:grid-cols-2">
          <div>
            <h2 className="type-h2 font-bold text-[var(--color-fg)]">Want something like this?</h2>
            <p className="mt-3 max-w-[46ch] text-[var(--color-fg-muted)]">
              Tell us about your business. We will shape it around your customers, not copy this
              one.
            </p>
            <ButtonLink
              to={`/contact?service=${encodeURIComponent('Web & Mobile Development')}&like=${encodeURIComponent(project.name)}`}
              variant="primary"
              size="lg"
              className="mt-6"
            >
              Discuss your website
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <Link to={`/work/${next.slug}`} className="group block md:justify-self-end">
            <span className="text-sm text-[var(--color-fg-subtle)]">Next project</span>
            <img
              src={workImage(next.slug, '-640')}
              width={640}
              height={400}
              loading="lazy"
              alt=""
              className="mt-2 h-auto w-full max-w-sm rounded-lg border border-[var(--color-border)] transition-transform duration-500 group-hover:-translate-y-1"
            />
            <span className="mt-3 flex items-center gap-2 font-display text-xl font-semibold text-[var(--color-fg)]">
              {next.name}
              <ArrowRight aria-hidden="true" className="sx-finder-arrow h-5 w-5" />
            </span>
          </Link>
        </div>
      </SectionWrapper>
    </>
  );
};
