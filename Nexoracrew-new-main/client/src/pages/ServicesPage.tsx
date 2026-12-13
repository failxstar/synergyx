import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';

export const ServicesPage: React.FC = () => {
  const [selectedPillarId, setSelectedPillarId] = useState<'design' | 'engineer' | 'deploy'>(
    'design'
  );
  const activePillar =
    SITE_CONFIG.pillars.find((p) => p.id === selectedPillarId) ?? SITE_CONFIG.pillars[0];
  const relatedServices = SITE_CONFIG.services.filter((s) =>
    activePillar.serviceSlugs.includes(s.slug)
  );

  return (
    <>
      <SEOHead
        title="Services"
        description="Explore INSYRAA's three engineering pillars—Design, Engineer, Deploy—and eight focused engineering, AI automation, design, SEO, cloud, and security capabilities."
        path="/services"
        breadcrumbs={[{ name: 'Services', path: '/services' }]}
      />
      <SectionWrapper
        eyebrow="Engineering Lifecycle"
        title="Three pillars. Eight modular capabilities."
        asH1
        subtitle="INSYRAA delivers complete digital systems across Design, Engineering, and Deployment—or through focused individual service modules."
      >
        {/* Interactive Three-Pillar Pipeline */}
        <div className="mb-14 space-y-5">
          <div
            role="tablist"
            aria-label="INSYRAA three engineering pillars"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {SITE_CONFIG.pillars.map((pillar) => {
              const selected = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedPillarId(pillar.id)}
                  className={`text-left rounded-2xl border p-5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                    selected
                      ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-semibold text-[var(--color-accent-text)]">
                      PILLAR {pillar.code}
                    </span>
                    <StatusPill label={pillar.title} tone={selected ? 'live' : 'neutral'} />
                  </div>
                  <p className="text-base font-bold text-[var(--color-fg)] leading-snug">
                    {pillar.headline}
                  </p>
                </button>
              );
            })}
          </div>

          <div role="tabpanel">
            <ModuleCard
              code={`Pillar ${activePillar.code} — ${activePillar.title}`}
              status="ACTIVE STAGE"
              statusTone="active"
              variant="secondary"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-1">
                      Objective
                    </p>
                    <p className="text-sm md:text-base font-semibold text-[var(--color-fg)]">
                      {activePillar.objective}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-1">
                      What Happens
                    </p>
                    <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
                      {activePillar.whatHappens}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-2">
                      Technologies Involved
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activePillar.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-xs font-medium text-[var(--color-fg)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-3">
                      Engineering Capabilities
                    </p>
                    <ul className="space-y-2 text-xs md:text-sm text-[var(--color-fg-muted)]">
                      {activePillar.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-3">
                      Expected Deliverables
                    </p>
                    <ul className="space-y-2 text-xs md:text-sm text-[var(--color-fg)]">
                      {activePillar.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--color-accent-text)]" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:col-span-2 border-t border-[var(--color-divider)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-2.5">
                      Connected Service Modules
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {relatedServices.map((rel) => (
                        <Link
                          key={rel.slug}
                          to={`/services/${rel.slug}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-accent-text)] hover:border-[var(--color-accent)]"
                        >
                          <span>
                            {rel.code}: {rel.shortTitle}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </ModuleCard>
          </div>
        </div>

        <h2 className="type-h2 font-bold text-[var(--color-fg)] mb-6">
          All Eight Engineering &amp; Design Modules
        </h2>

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
