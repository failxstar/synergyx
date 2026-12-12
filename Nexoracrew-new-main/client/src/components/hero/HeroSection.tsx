import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { StatusPill } from '@/components/system/StatusPill';
import { prefersDataSaver, prefersReducedMotion } from '@/utils/motionPreferences';
import { HeroBuildFallback } from './HeroBuildFallback';

const LazyHeroBuildCanvas = lazy(() => import('./HeroBuildCanvas'));

class WebGLErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export const HeroSection: React.FC = () => {
  const [enableCanvas, setEnableCanvas] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || prefersDataSaver()) return;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return;
    if (!canUseWebGL()) return;

    const mq = window.matchMedia('(min-width: 768px)');
    let idleId: number | undefined;
    let timerId: number | undefined;

    const syncCanvas = () => {
      if (!mq.matches) {
        setEnableCanvas(false);
        return;
      }
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setEnableCanvas(true), { timeout: 1400 });
      } else {
        timerId = window.setTimeout(() => setEnableCanvas(true), 350);
      }
    };

    syncCanvas();
    mq.addEventListener('change', syncCanvas);

    return () => {
      mq.removeEventListener('change', syncCanvas);
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  return (
    <section
      className="relative min-h-[90vh] flex items-center border-b border-[var(--color-border)] overflow-hidden bg-[var(--color-bg)]"
      style={{
        marginTop: 'calc(-1 * var(--sx-nav-h, 76px))',
        paddingTop: 'calc(var(--sx-nav-h, 76px) + 2rem)',
      }}
    >
      <HeroBuildFallback />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[85%] w-[64%]"
        style={{ background: 'var(--color-hero-wash)' }}
      />

      {enableCanvas && (
        <WebGLErrorBoundary>
          <Suspense fallback={null}>
            <LazyHeroBuildCanvas />
          </Suspense>
        </WebGLErrorBoundary>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3/4"
        style={{
          background:
            'linear-gradient(90deg, var(--color-scrim-from) 0%, var(--color-scrim-via) 55%, transparent 100%)',
        }}
      />

      <span className="sr-only">
        Interactive architectural node diagram assembling into the INSYRAA mark.
      </span>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <div className="hero-reveal stagger-1 mb-6 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-[var(--color-fg-muted)]">
              {SITE_CONFIG.origin.companyType}
            </span>
            {SITE_CONFIG.brand.statusLine && (
              <StatusPill label={SITE_CONFIG.brand.statusLine} tone="live" />
            )}
          </div>

          <h1 className="type-hero font-extrabold">
            <span className="block hero-reveal stagger-2 text-[var(--color-fg)]">WE ENGINEER</span>
            <span className="block hero-reveal stagger-3 sx-stair-indent mt-1 text-[var(--color-accent-text)]">
              WHAT&apos;S NEXT.
            </span>
          </h1>

          <div className="sx-stair-indent">
            <p className="type-body-lg mt-6 text-[var(--color-fg-muted)] hero-reveal stagger-4">
              {SITE_CONFIG.brand.positioning}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 hero-reveal stagger-5">
              <ButtonLink to="/contact" variant="primary" size="lg">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/work" variant="secondary" size="lg">
                Explore Our Work
              </ButtonLink>
              <Link
                to="/contact?mode=wizard"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline px-2 py-2"
              >
                <Sparkles className="h-4 w-4" />
                Guided Scope Wizard
              </Link>
            </div>
          </div>

          <dl className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[var(--color-divider)] pt-6 text-xs">
            <div>
              <dt className="font-semibold text-[var(--color-fg)]">
                {SITE_CONFIG.origin.companyType}
              </dt>
              <dd className="text-[var(--color-fg-subtle)] mt-0.5">
                Founded {SITE_CONFIG.origin.founded}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-fg)]">8 Focused Capabilities</dt>
              <dd className="text-[var(--color-fg-subtle)] mt-0.5">
                Web, AI, Design, Cloud &amp; Security
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-fg)]">10 Architecture Layers</dt>
              <dd className="text-[var(--color-fg-subtle)] mt-0.5">
                Frontend, APIs, Data, DevOps &amp; QA
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
