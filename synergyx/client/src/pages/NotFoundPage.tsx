import React from 'react';
import { ButtonLink } from '@/components/system/Button';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const NotFoundPage: React.FC = () => (
  <>
    <SEOHead
      title="404 — Page Not Found"
      description="The requested page could not be located on INSYRAA."
      path="/404"
      noindex
    />
    <SectionWrapper
      index="404"
      eyebrow="Route Unavailable"
      title="This page does not exist."
      asH1
      subtitle="The address may have been retired or is not enabled in the current environment."
    >
      <div className="flex flex-wrap gap-4">
        <ButtonLink to="/" variant="primary">
          Return Home
        </ButtonLink>
        <ButtonLink to="/services" variant="secondary">
          Explore Services
        </ButtonLink>
        <ButtonLink to="/contact" variant="ghost">
          Contact Studio
        </ButtonLink>
      </div>
    </SectionWrapper>
  </>
);
