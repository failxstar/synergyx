import React from 'react';
import { Calendar, CheckCircle2, Cpu, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const AboutPage: React.FC = () => {
  const { founder } = SITE_CONFIG;
  const hasFounderProfile = founder.name.trim().length > 0;
  const founderLinks = [
    { label: 'LinkedIn', href: founder.links.linkedin },
    { label: 'GitHub', href: founder.links.github },
    { label: 'X', href: founder.links.x },
  ].filter((link) => link.href.trim().length > 0);

  return (
    <>
      <SEOHead
        title="About INSYRAA | Our Engineering Team & Mission"
        description="Meet the team behind INSYRAA and learn how we approach software architecture, accessible product design and practical AI for growing businesses."
        path="/about"
        breadcrumbs={[{ name: 'About', path: '/about' }]}
      />
      <SectionWrapper
        eyebrow="Who We Are"
        title="About INSYRAA and our engineering team."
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
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Why INSYRAA Exists</h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              Too many digital projects fail from disconnected design handoffs, brittle schemas, and
              short-lived hacks. INSYRAA was founded to unite problem discovery, systems design,
              full-stack engineering, and production deployment under one disciplined workflow.
            </p>
          </ModuleCard>
          <ModuleCard variant="none">
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">
              Engineering Philosophy
            </h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              {SITE_CONFIG.brand.supportingMessage} Every build favors shared TypeScript contracts,
              verifiable tests, WCAG-AA accessibility, and server-isolated AI over fragile
              complexity.
            </p>
          </ModuleCard>
          <ModuleCard variant="none">
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Our Mission</h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              To empower founders, startups, and growing organizations with accessible, scalable,
              and thoughtfully engineered software systems combining reliable backend architecture
              with clear UI craft.
            </p>
          </ModuleCard>
          <ModuleCard variant="none">
            <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">
              Vision &amp; Future Direction
            </h2>
            <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed max-w-[62ch]">
              To expand practical AI product tooling, reusable full-stack platform accelerators, and
              long-term engineering partnerships across web, mobile, cloud, and automation systems.
            </p>
          </ModuleCard>
        </div>

        <section id="team" aria-labelledby="team-heading" className="mb-14 scroll-mt-28">
          <div className="mb-6">
            <h2 id="team-heading" className="type-h2 font-bold text-[var(--color-fg)]">
              Team
            </h2>
            <p className="mt-3 max-w-[65ch] text-sm md:text-base text-[var(--color-fg-muted)]">
              The people behind INSYRAA.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SITE_CONFIG.team.map((member) => (
              <ModuleCard key={member.name} variant="secondary">
                <h3 className="type-h3 font-bold text-[var(--color-fg)]">{member.name}</h3>
              </ModuleCard>
            ))}
          </div>
        </section>

        {/* Core Areas of Focus */}
        <div className="mb-14">
          <h2 className="type-h2 font-bold text-[var(--color-fg)] mb-6">Core Areas of Focus</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SITE_CONFIG.pillars.map((pillar) => (
              <ModuleCard key={pillar.id} code={`Pillar ${pillar.code}`} status={pillar.title}>
                <h3 className="type-h3 font-bold text-[var(--color-fg)] mb-2">{pillar.headline}</h3>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                  {pillar.whatHappens}
                </p>
              </ModuleCard>
            ))}
          </div>
        </div>

        {/* Conditional Founder Profile (only rendered once verified fields are supplied in SITE_CONFIG.founder) */}
        {hasFounderProfile && (
          <div className="mb-14">
            <ModuleCard code="Leadership" status="Founder Profile" variant="secondary">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                {founder.portraitUrl.trim().length > 0 && (
                  <img
                    src={founder.portraitUrl}
                    alt={`${founder.name} portrait`}
                    width={112}
                    height={112}
                    loading="lazy"
                    className="h-28 w-28 rounded-2xl object-cover border border-[var(--color-border-strong)] shrink-0"
                  />
                )}
                <div className="space-y-2.5 min-w-0">
                  <div>
                    <h2 className="type-h3 font-bold text-[var(--color-fg)]">{founder.name}</h2>
                    {founder.role.trim().length > 0 && (
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mt-0.5">
                        {founder.role}
                      </p>
                    )}
                  </div>
                  {founder.shortBio.trim().length > 0 && (
                    <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                      {founder.shortBio}
                    </p>
                  )}
                  {founder.background.trim().length > 0 && (
                    <p className="text-xs text-[var(--color-fg-subtle)] leading-relaxed max-w-[65ch]">
                      {founder.background}
                    </p>
                  )}
                  {founder.vision.trim().length > 0 && (
                    <p className="text-xs text-[var(--color-fg-muted)] italic max-w-[65ch]">
                      &ldquo;{founder.vision}&rdquo;
                    </p>
                  )}
                  {founderLinks.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {founderLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 text-xs font-medium text-[var(--color-accent-text)] hover:border-[var(--color-accent)]"
                        >
                          {item.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ModuleCard>
          </div>
        )}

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
          <ButtonLink to="/services" variant="secondary">
            Explore Services
          </ButtonLink>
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
