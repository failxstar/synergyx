import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, ChevronDown, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { Reveal } from '@/components/system/Reveal';
import { StatusPill } from '@/components/system/StatusPill';
import { prefersDataSaver, prefersReducedMotion } from '@/utils/motionPreferences';
import { HeroBuildFallback } from './HeroBuildFallback';

const LazyHeroBuildCanvas = lazy(() => import('./HeroBuildCanvas'));

const HERO_MARQUEE_STACK = [
  'React 19',
  'TypeScript 6',
  'Node.js & Express 5',
  'MongoDB & PostgreSQL',
  'Google Gemini AI',
  'Zod Validation',
  'Three.js / R3F',
  'Cloudflare Security',
  'Playwright & Vitest',
  'Tailwind CSS 4',
];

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

const STORY_STAGES = [
  { code: '01', label: 'The Idea', detail: 'Central engineering core initializes' },
  { code: '02', label: 'Design', detail: 'Wireframes, schemas & connections map out' },
  { code: '03', label: 'Engineering', detail: 'Modules & subsystems assemble' },
  { code: '04', label: 'Deployment', detail: 'Complete system locks into production' },
  { code: '05', label: 'Transition', detail: 'Core expands into 10-domain matrix' },
] as const;

export const HeroSection: React.FC = () => {
  const [enableCanvas, setEnableCanvas] = useState(false);
  const [stageInView, setStageInView] = useState(true);
  const [activeStoryStage, setActiveStoryStage] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const fgParallaxRef = useRef<HTMLDivElement>(null);
  const mobileConstellationRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const lastStoryBucketRef = useRef(0);

  // Scoped pause: stop WebGL frameloop once user scrolls below the opening story chapters
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const anyVisible = entries.some((entry) => entry.isIntersecting);
        setStageInView(anyVisible);
      },
      { threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Lazy cached rAF scroll driver updating scrollProgressRef cleanly without forced mount reflows
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const reduced = prefersReducedMotion();
    let rafId = 0;
    let cachedStageTop = -1;
    let cachedStageSpan = 1;

    const measure = () => {
      const rect = stageEl.getBoundingClientRect();
      cachedStageTop = rect.top + window.scrollY;
      cachedStageSpan = Math.max(1, rect.height - (window.innerHeight || 800));
    };

    const updateScroll = () => {
      rafId = 0;
      const sy = window.scrollY;
      const vh = window.innerHeight || 800;

      if (sy <= 1) {
        scrollProgressRef.current = 0;
        if (fgParallaxRef.current) {
          fgParallaxRef.current.style.transform = '';
          fgParallaxRef.current.style.opacity = '';
        }
        if (mobileConstellationRef.current) {
          mobileConstellationRef.current.style.transform = '';
          mobileConstellationRef.current.style.opacity = '';
        }
        return;
      }

      if (cachedStageTop < 0) {
        measure();
      }

      const stageProgress = Math.min(1, Math.max(0, (sy - cachedStageTop) / cachedStageSpan));
      scrollProgressRef.current = stageProgress;

      const storyBucket = Math.min(4, Math.floor(stageProgress * 5));
      if (storyBucket !== lastStoryBucketRef.current) {
        lastStoryBucketRef.current = storyBucket;
        setActiveStoryStage(storyBucket);
      }

      if (reduced) return;

      const heroRatio = Math.min(1, Math.max(0, sy / vh));
      if (fgParallaxRef.current && heroRatio <= 1) {
        fgParallaxRef.current.style.transform = `translate3d(0, ${Math.round(heroRatio * -34)}px, 0)`;
        fgParallaxRef.current.style.opacity = String(Math.max(0.22, 1 - heroRatio * 0.78));
      }
      if (mobileConstellationRef.current) {
        mobileConstellationRef.current.style.transform = `translate3d(0, ${Math.round(stageProgress * 28)}px, 0) scale(${1 + stageProgress * 0.06})`;
        mobileConstellationRef.current.style.opacity = String(
          Math.max(0.35, 1 - stageProgress * 0.45)
        );
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    const onResize = () => {
      cachedStageTop = -1;
      if (window.scrollY > 1 && !rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || prefersDataSaver()) return;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return;

    const mq = window.matchMedia('(min-width: 768px)');
    let idleId: number | undefined;
    let timerId: number | undefined;

    const syncCanvas = () => {
      if (!mq.matches || !canUseWebGL()) {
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
    <div
      ref={stageRef}
      id="hero-story-stage"
      className="relative overflow-x-clip bg-[var(--color-bg)]"
      style={{ marginTop: 'calc(-1 * var(--sx-nav-h, 76px))' }}
    >
      {/* Persistent Sticky Story Canvas scoped cleanly across Hero + Core Emergence */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          <div ref={mobileConstellationRef} className="absolute inset-0">
            <HeroBuildFallback />
          </div>

          <div
            className="pointer-events-none absolute right-0 top-0 h-[88%] w-[68%]"
            style={{ background: 'var(--color-hero-wash)' }}
          />

          {enableCanvas && (
            <WebGLErrorBoundary>
              <Suspense fallback={null}>
                <LazyHeroBuildCanvas scrollProgressRef={scrollProgressRef} active={stageInView} />
              </Suspense>
            </WebGLErrorBoundary>
          )}

          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-3/4"
            style={{
              background:
                'linear-gradient(90deg, var(--color-scrim-from) 0%, var(--color-scrim-via) 55%, transparent 100%)',
            }}
          />
        </div>
      </div>

      <span className="sr-only">
        Interactive architectural node core expanding across the INSYRAA opening story scenes into
        ten connected engineering domains.
      </span>

      {/* CHAPTER 1: STICKY HERO COMPOSITION */}
      <section
        className="relative z-10 min-h-[96svh] flex flex-col justify-between"
        style={{ paddingTop: 'calc(var(--sx-nav-h, 76px) + 2.25rem)' }}
      >
        <div
          ref={fgParallaxRef}
          className="mx-auto my-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="max-w-4xl">
            <div className="hero-reveal stagger-1 mb-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-3.5 py-1 text-xs font-semibold text-[var(--color-fg-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]"
                />
                {SITE_CONFIG.origin.companyType}
              </span>
              {SITE_CONFIG.brand.statusLine && (
                <StatusPill label={SITE_CONFIG.brand.statusLine} tone="live" />
              )}
            </div>

            <h1 className="font-display font-extrabold text-[clamp(2rem,4.3vw,3.85rem)] leading-[1.06] tracking-[-0.03em]">
              <span className="block overflow-hidden">
                <span className="block hero-line-mask stagger-2 text-[var(--color-fg)]">
                  We believe every problem
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="block hero-line-mask stagger-3 mt-1.5 text-[var(--color-accent-text)]">
                  deserves a smarter solution.
                </span>
              </span>
            </h1>

            <div>
              <p className="mt-3 font-display text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-[var(--color-fg)] hero-reveal stagger-3">
                &mdash; {SITE_CONFIG.brand.displayName}
              </p>
              <p className="type-body-lg mt-5 text-[var(--color-fg-muted)] hero-reveal stagger-4">
                {SITE_CONFIG.brand.positioning}
              </p>
              <p className="mt-2.5 text-sm font-medium text-[var(--color-accent-text)] hero-reveal stagger-4">
                {SITE_CONFIG.brand.supportingMessage}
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

            <dl className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[var(--color-divider)] pt-6 text-xs hero-reveal stagger-5">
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
                <dt className="font-semibold text-[var(--color-fg)]">10 Architecture Domains</dt>
                <dd className="text-[var(--color-fg-subtle)] mt-0.5">
                  <Link
                    to="/expertise"
                    className="hover:text-[var(--color-accent-text)] hover:underline"
                  >
                    Full-Stack Matrix (/expertise)
                  </Link>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Continuous Verified Stack Ticker + Scroll Trigger */}
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:px-8 space-y-5">
          <div
            aria-label="Verified engineering technologies"
            className="sx-marquee-wrap overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 py-2"
          >
            <div className="sx-marquee-track gap-3 px-3">
              {[...HERO_MARQUEE_STACK, ...HERO_MARQUEE_STACK].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]/90 px-3 py-1 font-mono text-[11px] font-medium text-[var(--color-fg-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[var(--color-accent)]"
                  />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-start sm:justify-center">
            <a
              href="#studio"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 py-1.5 text-xs font-medium text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
            >
              <span
                aria-hidden="true"
                className="scroll-cue-indicator inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </span>
              <span>Scroll to enter core architecture</span>
            </a>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: INSYRAA CORE EMERGENCE OVER PERSISTENT CANVAS */}
      <section id="studio" className="relative z-10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <Reveal variant="scale">
                <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 p-6 md:p-8 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-accent-text)]">
                      <Layers className="h-4 w-4" />
                      <span>Company Overview</span>
                    </span>
                    <StatusPill label={`Founded ${SITE_CONFIG.origin.founded}`} tone="neutral" />
                  </div>
                  <h2 className="type-h2 font-bold text-[var(--color-fg)] mb-4">
                    Software, design, and AI engineered as one coherent system.
                  </h2>
                  <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed mb-5">
                    Every frontend interface, validation schema, database model, and AI integration
                    ships as one maintainable TypeScript system rather than disconnected fragments.
                  </p>

                  {/* 5-Stage Scroll Narrative Indicator */}
                  <div className="mb-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                        Stage {STORY_STAGES[activeStoryStage].code} //{' '}
                        {STORY_STAGES[activeStoryStage].label}
                      </span>
                      <span className="text-[11px] text-[var(--color-fg-subtle)]">
                        {STORY_STAGES[activeStoryStage].detail}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                      {STORY_STAGES.map((st, idx) => (
                        <div
                          key={st.code}
                          className={`h-1.5 rounded-full transition-colors duration-300 ${
                            idx <= activeStoryStage
                              ? 'bg-[var(--color-accent)]'
                              : 'bg-[var(--color-border-strong)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <ButtonLink to="/expertise" variant="primary" size="sm">
                      Inspect 10-Domain Network
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    </ButtonLink>
                    <ButtonLink to="/about" variant="secondary" size="sm">
                      About INSYRAA
                    </ButtonLink>
                    <ButtonLink to="/process" variant="ghost" size="sm">
                      Build Process
                    </ButtonLink>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { code: '01', heading: 'What We Build', body: SITE_CONFIG.studioIntro.whatWeDo },
                { code: '02', heading: 'Who We Help', body: SITE_CONFIG.studioIntro.whoWeHelp },
                {
                  code: '03',
                  heading: 'Problems We Solve',
                  body: SITE_CONFIG.studioIntro.problemsWeSolve,
                },
                {
                  code: '04',
                  heading: 'Engineering Discipline',
                  body: SITE_CONFIG.studioIntro.whyDifferent,
                },
              ].map((block, idx) => (
                <Reveal key={block.heading} variant="slide-left" delayMs={idx * 75}>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/92 p-6">
                    <span className="font-mono text-xs font-semibold text-[var(--color-accent-text)]">
                      {block.code}
                    </span>
                    <h3 className="type-h3 font-bold text-[var(--color-fg)] mt-1.5 mb-2">
                      {block.heading}
                    </h3>
                    <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                      {block.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Smooth atmospheric transition seam dissolving persistent story canvas cleanly into #services */}
      <div
        aria-hidden="true"
        className="sx-feathered-blur pointer-events-none relative z-10 h-16 w-full border-b border-[var(--color-border)]"
      />
    </div>
  );
};
