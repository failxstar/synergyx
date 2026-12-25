import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, Gauge, Network, Search, Type } from 'lucide-react';
import { PORTFOLIO, workImage, workSrcSet, type PortfolioProject } from '@/config/portfolio';
import { SITE_CONFIG, type ServiceDefinition } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { Reveal } from '@/components/system/Reveal';
import { cn } from '@/utils/cn';

const heading = 'type-h2 text-balance font-bold text-[var(--color-fg)]';
const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const textLink =
  'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-accent-text)] hover:underline';

const project = (slug: string) => PORTFOLIO.find((p) => p.slug === slug)!;

/* ---------------- Capabilities ---------------- */

const serviceName = (slug: ServiceDefinition['slug']) =>
  SITE_CONFIG.services.find((s) => s.slug === slug)?.shortTitle ?? slug;

const WebVisual = () => (
  <div className="flex items-start justify-center gap-4 sm:gap-6">
    {['noir', 'brew-bliss'].map((slug, i) => (
      <Link
        key={slug}
        to={`/work/${slug}`}
        aria-label={`See the ${project(slug).name} project`}
        className={cn('sx-handset sx-rise w-[42%] max-w-52', i === 1 && 'mt-10')}
      >
        <img
          src={workImage(slug, '-mobile')}
          width={585}
          height={1266}
          loading="lazy"
          alt={`${project(slug).name} website on a phone`}
          className="block w-full"
        />
      </Link>
    ))}
  </div>
);

const SoftwareVisual = () => (
  <figure>
    <div className="sx-window overflow-hidden rounded-xl">
      <span aria-hidden="true" className="sx-window-bar">
        <i />
        <i />
        <i />
      </span>
      <img
        src="/work/portal-login.webp"
        srcSet="/work/portal-login-800.webp 800w, /work/portal-login.webp 1600w"
        sizes="(min-width: 1024px) 600px, 92vw"
        width={1600}
        height={1000}
        loading="lazy"
        alt="Sign-in screen of the INSYRAA client portal"
        className="block w-full"
      />
    </div>
    <figcaption className="type-caption mt-3 text-[var(--color-fg-subtle)]">
      Our own client portal, for milestones, deliverables and approvals.
    </figcaption>
  </figure>
);

/** Each step sits one stair higher than the last, ending at the goal of being found. */
const GROWTH_STEPS = [
  {
    title: 'Page titles',
    body: 'Every page gets a clear title and description, so searchers know what they will find.',
    Icon: Type,
  },
  {
    title: 'Site structure',
    body: 'Headings, links and a sitemap arranged so search engines can read the whole site.',
    Icon: Network,
  },
  {
    title: 'Loading speed',
    body: 'We trim heavy images and scripts so pages open quickly on a phone.',
    Icon: Gauge,
  },
  {
    title: 'Search visibility',
    body: 'We check indexing and structured data, so your pages can appear in results.',
    Icon: Search,
  },
];

const GrowthVisual = () => {
  const [open, setOpen] = useState(0);
  return (
    <ol aria-label="What we work on for search" className="space-y-3">
      {GROWTH_STEPS.map(({ title, body, Icon }, i) => (
        <li key={title} style={{ marginLeft: `${i * 7}%` }}>
          <Reveal variant="slide-left" delayMs={i * 120}>
            <div className="sx-stair" data-open={open === i}>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`growth-step-${i}`}
                onClick={() => setOpen(i)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(i)}
                className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left sm:gap-4 sm:px-5"
              >
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="flex-1 font-display text-xl font-bold leading-tight tracking-tight md:text-3xl">
                  {title}
                </span>
                <ArrowRight aria-hidden="true" className="sx-stair-mark h-5 w-5 shrink-0" />
              </button>
              <div id={`growth-step-${i}`} className="sx-collapse" data-open={open === i}>
                <div>
                  <p className="sx-stair-body px-4 pb-4 sm:px-5">{body}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
};

const CAPABILITIES: {
  title: string;
  body: string;
  to: string;
  explore: string;
  services: ServiceDefinition['slug'][];
  Visual: React.FC;
}[] = [
  {
    title: 'Web Experiences',
    body: 'Professional websites and digital platforms, designed for phones first and built to be easy to use.',
    to: '/services/web-mobile-development',
    explore: 'Explore websites and apps',
    services: ['web-mobile-development', 'product-ui-ux-design', 'branding-identity'],
    Visual: WebVisual,
  },
  {
    title: 'Software Engineering',
    body: 'Custom software shaped around how your team works: portals, dashboards and automation.',
    to: '/services',
    explore: 'Explore software services',
    services: ['ai-automation', 'cloud-hosting', 'network-infrastructure'],
    Visual: SoftwareVisual,
  },
  {
    title: 'Digital Growth',
    body: 'SEO strategy, website optimisation and the technical fixes that help people find you.',
    to: '/services/seo-growth',
    explore: 'Explore SEO and growth',
    services: ['seo-growth'],
    Visual: GrowthVisual,
  },
];

export const Capabilities: React.FC = () => (
  <section
    id="capabilities"
    aria-labelledby="capabilities-title"
    className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] py-14 md:py-24"
  >
    <div className={container}>
      <h2 id="capabilities-title" className={`${heading} max-w-[18ch]`}>
        What we can build for you
      </h2>
      {CAPABILITIES.map((item, index) => (
        <article
          key={item.title}
          className="mt-10 grid grid-cols-1 items-center gap-8 border-t border-[var(--color-border-strong)] pt-10 md:mt-16 md:pt-16 lg:grid-cols-12 lg:gap-16"
        >
          <Reveal
            variant="rise"
            className={cn('lg:col-span-5', index === 1 && 'lg:order-2 lg:col-start-8')}
          >
            <span
              aria-hidden="true"
              className="font-display text-6xl font-bold text-[var(--color-sage)] md:text-7xl"
            >
              0{index + 1}
            </span>
            <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--color-fg)] md:text-4xl">
              {item.title}
            </h3>
            <p className="type-body-lg mt-4 max-w-[44ch] text-[var(--color-fg-muted)]">
              {item.body}
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5">
              {item.services.map((slug) => (
                <li key={slug}>
                  <Link
                    to={`/services/${slug}`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-fg)] underline decoration-[var(--color-sage)] underline-offset-4 hover:text-[var(--color-accent-text)]"
                  >
                    {serviceName(slug)}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to={item.to} className={`${textLink} mt-3`}>
              {item.explore}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal
            variant="rise"
            delayMs={90}
            className={cn('lg:col-span-7', index === 1 && 'lg:order-1')}
          >
            <item.Visual />
          </Reveal>
        </article>
      ))}
    </div>
  </section>
);

/* ---------------- Featured work ---------------- */

/** One lead project, then two uneven pairs. The hero already shows the other three. */
const FEATURED = [
  { slug: 'purple-knights', span: 'md:col-span-12', lead: true },
  { slug: 'noir', span: 'md:col-span-6 lg:col-span-7', lead: false },
  { slug: 'livora', span: 'md:col-span-6 lg:col-span-5 lg:mt-20', lead: false },
  { slug: 'car-rentals', span: 'md:col-span-6 lg:col-span-5', lead: false },
  { slug: 'brew-bliss', span: 'md:col-span-6 lg:col-span-7 lg:mt-20', lead: false },
];
const MORE = PORTFOLIO.filter((p) => !FEATURED.some((f) => f.slug === p.slug));

const ProjectLabel: React.FC<{ item: PortfolioProject }> = ({ item }) => (
  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-fg-subtle)]">
    <span className="font-semibold text-[var(--color-accent-text)]">{item.sector}</span>
    <span>{item.name}</span>
    {item.demo && <span className="rounded border border-current px-1.5 text-xs">Demo build</span>}
  </p>
);

