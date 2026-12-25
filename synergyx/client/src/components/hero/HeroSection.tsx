import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/system/Button';
import { HeroWork } from './HeroWork';

export const HeroSection: React.FC = () => (
  <div id="hero-story-stage" className="relative overflow-x-clip bg-[var(--color-bg)]">
    <section className="relative">
      <div className="mx-auto grid max-w-7xl grid-cols-1 sx-hero-grid items-center gap-8 px-4 pb-14 pt-8 sm:px-6 md:pb-20 md:pt-12 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="type-hero type-hero-quote text-balance font-bold">
            <span className="hero-line-mask stagger-2 block text-[var(--color-fg)]">
              We turn ambitious ideas into
            </span>{' '}
            <span className="hero-line-mask stagger-3 block text-[var(--color-accent-text)]">
              exceptional digital experiences.
            </span>
          </h1>

          <p className="type-body-lg sx-hero-lead hero-reveal stagger-4 mt-6 max-w-[46ch] text-[var(--color-fg-muted)]">
            From websites and digital platforms to custom software solutions, we build technology
            that helps businesses move forward.
          </p>

          <div className="sx-hero-actions hero-reveal stagger-5 mt-8 grid grid-cols-2 gap-3 max-[339px]:gap-2 sm:flex sm:flex-wrap">
            <ButtonLink
              to="/contact"
              variant="primary"
              size="lg"
              className="sx-accent-glow max-sm:px-2"
            >
              Start a Project
              <ArrowRight className="h-4 w-4 max-[379px]:hidden" />
            </ButtonLink>
            <ButtonLink to="/work" variant="secondary" size="lg" className="max-sm:px-2">
              See Our Work
            </ButtonLink>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <HeroWork />
        </div>
      </div>
    </section>
  </div>
);
