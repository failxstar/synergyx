import React from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const ServicesPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Services"
        description="Explore INSYRAA's 8 engineering, AI automation, product design, branding, SEO, cloud, security, and print collateral capabilities."
        path="/services"
        breadcrumbs={[{ name: 'Services', path: '/services' }]}
      />
      <SectionWrapper
        eyebrow="Capabilities & Services"
        title="Eight focused engineering and design modules."
        asH1
        subtitle="Select any service module to review deliverables, benefits, tech stack, and practical use cases."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SITE_CONFIG.services.map((service) => (
            <ModuleCard
              key={service.slug}
              code={service.code}
              status={service.status}
              statusTone={service.status === 'LIVE' ? 'live' : 'active'}
              variant="secondary"
              interactive
              className="flex flex-col justify-between"
            >
              <div>
                <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">{service.title}</h2>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-4">
                  {service.tagline}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {service.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-0.5 text-xs text-[var(--color-fg-subtle)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--color-divider)] pt-4 flex items-center justify-between">
                <Link
                  to={`/services/${service.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                >
                  Module Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ModuleCard>
          ))}
        </div>

        <ModuleCard variant="primary" interactive className="mt-14">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                Ready to scope your build?
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mt-1">
                Walk through our Guided Scope Wizard, submit a brief, or ask the INSYRAA AI
                Consultant.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/contact?mode=wizard" variant="secondary">
                Guided Scope Wizard
              </ButtonLink>
              <ButtonLink to="/contact" variant="primary">
                Request Proposal
              </ButtonLink>
            </div>
          </div>
        </ModuleCard>
      </SectionWrapper>
    </>
  );
};
