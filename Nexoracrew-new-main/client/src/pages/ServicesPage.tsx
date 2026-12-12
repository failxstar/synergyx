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
        description="Explore SynergyX's 8 engineering, AI automation, product design, branding, SEO, cloud, network, and print capabilities."
        path="/services"
      />
      <SectionWrapper
        index="MOD // 08"
        eyebrow="Capabilities & Services"
        title="Eight focused engineering and design modules."
        subtitle="Select any service module to review deliverables, benefits, tech stack, and typical use cases."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SITE_CONFIG.services.map((service) => (
            <ModuleCard
              key={service.slug}
              code={service.code}
              status={service.status}
              statusTone={service.status === 'LIVE' ? 'live' : 'active'}
              interactive
              className="flex flex-col justify-between"
            >
              <div>
                <h1 className="type-h3 font-bold text-offwhite mb-2">{service.title}</h1>
                <p className="text-sm text-slate-copy leading-relaxed mb-4">{service.tagline}</p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {service.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-slate-900/12 bg-midnight px-2 py-0.5 font-mono text-[11px] text-slate-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-900/10 pt-4 flex items-center justify-between">
                <Link
                  to={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
                >
                  Module Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ModuleCard>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-slate-900/12 bg-navy-surface p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="type-h3 font-bold text-offwhite">
              Need an indicative scope range first?
            </h2>
            <p className="text-sm text-slate-copy mt-1">
              Use our interactive project estimator or talk directly with the SynergyX AI
              Consultant.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/estimator" variant="secondary">
              Launch Estimator
            </ButtonLink>
            <ButtonLink to="/contact" variant="primary">
              Request Proposal
            </ButtonLink>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
