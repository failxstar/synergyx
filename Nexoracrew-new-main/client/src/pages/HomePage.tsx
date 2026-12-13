import React, { Suspense, lazy, useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { HeroSection } from '@/components/hero/HeroSection';
import { SEOHead } from '@/components/system/SEOHead';

const LazyHomeBelowFold = lazy(() =>
  import('@/components/home/HomeBelowFold').then((m) => ({
    default: m.HomeBelowFold,
  }))
);

function shouldMountBelowFoldImmediately(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.scrollY > 4) return true;
  if (window.location.hash.length > 1) return true;
  if (window.location.search.includes('layer=') || window.location.search.includes('topic=')) {
    return true;
  }
  return false;
}

export const HomePage: React.FC = () => {
  const [mountBelowFold, setMountBelowFold] = useState(() => shouldMountBelowFoldImmediately());

  useEffect(() => {
    if (mountBelowFold) return;

    const activate = () => setMountBelowFold(true);
    const onScroll = () => {
      if (window.scrollY > 4) activate();
    };

    window.addEventListener('scroll', onScroll, { passive: true, once: true });
    window.addEventListener('touchstart', activate, { passive: true, once: true });
    window.addEventListener('pointerdown', activate, { passive: true, once: true });
    window.addEventListener('keydown', activate, { passive: true, once: true });

    let idleId: number | undefined;
    let timerId: number | undefined;

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(activate, { timeout: 2200 });
    } else {
      timerId = window.setTimeout(activate, 1600);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', activate);
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('keydown', activate);
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [mountBelowFold]);

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.brand.bodyName,
    url: SITE_CONFIG.brand.siteUrl,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phone,
    foundingDate: '2025-09-25',
  };

  return (
    <>
      <SEOHead
        title="INSYRAA | Intelligent Software & Digital Systems"
        description={SITE_CONFIG.brand.positioning}
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* 1. HERO + CORE STORY STAGE (Eager critical path) */}
      <HeroSection />

      {/* 2–10. SCROLL STORYTELLING ARCHITECTURE & INTERACTIVE EXPLORERS */}
      {mountBelowFold ? (
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 min-h-[1200px]"
            />
          }
        >
          <LazyHomeBelowFold />
        </Suspense>
      ) : (
        <div
          aria-hidden="true"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 min-h-[1200px]"
        />
      )}
    </>
  );
};
