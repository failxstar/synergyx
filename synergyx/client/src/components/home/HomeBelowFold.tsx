import React, { useCallback, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ClipboardList,
  Ear,
  Hammer,
  Mail,
  PenTool,
  Phone,
  Plus,
  Rocket,
} from 'lucide-react';
import { SERVICE_OFFERS } from '@/config/offers';
import { PORTFOLIO } from '@/config/portfolio';
import { SITE_CONFIG } from '@/config/site';
import { SectorFinder } from '@/components/portfolio/SectorFinder';
import { Button, ButtonLink } from '@/components/system/Button';
import { Modal } from '@/components/system/Modal';
import { Reveal } from '@/components/system/Reveal';
import { useShowAll } from '@/utils/useShowAll';
import { cn } from '@/utils/cn';

const HOW_WE_WORK = [
  {
    title: 'We listen',
    body: 'You tell us how your business works today, who your customers are and what gets stuck.',
    you: 'You get a short written brief to correct.',
  },
  {
    title: 'We plan',
    body: 'We agree what the first release must do, what can wait and how long each part takes.',
    you: 'You get a scope you can compare and approve.',
  },
  {
    title: 'We design',
    body: 'You see the screens on phone and desktop and change them while changes are still cheap.',
    you: 'You get a clickable design.',
  },
  {
    title: 'We build',
    body: 'We write the site or app, connect the forms and test them.',
    you: 'You get a preview link to try.',
  },
  {
    title: 'We launch',
    body: 'We put it on your domain, check it in production and improve it with your feedback.',
    you: 'You get a live product and a handover.',
  },
];

const REASONS = [
  {
    title: 'You see it before we build it',
    body: 'Designs are reviewed with you first, so there are no surprises at the end.',
  },
  {
    title: 'We check it where your customers use it',
    body: 'Phones come first, and forms are tested again after release.',
  },
  {
    title: 'You talk to the people doing the work',
    link: { label: 'Our Team', to: '/about#team' },
  },
];

/** The four things visitors ask for most, straight under the hero. */
const CAPABILITIES = [
  {
    title: 'Web & Application Development',
    body: 'Websites, web apps and mobile apps that work on phones first.',
    to: '/services/web-mobile-development',
  },
  {
    title: 'Custom Software Solutions',
    body: 'Portals, dashboards and automation shaped around how your team works.',
    to: '/services',
  },
  {
    title: 'SEO & Website Optimization',
    body: 'Technical fixes and on-page work that help search engines read your site.',
    to: '/services/seo-growth',
  },
  {
    title: 'Digital Experiences',
    body: 'Interface and product design your customers can use without help.',
    to: '/services/product-ui-ux-design',
  },
];

const heading = 'type-h2 text-balance font-bold text-[var(--color-fg)]';
const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

const STEP_ICONS = [Ear, ClipboardList, PenTool, Hammer, Rocket];

/** Project stages as cards that pin and pile up while the page scrolls. */
const Process: React.FC = () => (
  <ol className="space-y-6 md:space-y-10">
    {HOW_WE_WORK.map((step, index) => {
      const Icon = STEP_ICONS[index % STEP_ICONS.length];
      return (
        <li key={step.title} className="sx-step" style={{ '--step': index } as React.CSSProperties}>
          <div
            className={cn(
              'sx-step-card rounded-2xl border border-[var(--color-border-strong)] p-6 md:min-h-56 md:p-8',
              index === HOW_WE_WORK.length - 1 ? 'sx-ink' : 'bg-[var(--color-surface)]'
            )}
          >
            <div className="flex items-center gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="type-h3 font-semibold text-[var(--color-fg)]">{step.title}</h3>
            </div>
            <p className="mt-4 max-w-[52ch] text-[var(--color-fg-muted)]">{step.body}</p>
            <p className="mt-4 border-t border-[var(--color-divider)] pt-4 text-sm font-semibold text-[var(--color-accent-text)]">
              {step.you}
            </p>
          </div>
        </li>
      );
    })}
  </ol>
);

