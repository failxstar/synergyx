import React from 'react';
import { Calendar, CheckCircle2, Cpu, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="About INSYRAA"
        description={SITE_CONFIG.brand.positioning}
        path="/about"
        breadcrumbs={[{ name: 'About', path: '/about' }]}
      />
      <SectionWrapper
        eyebrow="Who We Are"
        title="Engineering intelligent software and resilient digital systems."
        asH1
        subtitle={SITE_CONFIG.brand.positioning}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {[
            { label: 'Founded', value: SITE_CONFIG.origin.founded, icon: Calendar },
            { label: 'Entity Focus', value: SITE_CONFIG.origin.companyType, icon: Cpu },
            {
              label: 'Capabilities',
              value: `${SITE_CONFIG.services.length} Core Modules`,
              icon: ShieldCheck,
            },
            {
              label: 'Portfolio Systems',
              value: `${SITE_CONFIG.projects.length} Shipped Builds`,
              icon: CheckCircle2,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <ModuleCard key={stat.label}>
                <Icon className="h-5 w-5 text-[var(--color-accent-text)] mb-3" />
                <p className="text-xs font-medium text-[var(--color-fg-subtle)]">{stat.label}</p>
                <p className="text-lg font-bold text-[var(--color-fg)] mt-1">{stat.value}</p>
              </ModuleCard>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          <ModuleCard variant="none">
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Our Mission</h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              To empower businesses and product teams with accessible, scalable, and thoughtfully
              engineered software systems combining reliable backend architecture with clear UI
              craft.
            </p>
          </ModuleCard>
          <ModuleCard variant="none">
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Our Vision</h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              To build trusted, enduring technology platforms recognized for practical AI
              integration, strict engineering discipline, and high-clarity design systems.
            </p>
          </ModuleCard>
        </div>

        <div className="mb-14">
          <ModuleCard code="Company Overview">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
              <div>
                <dt className="text-xs font-medium text-[var(--color-accent-text)]">
                  Core Offerings
                </dt>
                <dd className="mt-1 text-[var(--color-fg-muted)]">
                  {SITE_CONFIG.services.length} engineering, AI, design, SEO, security &amp; cloud
                  modules
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--color-accent-text)]">
                  Architecture
                </dt>
                <dd className="mt-1 text-[var(--color-fg-muted)]">
                  Full-stack TypeScript, React, Node.js, MongoDB &amp; Python AI pipelines
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--color-accent-text)]">
                  Project Scoping
                </dt>
                <dd className="mt-1 text-[var(--color-fg-muted)]">
                  Guided 4-Step Wizard, direct enquiry, or INSYRAA AI Consultant
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--color-accent-text)]">
                  Direct Contact
                </dt>
                <dd className="mt-1 text-[var(--color-fg-muted)] break-all">
                  <div>{SITE_CONFIG.contact.email}</div>
                  <div>{SITE_CONFIG.contact.phone}</div>
                </dd>
              </div>
            </dl>
          </ModuleCard>
        </div>

        <div className="flex flex-wrap gap-4">
          <ButtonLink to="/work" variant="secondary">
            Explore Our Work
          </ButtonLink>
          <ButtonLink to="/contact" variant="primary">
            Start a Conversation
          </ButtonLink>
        </div>
      </SectionWrapper>
    </>
  );
};
