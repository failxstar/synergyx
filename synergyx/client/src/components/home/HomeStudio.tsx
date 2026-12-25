import React from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ClipboardList,
  Ear,
  Hammer,
  LifeBuoy,
  Mail,
  Phone,
  Rocket,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { InstagramIcon } from '@/components/system/InstagramIcon';
import { Reveal } from '@/components/system/Reveal';
import { cn } from '@/utils/cn';

const heading = 'type-h2 text-balance font-bold text-[var(--color-fg)]';
const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

/* ---------------- About ---------------- */

const APPROACH = [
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
    body: 'The team that plans your project is the team that designs and builds it.',
  },
];

export const About: React.FC = () => (
  <section
    id="studio"
    aria-labelledby="studio-title"
    className="bg-[var(--color-surface)] py-14 md:py-24"
  >
    <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
      <Reveal variant="rise" className="lg:col-span-7">
        <h2
          id="studio-title"
          className="max-w-[22ch] text-balance font-display text-3xl font-bold leading-tight tracking-tight text-[var(--color-fg)] md:text-5xl"
        >
          A small studio that designs and builds what it promises.
        </h2>
        <p className="type-body-lg mt-6 max-w-[54ch] text-[var(--color-fg-muted)]">
          INSYRAA makes websites, software and search improvements for shops, restaurants, studios,
          event and travel businesses and growing teams across {SITE_CONFIG.serviceArea.name}.
        </p>
        <ButtonLink to="/about" variant="secondary" className="mt-6">
          About INSYRAA
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </ButtonLink>
      </Reveal>
      <div aria-hidden="true" className="sx-emblem hidden lg:col-span-5 lg:block">
        <i />
      </div>
      <dl className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:col-span-12">
        {APPROACH.map((item) => (
          <div key={item.title} className="border-t-2 border-[var(--color-sage)] pt-4">
            <dt className="font-display text-xl font-semibold text-[var(--color-fg)]">
              {item.title}
            </dt>
            <dd className="mt-2 max-w-[44ch] text-[var(--color-fg-muted)]">{item.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

/* ---------------- Process ---------------- */

const STEPS = [
  {
    title: 'Discover',
    body: 'You tell us how your business works, who your customers are and what gets stuck.',
    you: 'A short written brief to correct.',
  },
  {
    title: 'Strategise',
    body: 'We agree what the first release must do, what can wait and how long each part takes.',
    you: 'A scope you can approve.',
  },
  {
    title: 'Design & Build',
    body: 'You see the screens on phone and desktop, then we build them and connect the forms.',
    you: 'A preview link to try.',
  },
  {
    title: 'Deliver',
    body: 'We test, refine, put it on your domain and hand it over.',
    you: 'A live product and a handover.',
  },
  {
    title: 'Support',
    body: 'Maintenance and changes after launch, on terms we agree with you first.',
    you: 'Ongoing help, as agreed.',
  },
];

const STEP_ICONS = [Ear, ClipboardList, Hammer, Rocket, LifeBuoy];

/** Project stages as cards that pin and pile up while the page scrolls. */
export const Process: React.FC = () => (
  <section id="journey" aria-labelledby="journey-title" className="sx-sage py-14 md:py-24">
    <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <h2 id="journey-title" className={heading}>
            How a project goes, from first call to launch.
          </h2>
          <p className="type-body-lg mt-4 max-w-[42ch] text-[var(--color-fg-muted)]">
            No technical knowledge needed. You always know what happens next.
          </p>
          <ButtonLink to="/process" variant="ghost" className="mt-5 -ml-3">
            Read about our process
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
      <ol className="space-y-6 md:space-y-10 lg:col-span-7">
        {STEPS.map((step, index) => {
          const Icon = STEP_ICONS[index]!;
          return (
            <li
              key={step.title}
              className="sx-step"
              style={{ '--step': index } as React.CSSProperties}
            >
              <div
                className={cn(
                  'sx-step-card rounded-2xl border border-[var(--color-border-strong)] p-6 md:min-h-56 md:p-8',
                  index === STEPS.length - 1 ? 'sx-ink' : 'bg-[var(--color-surface)]'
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
                  You get: {step.you}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);

/* ---------------- Closing call ---------------- */

export const ClosingCall: React.FC = () => {
  const { phone, phoneHref, email, instagram } = SITE_CONFIG.contact;
  return (
    <section
      id="start"
      aria-labelledby="start-title"
      className="relative overflow-hidden border-t border-[var(--color-divider)] bg-[var(--color-surface-elevated)] py-16 md:py-28"
    >
      <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end`}>
        <Reveal variant="rise" className="lg:col-span-7">
          <h2
            id="start-title"
            className="max-w-[14ch] text-balance font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--color-fg)] md:text-6xl"
          >
            Have an idea worth building?
          </h2>
          <p className="type-body-lg mb-8 mt-5 max-w-[48ch] text-[var(--color-fg-muted)]">
            Let's discuss your requirements and explore how INSYRAA can help bring your next digital
            project to life.
          </p>
          <ButtonLink to="/contact" variant="primary" size="lg" className="sx-accent-glow">
            Start a Project
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ButtonLink>
        </Reveal>
        <ul className="space-y-2 lg:col-span-4 lg:col-start-9">
          {[
            { href: phoneHref, label: phone, Icon: Phone, external: false },
            { href: `mailto:${email}`, label: email, Icon: Mail, external: false },
            { href: instagram.url, label: instagram.handle, Icon: InstagramIcon, external: true },
          ].map(({ href, label, Icon, external }) => (
            <li key={href}>
              <a
                href={href}
                className="sx-channel font-semibold text-[var(--color-fg)] [overflow-wrap:anywhere]"
                {...(external && {
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  'aria-label': `Follow us on Instagram, ${label} (opens in a new tab)`,
                })}
              >
                <span className="sx-channel-icon">
                  <Icon aria-hidden="true" />
                </span>
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link
              to="/faq"
              className="inline-flex min-h-11 items-center text-sm text-[var(--color-fg-muted)] underline underline-offset-4"
            >
              Read common questions first
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
};
