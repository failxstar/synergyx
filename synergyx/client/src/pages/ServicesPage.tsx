import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { ButtonLink } from '@/components/system/Button';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { SERVICE_OFFERS } from '@/config/offers';
import { PORTFOLIO, workImage } from '@/config/portfolio';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/utils/cn';

/** Real projects shown beside the services they illustrate. */
const EXAMPLES: Partial<Record<(typeof SITE_CONFIG.services)[number]['slug'], string[]>> = {
  'web-mobile-development': ['decode', 'car-rentals', 'brew-bliss'],
  'product-ui-ux-design': ['noir', 'livora', 'restaurant'],
  'branding-identity': ['purple-knights', 'sree-maya', 'avis-studio'],
};

const BANDS = ['', 'sx-sage', '', 'sx-ink'];

export const ServicesPage: React.FC = () => (
  <>
    <SEOHead
      title={`Software, AI & Design Services in ${SITE_CONFIG.serviceArea.name}`}
      description={`Compare ${SITE_CONFIG.brand.displayName} services for ${SITE_CONFIG.serviceArea.name} businesses, from software development and AI automation to product design, technical SEO, hosting and security.`}
      path="/services"
      breadcrumbs={[{ name: 'Services', path: '/services' }]}
    />
    <SectionWrapper
      title={`Software, AI and design for ${SITE_CONFIG.serviceArea.name} businesses.`}
      asH1
      subtitle="Start from the problem you have. Pick a service below."
      className="py-10 md:py-16 lg:py-16"
    >
      <nav aria-label="Jump to a service" className="-mt-4 flex flex-wrap gap-2">
        {SITE_CONFIG.services.map((service) => (
          <a
            key={service.slug}
            href={`#${service.slug}`}
            className="inline-flex min-h-11 items-center rounded-md border border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,var(--color-surface))] px-4 text-sm font-semibold text-[var(--color-accent-text)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent)_20%,var(--color-surface))]"
          >
            {service.shortTitle}
          </a>
        ))}
      </nav>
    </SectionWrapper>

    {SITE_CONFIG.services.map((service, index) => {
      const offer = SERVICE_OFFERS[service.slug];
      const examples = EXAMPLES[service.slug];
      return (
        <section
          key={service.slug}
          id={service.slug}
          aria-labelledby={`${service.slug}-title`}
          className={cn('scroll-mt-28 py-12 md:py-16', BANDS[index % BANDS.length])}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal variant="rise">
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                <div className={cn('lg:col-span-5', index % 2 === 1 && 'lg:order-2')}>
                  <p className="text-sm font-semibold text-[var(--color-accent-text)]">
                    {service.title}
                  </p>
                  <h2
                    id={`${service.slug}-title`}
                    className="type-h2 mt-2 text-balance font-bold text-[var(--color-fg)]"
                  >
                    {offer.need}
                  </h2>
                  <p className="mt-4 text-[var(--color-fg-muted)]">{offer.problem}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      variant="primary"
                    >
                      Discuss this
                      <ArrowRight className="h-4 w-4" />
                    </ButtonLink>
                    <Link
                      to={`/services/${service.slug}`}
                      aria-label={`Explore ${service.title}`}
                      className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                    >
                      Read more
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 md:p-7 lg:col-span-7">
                  <p className="type-body-lg text-[var(--color-fg)]">{offer.build}</p>
                  {examples && (
                    <ul
                      className="mt-5 grid grid-cols-3 gap-3"
                      aria-label={`Example projects for ${service.title}`}
                    >
                      {examples.map((slug) => {
                        const project = PORTFOLIO.find((p) => p.slug === slug)!;
                        return (
                          <li key={slug}>
                            <Link to={`/work/${slug}`} className="group block">
                              <img
                                src={workImage(slug, '-640')}
                                width={640}
                                height={400}
                                loading="lazy"
                                alt=""
                                className="h-auto w-full rounded-md border border-[var(--color-border)] transition-transform duration-500 group-hover:-translate-y-1"
                              />
                              <span className="mt-1.5 block text-sm font-medium text-[var(--color-fg)]">
                                {project.name}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <details className="group mt-5 border-t border-[var(--color-divider)]">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 pt-2 text-sm font-semibold text-[var(--color-accent-text)] [&::-webkit-details-marker]:hidden">
                      What you receive and who it suits
                      <Plus
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45"
                      />
                    </summary>
                    <ul className="mt-3 space-y-2.5">
                      {offer.receive.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-[var(--color-fg)]">
                          <Check
                            aria-hidden="true"
                            className="mt-1 h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-sm text-[var(--color-fg-subtle)]">
                      Suits: {offer.fits}
                    </p>
                  </details>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      );
    })}

    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
      <h2 className="type-h2 font-bold text-[var(--color-fg)]">Not sure which one you need?</h2>
      <p className="mt-3 max-w-[52ch] text-[var(--color-fg-muted)]">
        Describe the problem in your own words and we will suggest where to start.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to="/contact" variant="primary" size="lg">
          Start a Project
          <ArrowRight className="h-4 w-4" />
        </ButtonLink>
        <ButtonLink to="/contact?mode=wizard" variant="secondary" size="lg">
          Guided Scope Wizard
        </ButtonLink>
      </div>
    </div>
  </>
);
