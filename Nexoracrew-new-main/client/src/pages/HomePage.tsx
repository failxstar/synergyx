import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Calculator, ChevronRight, Code2, ExternalLink, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { HeroSection } from '@/components/hero/HeroSection';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';
import { WorkMockupPreview } from '@/components/work/WorkMockupPreview';

export const HomePage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.brand.bodyName,
    url: SITE_CONFIG.brand.siteUrl,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phone,
    foundingDate: '2025-09-25',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'JJ College of Engineering and Technology',
      addressLocality: 'Trichy',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
  };

  return (
    <>
      <SEOHead
        title="SYNERGYX | We Engineer What's Next"
        description={SITE_CONFIG.brand.positioning}
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* 1. HERO */}
      <HeroSection />

      {/* 2. STUDIO INTRODUCTION */}
      <SectionWrapper
        id="studio"
        index="01"
        eyebrow="Studio Overview"
        title="Software, design, and AI built as one coherent system."
        subtitle={
          SITE_CONFIG.origin.registrationNote +
          ' incubated at ' +
          SITE_CONFIG.origin.campusLocation +
          '.'
        }
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { code: 'INTRO-01', heading: 'What We Do', body: SITE_CONFIG.studioIntro.whatWeDo },
            { code: 'INTRO-02', heading: 'Who We Help', body: SITE_CONFIG.studioIntro.whoWeHelp },
            {
              code: 'INTRO-03',
              heading: 'Problems We Solve',
              body: SITE_CONFIG.studioIntro.problemsWeSolve,
            },
            {
              code: 'INTRO-04',
              heading: 'Why We Are Different',
              body: SITE_CONFIG.studioIntro.whyDifferent,
            },
          ].map((block) => (
            <ModuleCard key={block.code} code={block.code} status="ACTIVE">
              <h3 className="type-h3 font-bold text-offwhite mb-2">{block.heading}</h3>
              <p className="text-sm md:text-base text-slate-copy leading-relaxed">{block.body}</p>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>

      {/* 3. SERVICES PREVIEW (8 MODULE CARDS) */}
      <SectionWrapper
        id="services"
        index="02"
        eyebrow="Service Modules"
        title="Eight focused capabilities—from interface to infrastructure."
        subtitle="Each module operates cleanly on its own or integrates into a full product build."
        showTopConnector
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.services.map((service) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-bright"
            >
              <ModuleCard
                code={service.code}
                status={service.status}
                statusTone={service.status === 'LIVE' ? 'live' : 'active'}
                interactive
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <h3 className="type-h3 font-bold text-offwhite mb-2 group-hover:text-electric-bright transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-copy leading-relaxed">{service.tagline}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-mono text-electric-bright">
                  <span>Inspect module</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </ModuleCard>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <ButtonLink to="/services" variant="secondary" size="md">
            View All 8 Services
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>

      {/* 4. FEATURED WORK */}
      <SectionWrapper
        id="work"
        index="03"
        eyebrow="Deployed Builds"
        title="Real systems shipped for campus and institutional partners."
        subtitle="Verified deployments from our studio logbook. Case study details expand on each project page."
        showTopConnector
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.projects.map((project, idx) => (
            <Reveal key={project.slug} delayMs={idx * 70}>
              <ModuleCard
                code={project.code}
                status={project.status}
                statusTone="live"
                interactive
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <WorkMockupPreview slug={project.slug} category={project.category} />
                  <p className="text-xs font-mono text-electric-bright mb-1">
                    {project.category} • {project.year}
                  </p>
                  <h3 className="type-h3 font-bold text-offwhite mb-3">{project.title}</h3>
                  <div className="space-y-3 text-sm text-slate-copy">
                    <p>
                      <strong className="text-offwhite font-medium">Problem: </strong>
                      {project.problem}
                    </p>
                    <p>
                      <strong className="text-offwhite font-medium">Solution: </strong>
                      {project.solution}
                    </p>
                    <p className="rounded-lg border border-white/10 bg-midnight/70 p-3 text-xs text-slate-copy">
                      <strong className="text-offwhite">Outcome:</strong> {project.outcome}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-copy"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <Link
                    to={`/work/${project.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-telemetry hover:underline"
                  >
                    Read Case Study
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="flex items-center gap-3 text-xs text-slate-muted">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-offwhite"
                      >
                        Live <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-offwhite"
                      >
                        GitHub <Code2 className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </ModuleCard>
            </Reveal>
          ))}
        </div>

        {/* Partner & Testimonial proof recorded in existing codebase */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.testimonials.map((t) => (
            <div key={t.author} className="module-surface rounded-2xl p-6">
              <p className="text-sm text-slate-copy leading-relaxed">“{t.quote}”</p>
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-sm font-semibold text-offwhite">{t.author}</p>
                <p className="text-xs text-slate-muted">{t.affiliation}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* 5. CAPABILITIES */}
      <SectionWrapper
        id="capabilities"
        index="04"
        eyebrow="Engineering Matrix"
        title="Full-stack technical capabilities."
        subtitle="Eight engineering disciplines wired together so design, APIs, data, AI, and security never live in silos."
        showTopConnector
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.capabilities.map((cap) => (
            <ModuleCard key={cap.code} code={cap.code}>
              <h3 className="text-base font-bold text-offwhite mb-2">{cap.title}</h3>
              <p className="text-sm text-slate-copy leading-relaxed">{cap.summary}</p>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>

      {/* 6. WHY SYNERGYX */}
      <SectionWrapper
        id="principles"
        index="05"
        eyebrow="Operating Principles"
        title="Why teams choose SynergyX."
        subtitle="How we work—stated as verifiable engineering practices rather than inflated promises."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.principles.map((p) => (
            <div key={p.code} className="module-surface rounded-2xl p-6">
              <span className="font-mono text-xs text-electric-bright">PRINCIPLE // {p.code}</span>
              <h3 className="type-h3 font-bold text-offwhite mt-2 mb-2">{p.title}</h3>
              <p className="text-sm text-slate-copy leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* 7. PROCESS (5-STAGE INTERACTIVE BUILD PIPELINE) */}
      <SectionWrapper
        id="process"
        index="06"
        eyebrow="The Build Pipeline"
        title="Five compiled stages from raw idea to live release."
        subtitle="Inspect each stage of our build workflow. Every step outputs a tangible artifact before the next begins."
        showTopConnector
      >
        <div className="module-surface rounded-2xl p-6 md:p-8">
          <div
            role="tablist"
            aria-label="SynergyX 5-stage process"
            className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-8"
          >
            {SITE_CONFIG.processStages.map((stage, idx) => {
              const selected = idx === activeStageIdx;
              const compiled = idx <= activeStageIdx;
              return (
                <button
                  key={stage.stage}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-electric-bright cursor-pointer ${
                    selected
                      ? 'border-electric-bright bg-electric/15 text-offwhite'
                      : compiled
                        ? 'border-electric-bright/30 bg-midnight/80 text-offwhite hover:border-electric-bright/60'
                        : 'border-white/10 bg-midnight/60 text-slate-copy hover:border-white/25 hover:text-offwhite'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                    <span className={selected ? 'text-electric-bright' : 'text-slate-muted'}>
                      STAGE {stage.stage}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${
                        compiled ? 'bg-electric-bright' : 'bg-white/20'
                      }`}
                    />
                  </div>
                  <p className="font-display font-bold text-base">{stage.title}</p>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="rounded-xl border border-white/10 bg-midnight/80 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 font-mono text-xs text-electric-bright">
                <Terminal className="h-4 w-4" />
                <span>{SITE_CONFIG.processStages[activeStageIdx].verb}</span>
              </div>
              <StatusPill label={`Stage ${SITE_CONFIG.processStages[activeStageIdx].stage} / 05`} />
            </div>
            <h3 className="type-h3 font-bold text-offwhite mb-2">
              {SITE_CONFIG.processStages[activeStageIdx].title}
            </h3>
            <p className="text-sm md:text-base text-slate-copy leading-relaxed mb-5">
              {SITE_CONFIG.processStages[activeStageIdx].summary}
            </p>
            <div className="flex flex-wrap gap-2">
              {SITE_CONFIG.processStages[activeStageIdx].deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/10 bg-navy-surface px-3 py-1.5 text-xs text-offwhite"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <ButtonLink to="/process" variant="ghost" size="sm">
              Explore full process &amp; internship track →
            </ButtonLink>
          </div>
        </div>
      </SectionWrapper>

      {/* 8. TECHNOLOGY ECOSYSTEM */}
      <SectionWrapper
        id="ecosystem"
        index="07"
        eyebrow="Technology Ecosystem"
        title="Tools our crew actively ships with."
        subtitle="Organized by architectural layer—only frameworks and services we actively maintain in production or studio labs."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {SITE_CONFIG.ecosystem.map((group) => (
            <ModuleCard key={group.layer}>
              <h3 className="font-mono text-xs uppercase tracking-wider text-electric-bright mb-4">
                {group.layer}
              </h3>
              <ul className="space-y-2 text-sm text-offwhite">
                {group.tools.map((tool) => (
                  <li key={tool} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-violet-accent"
                    />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>

      {/* 9. COMMUNITY & INNOVATION */}
      <SectionWrapper
        id="community"
        index="08"
        eyebrow="Community & Studio Lab"
        title="Learning in the open and shipping practical utilities."
        subtitle="Explore our developer tools, technical notes, workshops, and student contributor tracks."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ModuleCard code="LAB-01" status="LIVE" statusTone="live" interactive>
            <h3 className="type-h3 font-bold text-offwhite mb-2">Developer Utilities</h3>
            <p className="text-sm text-slate-copy mb-5">
              Client-side QR generator, password strength analyzer, JSON formatter/validator, and
              HTML SEO tag checker.
            </p>
            <Link
              to="/tools"
              className="text-sm font-semibold text-electric-bright hover:underline"
            >
              Open /tools →
            </Link>
          </ModuleCard>

          <ModuleCard code="LAB-02" status="ACTIVE">
            <h3 className="type-h3 font-bold text-offwhite mb-2">Workshops &amp; Events</h3>
            <p className="text-sm text-slate-copy mb-5">
              Campus technical sessions, 30 Days of AI notes, and hands-on engineering sprints at JJ
              College.
            </p>
            <Link
              to="/community"
              className="text-sm font-semibold text-electric-bright hover:underline"
            >
              Visit /community →
            </Link>
          </ModuleCard>

          <ModuleCard code="LAB-03" status="OPEN">
            <h3 className="type-h3 font-bold text-offwhite mb-2">Student Internships</h3>
            <p className="text-sm text-slate-copy mb-5">
              {SITE_CONFIG.internshipOverview.duration}. {SITE_CONFIG.internshipOverview.mode}.
            </p>
            <Link
              to="/careers"
              className="text-sm font-semibold text-electric-bright hover:underline"
            >
              View open tracks →
            </Link>
          </ModuleCard>
        </div>
      </SectionWrapper>

      {/* 10. STRAIGHT ANSWERS (FAQ PREVIEW) */}
      <SectionWrapper
        id="answers"
        index="09"
        eyebrow="Straight Answers"
        title="Direct answers before you start."
        subtitle="Verified facts on scope, estimation, technology, browser tool privacy, and studio origin."
        showTopConnector
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SITE_CONFIG.faqs.slice(0, 4).map((faq, idx) => (
            <Reveal key={faq.slug} delayMs={idx * 60}>
              <ModuleCard code={`FAQ-0${idx + 1}`} interactive className="h-full">
                <h3 className="type-h3 font-bold text-offwhite mb-2.5">{faq.question}</h3>
                <p className="text-sm text-slate-copy leading-relaxed">{faq.answer}</p>
              </ModuleCard>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <ButtonLink to="/faq" variant="secondary" size="md">
            See All FAQs
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </SectionWrapper>

      {/* 11. FINAL CTA */}
      <SectionWrapper showTopConnector className="pb-24">
        <div className="sx-chamfer-frame">
          <div className="sx-chamfer-frame-inner relative overflow-hidden p-8 md:p-14 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-build-grid opacity-40"
            />
            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-telemetry mb-3">
                10 // READY TO COMPILE
              </p>
              <h2 className="type-h1 font-bold text-offwhite mb-4">
                HAVE AN IDEA? LET&apos;S ENGINEER IT.
              </h2>
              <p className="text-base text-slate-copy mb-8">
                Share your scope through our Guided Wizard, submit a direct brief, or calculate an
                indicative build range first.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4">
                <ButtonLink to="/contact?mode=wizard" variant="primary" size="lg">
                  Guided Scope Wizard
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink to="/estimator" variant="secondary" size="lg">
                  <Calculator className="h-4 w-4" />
                  Project Cost Estimator
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
