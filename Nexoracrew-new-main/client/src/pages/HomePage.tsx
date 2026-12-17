import React, { Suspense, lazy } from 'react';
import { HeroSection } from '@/components/hero/HeroSection';
import { SEOHead } from '@/components/system/SEOHead';
import { SITE_CONFIG } from '@/config/site';

const LazyHomeBelowFold = lazy(() =>
  import('@/components/home/HomeBelowFold').then((m) => ({ default: m.HomeBelowFold }))
);

export const HomePage: React.FC = () => (
  <>
    <SEOHead
      title={`${SITE_CONFIG.brand.displayName} | Software Development & AI Automation in ${SITE_CONFIG.serviceArea.name}`}
      description={`${SITE_CONFIG.brand.displayName} builds custom web and mobile apps, AI assistants and secure APIs for startups and growing businesses across ${SITE_CONFIG.serviceArea.name}, ${SITE_CONFIG.serviceArea.country}.`}
      path="/"
    />
    <HeroSection />
    <Suspense fallback={<div aria-hidden="true" className="min-h-[1200px]" />}>
      <LazyHomeBelowFold />
    </Suspense>
  </>
);
