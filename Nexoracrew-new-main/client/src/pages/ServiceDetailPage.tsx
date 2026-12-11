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
        jsonLd={serviceJsonLd}
      />

      <SectionWrapper
        index={service.code}
        eyebrow="Service Module Specification"
        title={service.title}
        subtitle={service.tagline}
      >
        <div className="mb-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm text-slate-copy hover:text-offwhite"
          >
            <ArrowLeft className="h-4 w-4" />
            All Services
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <ModuleCard
              code="OVERVIEW"
              status={service.status}
              statusTone={service.status === 'LIVE' ? 'live' : 'active'}
            >
              <h2 className="type-h3 font-bold text-offwhite mb-3">Scope &amp; Approach</h2>
              <p className="text-base text-slate-copy leading-relaxed">{service.description}</p>
            </ModuleCard>

            <ModuleCard code="BENEFITS">
              <h2 className="type-h3 font-bold text-offwhite mb-4">Key Benefits</h2>
              <ul className="space-y-3">
                {service.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm md:text-base text-slate-copy"
                  >
                    <CheckCircle2 className="h-5 w-5 text-electric-bright shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>

            <ModuleCard code="USE CASES">
              <h2 className="type-h3 font-bold text-offwhite mb-4">Typical Use Cases</h2>
              <ul className="space-y-2.5 text-sm md:text-base text-slate-copy">
                {service.useCases.map((uc) => (
                  <li key={uc} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-violet-accent"
                    />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>
          </div>

          <div className="space-y-6">
            <ModuleCard code="TECH STACK">
              <h2 className="text-base font-bold text-offwhite mb-4">Core Technologies</h2>
              <div className="flex flex-wrap gap-2">
                {service.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/15 bg-midnight px-3 py-1.5 font-mono text-xs text-offwhite"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </ModuleCard>

            <ModuleCard code="ENGAGE" status="ENQUIRY">
              <h2 className="text-base font-bold text-offwhite mb-2">
                Start a {service.shortTitle} build
              </h2>
              <p className="text-sm text-slate-copy mb-5">
                Tell us your requirements or generate an indicative estimate first.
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
                <ButtonLink to="/estimator" variant="secondary" className="w-full">
                  Open Cost Estimator
                </ButtonLink>
              </div>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
