import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { TechnicalExplorer } from '@/components/expertise/TechnicalExplorer';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const ExpertisePage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Technical Expertise"
        description="Inspect INSYRAA's ten connected engineering domains spanning frontend UI, backend APIs, databases, integrations, security, cloud, AI automation, testing, architecture, and product delivery."
        path="/expertise"
        breadcrumbs={[{ name: 'Expertise', path: '/expertise' }]}
      />
      <SectionWrapper
        eyebrow="Engineering Matrix"
        title="Full-stack technical expertise explorer."
        asH1
        subtitle="Inspect ten connected engineering domains radiating from the central INSYRAA architecture core across UI, backends, data stores, APIs, security, cloud, AI, testing, system design, and product delivery."
      >
        <TechnicalExplorer />

        <div className="mt-16 border-t border-[var(--color-divider)] pt-14">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-2">
              Technology Ecosystem
            </p>
            <h2 className="type-h2 font-bold text-[var(--color-fg)]">
              Core tools actively maintained by layer.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {SITE_CONFIG.ecosystem.map((group) => (
              <div key={group.layer} className="relative pt-4">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 bg-[var(--color-accent)]"
                />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-4">
                  {group.layer}
                </h3>
                <ul className="space-y-2 text-sm text-[var(--color-fg)]">
                  {group.tools.map((tool) => (
                    <li key={tool} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-warm)]"
                      />
                      <span>{tool}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <ModuleCard variant="primary" interactive className="mt-14">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                Need help choosing the right architecture?
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mt-1 max-w-[60ch]">
                Share your goals via our Guided Scope Wizard or discuss your system requirements
                directly with engineering.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/services" variant="secondary">
                Explore Services
              </ButtonLink>
              <ButtonLink to="/contact" variant="primary">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </ModuleCard>
      </SectionWrapper>
    </>
  );
};
