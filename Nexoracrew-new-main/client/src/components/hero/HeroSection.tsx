import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { StatusPill } from '@/components/system/StatusPill';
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return;
    if (!canUseWebGL()) return;

    const timer = window.setTimeout(() => {
      setEnableCanvas(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, []);

  const lines = ['WE ENGINEER', "WHAT'S NEXT."];

  return (
    <section className="relative min-h-[82vh] flex items-center border-b border-white/10 overflow-hidden bg-midnight">
      {/* Static immediate-paint fallback architecture diagram */}
      <HeroBuildFallback />

      {/* Progressive lazy-loaded 3D build node field on capable desktop viewports */}
      {enableCanvas && (
        <WebGLErrorBoundary>
          <Suspense fallback={null}>
            <LazyHeroBuildCanvas />
          </Suspense>
        </WebGLErrorBoundary>
      )}

      <span className="sr-only">
        Interactive architectural node diagram assembling into the NexoraCrew mark.
      </span>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-electric-bright">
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
                className="block hero-reveal"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                {index === 1 ? (
                  <span className="bg-gradient-to-r from-electric-bright via-offwhite to-violet-accent bg-clip-text text-transparent">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </span>
            ))}
          </h1>

          <p
            className="type-body-lg mt-6 max-w-2xl text-slate-copy hero-reveal"
            style={{ animationDelay: '180ms' }}
          >
            {SITE_CONFIG.brand.positioning}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4">
            <ButtonLink to="/contact" variant="primary" size="lg">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink to="/work" variant="secondary" size="lg">
              Explore Our Work
            </ButtonLink>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs font-mono text-slate-muted">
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
