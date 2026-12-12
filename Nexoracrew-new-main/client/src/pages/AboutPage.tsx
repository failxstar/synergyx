import React from 'react';
import { Award, Building2, Calendar, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="About SynergyX"
        description="About SynergyX—an MSME-registered, student-driven digital innovation studio incubated at JJ College of Engineering & Technology, Trichy."
        path="/about"
        breadcrumbs={[{ name: 'About', path: '/about' }]}
      />
      <SectionWrapper
        index="STUDIO // ABOUT"
        eyebrow="Who We Are"
        title="Engineering meaningful products from campus incubation to production."
        subtitle={SITE_CONFIG.brand.positioning}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {[
            { label: 'Founded', value: SITE_CONFIG.origin.founded, icon: Calendar },
            { label: 'Incubation Access', value: SITE_CONFIG.origin.incubation, icon: Building2 },
            { label: 'Registration', value: 'MSME Registered', icon: Award },
            {
              label: 'Documented Builds',
              value: `${SITE_CONFIG.projects.length} Flagship Projects`,
              icon: CheckCircle2,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <ModuleCard key={stat.label}>
                <Icon className="h-5 w-5 text-electric-bright mb-3" />
                <p className="text-xs font-mono uppercase tracking-wider text-slate-muted">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-offwhite mt-1">{stat.value}</p>
              </ModuleCard>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <ModuleCard code="MISSION">
            <h2 className="type-h3 font-bold text-offwhite mb-3">Our Mission</h2>
            <p className="text-sm md:text-base text-slate-copy leading-relaxed">
              To empower businesses and institutions with accessible, scalable, and thoughtfully
              engineered digital systems—bridging academic engineering with production software
              discipline.
            </p>
          </ModuleCard>
          <ModuleCard code="VISION">
            <h2 className="type-h3 font-bold text-offwhite mb-3">Our Vision</h2>
            <p className="text-sm md:text-base text-slate-copy leading-relaxed">
              To grow a trusted, student-founded studio recognized for practical AI integration,
              clean full-stack architecture, and cohesive product design.
            </p>
          </ModuleCard>
        </div>

        <div className="mb-14">
          <ModuleCard code="STUDIO // AT A GLANCE">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-cyan-telemetry">
                  Core Offerings
                </dt>
                <dd className="mt-1 text-slate-copy">
                  {SITE_CONFIG.services.length} engineering, AI, design, SEO, cloud &amp; print
                  modules
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-cyan-telemetry">
                  Incubation
                </dt>
                <dd className="mt-1 text-slate-copy">{SITE_CONFIG.origin.campusLocation}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-cyan-telemetry">
                  Project Estimation
                </dt>
                <dd className="mt-1 text-slate-copy">
                  Interactive range on /estimator; formal quote after brief review
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-cyan-telemetry">
                  Direct Contact
                </dt>
                <dd className="mt-1 text-slate-copy break-all">
                  {SITE_CONFIG.contact.email} • {SITE_CONFIG.contact.phone}
                </dd>
              </div>
            </dl>
          </ModuleCard>
        </div>

        <div className="mb-14">
          <h2 className="type-h3 font-bold text-offwhite mb-5">
            Collaborators &amp; Institutional Support
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SITE_CONFIG.collaborators.map((collab) => (
              <ModuleCard key={collab.name}>
                <p className="font-display font-bold text-offwhite">{collab.name}</p>
                <p className="text-xs text-slate-muted mt-1">{collab.domain}</p>
              </ModuleCard>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <ButtonLink to="/team" variant="secondary">
            Meet the Crew
          </ButtonLink>
          <ButtonLink to="/contact" variant="primary">
            Start a Conversation
          </ButtonLink>
        </div>
      </SectionWrapper>
    </>
  );
};
