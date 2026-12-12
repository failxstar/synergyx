import React from 'react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const PrivacyPage: React.FC = () => (
  <>
    <SEOHead
      title="Privacy Policy"
      description="How SynergyX collects, stores, and handles enquiry, application, and event registration data."
      path="/privacy"
    />
    <SectionWrapper
      eyebrow="Data Handling"
      title="Privacy Policy"
      subtitle="Plain-language summary of what we collect when you contact us, apply for a role, or register for an event."
    >
      <div className="space-y-6 max-w-3xl">
        <ModuleCard code="01 Collection">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">Information You Provide</h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            When you submit an enquiry, internship application, or event registration, we store only
            the fields you submit (such as name, email, phone, company, project notes, or uploaded
            resume) in our database so the SynergyX team can review and respond.
          </p>
        </ModuleCard>
        <ModuleCard code="02 AI Consultant & Tools">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            AI Assistant &amp; Browser Tools
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Messages sent to the SynergyX AI Consultant are processed by our backend API to answer
            studio questions and draft a project brief only after you confirm submission.
            Client-side utilities under /tools (including the Password Strength Checker, JSON
            Formatter, QR Generator, and HTML SEO Checker) execute entirely inside your browser
            without transmitting inputs to our servers.
          </p>
        </ModuleCard>
        <ModuleCard code="03 Controller Details">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            Data Controller &amp; Legal Notice
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Contact: {SITE_CONFIG.contact.email} ({SITE_CONFIG.origin.campusLocation}).{' '}
            <span className="text-[var(--color-badge-warn-fg)]">
              {SITE_CONFIG.origin.legalEntityPlaceholder}
            </span>
          </p>
        </ModuleCard>
      </div>
    </SectionWrapper>
  </>
);
