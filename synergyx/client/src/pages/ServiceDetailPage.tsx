import React from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { serviceGuides } from '@/config/serviceGuides';
import { SERVICE_OFFERS } from '@/config/offers';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { NotFoundPage } from './NotFoundPage';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const service = SITE_CONFIG.services.find((s) => s.slug === slug);

  if (!service) {
    return <NotFoundPage />;
  }
  const guide = serviceGuides[service.slug];
  const offer = SERVICE_OFFERS[service.slug];
  const related = SITE_CONFIG.services.filter(
    (other) =>
      other.slug !== service.slug &&
      SITE_CONFIG.pillars.some(
        (pillar) =>
          pillar.serviceSlugs.includes(service.slug) && pillar.serviceSlugs.includes(other.slug)
      )
  );

  const serviceJsonLd = {
    '@type': 'Service',
    name: service.title,
    serviceType: guide.title,
    description: service.description,
  };

  return (
    <>
      <SEOHead
        title={`${guide.title} in ${SITE_CONFIG.serviceArea.name}`}
        description={service.description}
        path={`/services/${service.slug}`}
        breadcrumbs={[
          { name: 'Services', path: '/services' },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
        jsonLd={serviceJsonLd}
      />

      <SectionWrapper
        eyebrow={`For businesses in ${SITE_CONFIG.serviceArea.name}`}
        title={guide.title}
        asH1
        subtitle={service.description}
      >
        <Link
          to="/services"
          className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          All services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <dl className="grid gap-6 border-t border-[var(--color-border-strong)] pt-6 sm:grid-cols-2">
              {[
                ['The problem it solves', offer.problem],
                ['What we build', offer.build],
                ['What you receive', offer.receive.join('. ') + '.'],
                ['Who it suits', offer.fits],
              ].map(([term, text]) => (
                <div key={term}>
                  <dt className="font-display text-lg font-semibold text-[var(--color-fg)]">
                    {term}
                  </dt>
                  <dd className="mt-1.5 text-[var(--color-fg-muted)]">{text}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-7 border-t border-[var(--color-divider)] pt-6">
              {guide.questions.map(({ question, answer }) => (
                <section key={question}>
                  <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">{question}</h2>
                  <p className="max-w-[65ch] leading-relaxed text-[var(--color-fg-muted)]">
                    {answer}
                  </p>
                </section>
              ))}
              <Link
                data-testid="service-example"
                to={guide.example.to}
                reloadDocument={guide.example.to === '/sitemap.xml'}
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-accent-text)] underline underline-offset-4"
              >
                {guide.example.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            <ModuleCard variant="none">
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-4">What we provide</h2>
              <ul className="space-y-3">
                {service.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm md:text-base text-[var(--color-fg-muted)]"
                  >
                    <CheckCircle2 className="h-5 w-5 text-[var(--color-accent-text)] shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>

            <ModuleCard variant="none">
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-4">Typical projects</h2>
              <ul className="space-y-2.5 text-sm md:text-base text-[var(--color-fg-muted)]">
                {service.useCases.map((uc) => (
                  <li key={uc} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-warm)]"
                    />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>
          </div>

          <div className="space-y-6">
            <ModuleCard variant="primary" interactive>
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
                What to include in your brief
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mb-5">{guide.brief}</p>
              <div className="space-y-3">
                <ButtonLink
                  to={`/contact?service=${encodeURIComponent(service.title)}`}
                  variant="primary"
                  className="w-full"
                >
                  Discuss your project
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink to="/contact?mode=wizard" variant="secondary" className="w-full">
                  Use the guided brief
                </ButtonLink>
                <ButtonLink to="/work" variant="ghost" className="w-full">
                  See websites we have built
                </ButtonLink>
              </div>
            </ModuleCard>
            <ModuleCard>
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-4">Tools and methods</h2>
              <div className="flex flex-wrap gap-2">
                {service.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs text-[var(--color-fg)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </ModuleCard>

            <ModuleCard variant="none">
              <h2 className="text-base font-bold">Explore related services</h2>
              {related.slice(0, 3).map((other) => (
                <Link
                  key={other.slug}
                  to={`/services/${other.slug}`}
                  className="flex min-h-11 items-center text-sm text-[var(--color-accent-text)] hover:underline"
                >
                  {other.title}
                </Link>
              ))}
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
