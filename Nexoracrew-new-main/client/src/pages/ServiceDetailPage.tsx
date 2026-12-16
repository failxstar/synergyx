import React from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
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

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description,
    provider: {
      '@type': 'Organization',
      name: SITE_CONFIG.brand.bodyName,
      url: SITE_CONFIG.brand.siteUrl,
    },
  };

  return (
    <>
      <SEOHead
        title={service.title}
        description={service.description}
        path={`/services/${service.slug}`}
        breadcrumbs={[
          { name: 'Services', path: '/services' },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
        jsonLd={serviceJsonLd}
      />

      <SectionWrapper
        eyebrow="Service Specification"
        title={service.title}
        asH1
        subtitle={service.tagline}
      >
        <div className="mb-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Services
          </Link>
        </div>

        <dl className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[var(--color-divider)] py-5">
          <div>
            <dt className="text-xs font-medium text-[var(--color-accent-text)]">Module ID</dt>
            <dd className="mt-1 text-sm font-semibold text-[var(--color-fg)]">{service.code}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[var(--color-accent-text)]">Ideal For</dt>
            <dd className="mt-1 text-sm text-[var(--color-fg-muted)]">{service.useCases[0]}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[var(--color-accent-text)]">Status</dt>
            <dd className="mt-1 text-sm text-[var(--color-fg-muted)]">
              {service.status === 'LIVE' ? 'Active AI & Growth Module' : 'Core Engineering Module'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[var(--color-accent-text)]">Quick Action</dt>
            <dd className="mt-1 text-sm">
              <Link
                to="/contact?mode=wizard"
                className="font-medium text-[var(--color-accent-text)] hover:underline"
              >
                Scope in Guided Wizard
              </Link>
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <ModuleCard
              code="Overview"
              status={service.status}
              statusTone={service.status === 'LIVE' ? 'live' : 'active'}
            >
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">
                Scope &amp; Approach
              </h2>
              <p className="text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                {service.description}
              </p>
            </ModuleCard>

            <ModuleCard variant="none">
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-4">Key Benefits</h2>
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
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-4">Typical Use Cases</h2>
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
            <ModuleCard code="Core Technologies">
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-4">Stack</h2>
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

            <ModuleCard variant="primary" interactive status="Enquiry">
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-2">
                Start a {service.shortTitle} build
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mb-5">
                Tell us your technical requirements or walk through our guided scope wizard.
              </p>
              <div className="space-y-3">
                <ButtonLink
                  to={`/contact?service=${encodeURIComponent(service.title)}`}
                  variant="primary"
                  className="w-full"
                >
                  Enquire About {service.shortTitle}
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink to="/contact?mode=wizard" variant="secondary" className="w-full">
                  Launch Guided Wizard
                </ButtonLink>
              </div>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
