import React from 'react';
import { ButtonLink } from '@/components/system/Button';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const NotFoundPage: React.FC = () => (
  <>
    <SEOHead
      title="404 — Route Not Found"
      description="The requested page could not be located on NexoraCrew."
      path="/404"
      noindex
    />
    <SectionWrapper
      index="ERR // 404"
      eyebrow="Route Unavailable"
      title="This build node does not exist."
      subtitle="The URL may have moved or is not enabled in the current environment."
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
