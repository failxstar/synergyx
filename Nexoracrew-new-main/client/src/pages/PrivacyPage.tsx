import React from 'react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const PrivacyPage: React.FC = () => (
  <>
    <SEOHead
      title="Privacy Policy"
      description="How NexoraCrew collects, stores, and handles enquiry, application, and event registration data."
      path="/privacy"
    />
    <SectionWrapper
      index="LEGAL // PRIVACY"
      eyebrow="Data Handling"
      title="Privacy Policy"
      subtitle="Plain-language summary of what we collect when you contact us, apply for a role, or register for an event."
    >
      <div className="space-y-6 max-w-3xl">
        <ModuleCard code="01 // COLLECTION">
          <h2 className="type-h3 font-bold text-offwhite mb-2">Information You Provide</h2>
          <p className="text-sm text-slate-copy leading-relaxed">
            When you submit an enquiry, internship application, or event registration, we store only
            the fields you submit (such as name, email, phone, company, project notes, or uploaded
            resume) in our database so the NexoraCrew team can review and respond.
          </p>
        </ModuleCard>
        <ModuleCard code="02 // AI CONSULTANT & TOOLS">
          <h2 className="type-h3 font-bold text-offwhite mb-2">AI Assistant &amp; Browser Tools</h2>
          <p className="text-sm text-slate-copy leading-relaxed">
            Messages sent to the Nexora AI Consultant are processed by our backend API to answer
            studio questions and draft a project brief only after you confirm submission.
            Client-side utilities under /tools (including the Password Strength Checker, JSON
            Formatter, QR Generator, and HTML SEO Checker) execute entirely inside your browser
            without transmitting inputs to our servers.
          </p>
        </ModuleCard>
        <ModuleCard code="03 // CONTROLLER DETAILS">
          <h2 className="type-h3 font-bold text-offwhite mb-2">
            Data Controller &amp; Legal Notice
          </h2>
          <p className="text-sm text-slate-copy leading-relaxed">
            Contact: {SITE_CONFIG.contact.email} • {SITE_CONFIG.origin.campusLocation}.{' '}
            <span className="text-amber-200">{SITE_CONFIG.origin.legalEntityPlaceholder}</span>
          </p>
        </ModuleCard>
      </div>
    </SectionWrapper>
  </>
);
