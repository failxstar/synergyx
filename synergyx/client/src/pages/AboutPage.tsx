import { TeamSection } from '@/components/team/TeamSection';
import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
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
        title="A small studio that designs, builds and launches."
        asH1
        subtitle={`${SITE_CONFIG.brand.displayName} is a team of ${SITE_CONFIG.team.length}, founded in ${SITE_CONFIG.origin.founded}. We make websites, apps and design work for businesses across ${SITE_CONFIG.serviceArea.name}.`}
      >
        <div className="mb-20 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <Reveal variant="rise" className="lg:col-span-7">
            <h2 className="type-h2 font-bold text-[var(--color-fg)]">Why INSYRAA Exists</h2>
            <p className="type-body-lg mt-4 text-[var(--color-fg-muted)]">
              Too many business websites get designed by one person, built by another and then left
              alone. We keep the listening, the design, the code and the launch with one team, so
              what you asked for is what goes live.
            </p>
            <p className="mt-4 text-[var(--color-fg-muted)]">{SITE_CONFIG.studioIntro.whoWeHelp}</p>
          </Reveal>
          <Reveal variant="rise" delayMs={90} className="lg:col-span-5">
            <h2 className="type-h3 font-bold text-[var(--color-fg)]">How we work with you</h2>
            <ul className="mt-4 space-y-4">
              {[
                'We ask about your business before we suggest technology.',
                'You review the design before we build it.',
                'We test forms and connections again after release.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[var(--color-fg)]">
                  <Check
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <TeamSection />

        <div className="mb-14">
          <h2 className="type-h2 mb-6 font-bold text-[var(--color-fg)]">Core Areas of Focus</h2>
          <ul className="border-t border-[var(--color-border-strong)]">
            {[
              [
                'Websites and apps',
                'For customers to find you, order, book and ask.',
                '/services/web-mobile-development',
              ],
              [
                'Design and brand',
                'A look that is recognisably yours on screen and in print.',
                '/services/product-ui-ux-design',
              ],
              [
                'Automation and care',
                'Assistants, hosting, search basics and security.',
                '/services',
              ],
            ].map(([title, text, to]) => (
              <li key={title} className="border-b border-[var(--color-divider)]">
                <Link to={to!} className="sx-need group">
                  <span>
                    <span className="block font-display text-2xl font-semibold text-[var(--color-fg)]">
                      {title}
                    </span>
                    <span className="mt-1 block text-[var(--color-fg-muted)]">{text}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="sx-finder-arrow h-5 w-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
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

        <p className="mb-6 max-w-[60ch] text-[var(--color-fg-muted)]">
          Prefer to talk first? Call{' '}
          <a className="font-semibold underline" href={SITE_CONFIG.contact.phoneHref}>
            {SITE_CONFIG.contact.phone}
          </a>{' '}
          or email{' '}
          <a className="font-semibold underline" href={`mailto:${SITE_CONFIG.contact.email}`}>
            {SITE_CONFIG.contact.email}
          </a>
          .
        </p>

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
