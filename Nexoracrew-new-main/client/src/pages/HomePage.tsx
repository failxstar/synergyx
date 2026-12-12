import React, { Suspense, lazy } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { HeroSection } from '@/components/hero/HeroSection';
import { SEOHead } from '@/components/system/SEOHead';

const LazyHomeBelowFold = lazy(() =>
  import('@/components/home/HomeBelowFold').then((m) => ({
    default: m.HomeBelowFold,
  }))
);

export const HomePage: React.FC = () => {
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

      {/* 1. HERO (Eager critical path) */}
      <HeroSection />

      {/* 2–10. SCROLL STORYTELLING ARCHITECTURE & INTERACTIVE EXPLORERS */}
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
    </>
  );
};
