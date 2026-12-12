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
    if (window.innerWidth < 768) return;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return;
    if (!canUseWebGL()) return;

    // Defer Three.js chunk hydration until idle so LCP paints uncontended
    const mountCanvas = () => setEnableCanvas(true);
    let idleId: number | undefined;
    let timerId: number | undefined;

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(mountCanvas, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(mountCanvas, 350);
    }

    return () => {
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  const lines = ['WE ENGINEER', "WHAT'S NEXT."];

  return (
    <section
      className="relative min-h-[92vh] flex items-center border-b border-white/10 overflow-hidden bg-midnight"
      style={{
        marginTop: 'calc(-1 * var(--sx-nav-h, 76px))',
        paddingTop: 'calc(var(--sx-nav-h, 76px) + 2rem)',
      }}
    >
      {/* Static immediate-paint fallback architecture diagram */}
      <HeroBuildFallback />

      {/* Subtle ambient halo lifting the 3D node architecture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[85%] w-[64%]"
        style={{
          background:
            'radial-gradient(ellipse 52% 48% at 64% 40%, rgba(34, 211, 238, 0.14) 0%, rgba(37, 99, 235, 0.09) 42%, transparent 74%)',
        }}
      />

      {/* Progressive idle-loaded 3D build node field on capable desktop viewports */}
      {enableCanvas && (
        <WebGLErrorBoundary>
          <Suspense fallback={null}>
            <LazyHeroBuildCanvas />
          </Suspense>
        </WebGLErrorBoundary>
      )}

      {/* Left readability scrim so display headline contrasts crisply over 3D nodes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-midnight/95 via-midnight/65 to-transparent"
      />

      <span className="sr-only">
        Interactive architectural node diagram assembling into the SynergyX mark.
      </span>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-telemetry">
              00 // THE BUILD — DIGITAL INNOVATION STUDIO
            </span>
            {SITE_CONFIG.brand.statusLine && (
              <StatusPill label={SITE_CONFIG.brand.statusLine} tone="live" />
            )}
          </div>

          <h1 className="type-hero font-bold text-offwhite">
            {lines.map((line, index) => (
              <span
                key={line}
                className={`block hero-reveal ${index === 1 ? 'sx-stair-indent mt-1' : ''}`}
                style={{ animationDelay: `${index * 90}ms` }}
              >
                {index === 1 ? (
                  <span className="bg-gradient-to-r from-cyan-telemetry via-offwhite to-electric-bright bg-clip-text text-transparent">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </span>
            ))}
          </h1>

          <div className="sx-stair-indent">
            <p
              className="type-body-lg mt-6 max-w-2xl text-slate-copy hero-reveal"
              style={{ animationDelay: '180ms' }}
            >
              {SITE_CONFIG.brand.positioning}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <ButtonLink to="/contact" variant="primary" size="lg">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/work" variant="secondary" size="lg">
                Explore Our Work
              </ButtonLink>
              <Link
                to="/contact?mode=wizard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-telemetry hover:underline px-2 py-2"
              >
                <Sparkles className="h-4 w-4" />
                Guided Scope Wizard
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs font-mono text-slate-muted">
            <div>
              <span className="block text-offwhite font-semibold">
                {SITE_CONFIG.origin.registrationNote}
              </span>
              <span>Founded {SITE_CONFIG.origin.founded}</span>
            </div>
            <div>
              <span className="block text-offwhite font-semibold">8 Core Modules</span>
              <span>Web, AI, Design, Cloud &amp; Security</span>
            </div>
            <div>
              <span className="block text-offwhite font-semibold">JJ College Incubation</span>
              <span>Trichy, Tamil Nadu</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