export const HomeBelowFold: React.FC = () => {
  const [openSlug, setOpenSlug] = useState<keyof typeof SERVICE_OFFERS | null>(null);
  const phoneServices = useShowAll();
  const closeService = useCallback(() => setOpenSlug(null), []);
  const openOffer = openSlug ? SERVICE_OFFERS[openSlug] : null;
  const [openFaqSlug, setOpenFaqSlug] = useState<string>(SITE_CONFIG.faqs[0]?.slug ?? '');

  return (
    <>
      <section
        id="capabilities"
        aria-labelledby="capabilities-title"
        className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] py-14 md:py-20"
      >
        <div className={`${container} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <h2 id="capabilities-title" className={`${heading} max-w-[14ch]`}>
              What we can build for you
            </h2>
            <a
              href="#work"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              See websites we have designed
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          <ul className="divide-y divide-[var(--color-divider)] lg:col-span-8">
            {CAPABILITIES.map((item) => (
              <li key={item.title}>
                <Link to={item.to} className="sx-capability group">
                  <span className="min-w-0">
                    <span className="type-h3 block font-semibold text-[var(--color-fg)] group-hover:text-[var(--color-accent-text)]">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[var(--color-fg-muted)]">{item.body}</span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[var(--color-accent-text)] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="work" className="sx-ink py-14 md:py-24">
        <div className={container}>
          <Reveal variant="rise">
            <h2 className={`${heading} max-w-[20ch]`}>Built something like your business?</h2>
            <p className="type-body-lg mb-12 mt-4 max-w-[54ch] text-[var(--color-fg-muted)]">
              Pick your trade. Each of these {PORTFOLIO.length} websites has its own look, because
              each business does.
            </p>
          </Reveal>
          <SectorFinder />
          <div className="mt-12">
            <ButtonLink to="/work" variant="secondary" size="lg">
              View all case studies
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="services" className="py-14 md:py-24">
        <div className={container}>
          <Reveal variant="rise">
            <h2 className={`${heading} mb-10 max-w-[20ch]`}>What do you need help with?</h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {SITE_CONFIG.services.map((service, index) => {
              const offer = SERVICE_OFFERS[service.slug];
              return (
                <li key={service.slug} className={phoneServices.itemClass(index)}>
                  <Link
                    to={`/services/${service.slug}`}
                    aria-haspopup="dialog"
                    onClick={(event) => {
                      // Modified clicks still open the service page in a new tab or window.
                      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                      event.preventDefault();
                      setOpenSlug(service.slug);
                    }}
                    className="module-surface module-surface-interactive group flex h-full flex-col rounded-2xl p-6 md:p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="text-sm font-bold text-[var(--color-accent-text)]"
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-[var(--color-fg)] md:text-2xl">
                      {offer.need}
                    </h3>
                    <p className="mt-3 text-[var(--color-fg-muted)]">{offer.build}</p>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-6 text-sm font-semibold text-[var(--color-accent-text)]">
                      {service.shortTitle}
                      <Plus aria-hidden="true" className="h-5 w-5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button
            variant="secondary"
            className="mt-4 w-full md:hidden"
            aria-expanded={phoneServices.showAll}
            onClick={phoneServices.toggle}
          >
            {phoneServices.showAll
              ? 'Show fewer'
              : `Show all ${SITE_CONFIG.services.length} services`}
          </Button>
        </div>
        <Modal
          open={openOffer !== null}
          onClose={closeService}
          title={openOffer?.need ?? ''}
          translucent
        >
          {openOffer && (
            <div className="space-y-5 text-[var(--color-fg-muted)]">
              <p>{openOffer.problem}</p>
              <div>
                <h4 className="font-semibold text-[var(--color-fg)]">What we build</h4>
                <p className="mt-1">{openOffer.build}</p>
              </div>
              <div>
                <h4 className="font-semibold text-[var(--color-fg)]">What you receive</h4>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {openOffer.receive.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-[var(--color-fg)]">A good fit for</h4>
                <p className="mt-1">{openOffer.fits}</p>
              </div>
              <ButtonLink to="/contact" size="lg">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          )}
        </Modal>
      </section>

      <section id="studio" className="sx-sage py-14 md:py-24">
        <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 className={heading}>How a project goes, from first call to launch.</h2>
              <p className="type-body-lg mt-4 max-w-[42ch] text-[var(--color-fg-muted)]">
                No technical knowledge needed. You always know what happens next.
              </p>
              <ButtonLink to="/process" variant="ghost" className="mt-5 -ml-3">
                Read about our process
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Process />
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--color-divider)] bg-[var(--color-surface)] py-14 md:py-24">
        <div className={container}>
          <Reveal variant="rise">
            <h2 className={`${heading} mb-12 max-w-[22ch]`}>Why work with us</h2>
          </Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            {REASONS.map((reason, index) => (
              <Reveal key={reason.title} variant="rise" delayMs={index * 90}>
                <h3 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
                  {reason.title}
                </h3>
                {reason.body && (
                  <p className="mt-2 max-w-[56ch] text-[var(--color-fg-muted)]">{reason.body}</p>
                )}
                {reason.link && (
                  <ButtonLink to={reason.link.to} variant="ghost" className="mt-2 -ml-3">
                    {reason.link.label}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </ButtonLink>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="answers" className="py-14 md:py-24">
        <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <h2 className={heading}>Before you ask</h2>
            <Link
              to="/faq"
              className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--color-accent-text)] hover:underline"
            >
              All questions
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-8">
            {SITE_CONFIG.faqs.slice(0, 4).map((faq) => {
              const open = openFaqSlug === faq.slug;
              return (
                <div key={faq.slug} className="border-b border-[var(--color-border-strong)]">
                  <h3>
                    <button
                      type="button"
                      id={`home-faq-${faq.slug}`}
                      aria-expanded={open}
                      aria-controls={`home-faq-panel-${faq.slug}`}
                      onClick={() => setOpenFaqSlug(open ? '' : faq.slug)}
                      className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-3 text-left font-display text-lg font-semibold text-[var(--color-fg)]"
                    >
                      {faq.question}
                      <Plus
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                      />
                    </button>
                  </h3>
                  <div
                    id={`home-faq-panel-${faq.slug}`}
                    role="region"
                    aria-labelledby={`home-faq-${faq.slug}`}
                    className="sx-collapse"
                    data-open={open}
                    inert={!open}
                  >
                    <div>
                      <p className="max-w-[65ch] pb-5 text-[var(--color-fg-muted)]">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sx-ink border-b border-[var(--color-divider)]">
        <div className={`${container} py-14 md:py-24`}>
          <Reveal variant="rise">
            <h2 className="type-h1 max-w-[18ch] text-balance font-bold text-[var(--color-fg)]">
              Tell us about your business.
            </h2>
            <p className="type-body-lg mb-9 mt-5 max-w-[50ch] text-[var(--color-fg-muted)]">
              A few lines is enough. We will ask the rest.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink to="/contact" variant="primary" size="lg" className="sx-accent-glow">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <a href={SITE_CONFIG.contact.phoneHref} className="sx-contact-link">
                <Phone aria-hidden="true" className="h-4 w-4" />
                {SITE_CONFIG.contact.phone}
              </a>
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="sx-contact-link">
                <Mail aria-hidden="true" className="h-4 w-4" />
                {SITE_CONFIG.contact.email}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};
