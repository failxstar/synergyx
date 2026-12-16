import React from 'react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const TermsPage: React.FC = () => (
  <>
    <SEOHead
      title="Terms of Service"
      description="Terms governing the use of the INSYRAA website, scoping assistance, and browser QR utility."
      path="/terms"
      breadcrumbs={[{ name: 'Terms of Service', path: '/terms' }]}
    />
    <SectionWrapper
      eyebrow="Terms of Use"
      title="Terms of Service"
      asH1
      subtitle="Clear terms covering website usage, scoping communications, and formal engagement agreements."
    >
      <div className="space-y-6 max-w-3xl">
        <ModuleCard code="01 Scoping & Proposals">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            Project Discovery &amp; Agreements
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Information shared via our contact forms, Guided Scope Wizard, or INSYRAA AI Consultant
            supports project discovery only and does not establish a binding quotation, offer, or
            contract. Final pricing and delivery schedules are defined solely in a mutually signed
            written proposal.
          </p>
        </ModuleCard>
        <ModuleCard code="02 Client Tools">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">
            Browser-Local QR Utility
          </h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            The QR Code Generator on /tools is provided on an &ldquo;as-is&rdquo; basis for
            convenience without warranties of any kind.
          </p>
        </ModuleCard>
        <ModuleCard code="03 Governing Entity">
          <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">Legal Review Status</h2>
          <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">
            Inquiries: {SITE_CONFIG.contact.email}.{' '}
            <span className="text-[var(--color-badge-warn-fg)]">
              {SITE_CONFIG.origin.legalEntityPlaceholder}
            </span>
          </p>
        </ModuleCard>
      </div>
    </SectionWrapper>
  </>
);
