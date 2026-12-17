import React from 'react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const PrivacyPage: React.FC = () => (
  <>
    <SEOHead
      title="Privacy Policy"
      description="Learn how INSYRAA handles project enquiries and AI consultant messages, and how QR generation and file conversion work in your browser."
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
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mt-3">
            On insyraa.com, we use cookieless Vercel Web Analytics to count page views and
            successful enquiry submissions by service. We do not send names, contact details,
            messages or reference IDs to analytics.
          </p>
        </ModuleCard>
        <ModuleCard code="02 AI Consultant & Tools">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            AI Assistant &amp; Browser Tools
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Our server sends chat messages and recent conversation context to Google Gemini when the
            AI consultant is online. You review the project brief before submitting it as an
            enquiry. QR generation, image processing and document conversion run in your browser
            without uploading the input to our servers.
          </p>
        </ModuleCard>
        <ModuleCard code="03 Controller Details">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            Data Controller &amp; Legal Notice
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Contact: {SITE_CONFIG.contact.email} ({SITE_CONFIG.contact.phone}).
          </p>
        </ModuleCard>
      </div>
    </SectionWrapper>
  </>
);
