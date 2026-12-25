import React, { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Plus } from 'lucide-react';
import { SERVICE_OFFERS } from '@/config/offers';
import { SITE_CONFIG } from '@/config/site';
import { Button, ButtonLink } from '@/components/system/Button';
import { Modal } from '@/components/system/Modal';
import { Reveal } from '@/components/system/Reveal';
import { useShowAll } from '@/utils/useShowAll';
import { Capabilities, FeaturedWork } from './HomeShowcase';
import { About, ClosingCall, Process } from './HomeStudio';

const heading = 'type-h2 text-balance font-bold text-[var(--color-fg)]';
const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

export const HomeBelowFold: React.FC = () => {
  const [openSlug, setOpenSlug] = useState<keyof typeof SERVICE_OFFERS | null>(null);
  const phoneServices = useShowAll();
  const closeService = useCallback(() => setOpenSlug(null), []);
  const openOffer = openSlug ? SERVICE_OFFERS[openSlug] : null;
  const [openFaqSlug, setOpenFaqSlug] = useState<string>(SITE_CONFIG.faqs[0]?.slug ?? '');

  return (
    <>
      <Capabilities />
      <FeaturedWork />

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

      <About />
      <Process />

      <section
        id="answers"
        className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] py-14 md:py-24"
      >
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

      <ClosingCall />
    </>
  );
};
