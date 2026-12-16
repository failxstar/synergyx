import React from 'react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const PrivacyPage: React.FC = () => (
  <>
    <SEOHead
      title="Privacy Policy"
      description="How INSYRAA collects, stores, and handles enquiry and AI assistant interaction data."
      path="/privacy"
      breadcrumbs={[{ name: 'Privacy Policy', path: '/privacy' }]}
    />
    <SectionWrapper
      eyebrow="Data Handling"
      title="Privacy Policy"
      asH1
      subtitle="Plain-language summary of what we collect when you submit a project enquiry or use our client tools."
    >
      <div className="space-y-6 max-w-3xl">
        <ModuleCard code="01 Collection">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">Information You Provide</h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            When you submit a project enquiry or guided brief, we store only the fields you enter
            (such as name, email, phone, company, and project scope notes) in our database so the
            INSYRAA team can review and respond.
          </p>
        </ModuleCard>
        <ModuleCard code="02 AI Consultant & Tools">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            AI Assistant &amp; Browser Tools
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Messages sent to the INSYRAA AI Consultant are processed by our backend API to answer
            questions and draft a project brief only after you confirm submission. The QR Code
            Generator under /tools runs entirely inside your browser without transmitting entered
            URLs or text to our servers.
          </p>
        </ModuleCard>
        <ModuleCard code="03 Controller Details">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            Data Controller &amp; Legal Notice
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Contact: {SITE_CONFIG.contact.email} ({SITE_CONFIG.contact.phone}).{' '}
            <span className="text-[var(--color-badge-warn-fg)]">
              {SITE_CONFIG.origin.legalEntityPlaceholder}
            </span>
          </p>
        </ModuleCard>
      </div>
    </SectionWrapper>
  </>
);