export const FeaturedWork: React.FC = () => (
  <section id="work" aria-labelledby="work-title" className="sx-ink py-14 md:py-24">
    <div className={container}>
      <Reveal variant="rise">
        <h2 id="work-title" className={`${heading} max-w-[20ch]`}>
          Built something like your business?
        </h2>
        <p className="type-body-lg mb-12 mt-4 max-w-[54ch] text-[var(--color-fg-muted)]">
          {PORTFOLIO.length} websites, each with its own look, because each business does.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-12 lg:gap-y-14">
        {FEATURED.map(({ slug, span, lead }) => {
          const item = project(slug);
          return (
            <Reveal key={slug} variant="rise" className={span}>
              <Link
                to={`/work/${slug}`}
                className={cn(
                  'sx-feature group block',
                  lead && 'lg:grid lg:grid-cols-12 lg:items-end lg:gap-8'
                )}
              >
                <span className={cn('sx-feature-shot block', lead && 'lg:col-span-8')}>
                  <img
                    src={workImage(slug)}
                    srcSet={workSrcSet(slug)}
                    sizes={
                      lead ? '(min-width: 1024px) 820px, 92vw' : '(min-width: 1024px) 700px, 92vw'
                    }
                    width={1200}
                    height={750}
                    loading="lazy"
                    alt={`${item.name} website`}
                    className="block w-full"
                  />
                </span>
                <span className={cn('mt-5 block', lead && 'lg:col-span-4 lg:mt-0')}>
                  <ProjectLabel item={item} />
                  <h3
                    className={cn(
                      'mt-2 text-balance font-display font-bold tracking-tight text-[var(--color-fg)]',
                      lead ? 'text-2xl md:text-4xl' : 'text-xl md:text-2xl'
                    )}
                  >
                    {item.headline}
                  </h3>
                  <span className="mt-2 block max-w-[52ch] text-[var(--color-fg-muted)] max-sm:hidden">
                    {item.summary}
                  </span>
                  <span className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-accent-text)] group-hover:underline">
                    Explore project
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <ul className="mt-16 grid grid-cols-1 border-t border-[var(--color-border-strong)] sm:grid-cols-2 lg:grid-cols-4">
        {MORE.map((item) => (
          <li key={item.slug}>
            <Link
              to={`/work/${item.slug}`}
              className="group flex min-h-16 items-center justify-between gap-3 border-b border-[var(--color-divider)] py-3 sm:pr-8 lg:border-b-0"
            >
              <span>
                <h3 className="font-display text-lg font-bold text-[var(--color-fg)] group-hover:text-[var(--color-accent-text)]">
                  {item.sector}
                </h3>
                <span className="text-sm text-[var(--color-fg-subtle)]">
                  {item.name}
                  {item.demo && ' (demo build)'}
                </span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
              />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <ButtonLink to="/work" variant="secondary" size="lg">
          View all {PORTFOLIO.length} projects
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </ButtonLink>
      </div>
    </div>
  </section>
);
