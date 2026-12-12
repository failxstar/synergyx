import React, { useState } from 'react';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { Modal } from '@/components/system/Modal';
import { ModuleCard } from '@/components/system/ModuleCard';
import { BuildConnector, SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';

export const DevSystemPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleInput, setSampleInput] = useState('');

  return (
    <div className="min-h-screen bg-midnight text-offwhite">
      <SEOHead
        title="Design System Preview"
        description="Internal SynergyX design tokens and component primitives."
        path="/dev/system"
        noindex
      />

      <SectionWrapper
        index="SYS-00"
        eyebrow="Design System // Internal Preview"
        title="SYNERGYX 2.0 Tokens & Primitives"
        subtitle="Warm stone canvas (#F2F1F0), crisp white module surfaces (#FFFFFF), calm ocean-teal accents (#0A6F8C), fluid clamp() typography, and accessible form controls."
      >
        <div className="space-y-12">
          {/* Palette */}
          <div>
            <h3 className="type-h3 font-semibold mb-4">Color Tokens</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                {
                  name: 'Warm Stone Canvas',
                  hex: '#F2F1F0',
                  cls: 'bg-midnight border border-slate-900/15',
                },
                {
                  name: 'Surface White',
                  hex: '#FFFFFF',
                  cls: 'bg-navy-surface border border-slate-900/15',
                },
                {
                  name: 'Surface Elevated',
                  hex: '#E8EAEE',
                  cls: 'bg-navy-elevated border border-slate-900/15',
                },
                { name: 'Ocean Teal', hex: '#0A6F8C', cls: 'bg-electric' },
                { name: 'Slate Accent', hex: '#475569', cls: 'bg-violet-accent' },
                { name: 'Midnight Ink', hex: '#12212E', cls: 'bg-offwhite text-white' },
              ].map((token) => (
                <div
                  key={token.name}
                  className="rounded-xl border border-slate-900/12 p-3 bg-navy-surface"
                >
                  <div className={`h-14 rounded-lg mb-3 ${token.cls}`} />
                  <p className="text-sm font-semibold">{token.name}</p>
                  <p className="font-mono text-xs text-slate-muted">{token.hex}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Type Scale */}
          <div>
            <h3 className="type-h3 font-semibold mb-4">Fluid Type Scale</h3>
            <ModuleCard code="TYPE-01" status="SWAP">
              <p className="type-hero font-bold">Hero Display Clamp</p>
              <p className="type-h1 font-bold mt-2">Heading One Clamp</p>
              <p className="type-h2 font-bold mt-2">Heading Two Clamp</p>
              <p className="type-h3 font-semibold mt-2">Heading Three Clamp</p>
              <p className="type-body-lg text-slate-copy mt-2">
                Body Large readable text in self-hosted Inter with 1.65 line height.
              </p>
            </ModuleCard>
          </div>

          {/* Status Pills & Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ModuleCard code="COMP-01" status="LIVE" statusTone="live">
              <h3 className="type-h3 font-semibold mb-4">Status Pills</h3>
              <div className="flex flex-wrap gap-2">
                <StatusPill label="LIVE" tone="live" />
                <StatusPill label="ACTIVE" tone="active" />
                <StatusPill label="BETA" tone="beta" />
                <StatusPill label="WARN" tone="warn" />
                <StatusPill label="SCAFFOLD" tone="neutral" />
              </div>
            </ModuleCard>

            <ModuleCard code="COMP-02" status="CORE">
              <h3 className="type-h3 font-semibold mb-4">Buttons &amp; Modal</h3>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Open Overlay Modal
                </Button>
              </div>
            </ModuleCard>
          </div>

          <BuildConnector />

          {/* Form Primitives */}
          <ModuleCard code="FORM-01" status="A11Y">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                id="dev-sample"
                label="Valid Input"
                hint="Helper description linked with aria-describedby"
              >
                {(props) => (
                  <input
                    {...props}
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    placeholder="Enter text..."
                  />
                )}
              </FormField>
              <FormField
                id="dev-error"
                label="Error State Input"
                required
                error="Inline validation error example"
              >
                {(props) => <input {...props} defaultValue="bad-email" />}
              </FormField>
            </div>
          </ModuleCard>
        </div>
      </SectionWrapper>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Glass Overlay Modal">
        <p className="text-sm text-slate-copy">
          Glassmorphism is reserved strictly for navigation and overlay modals so content cards stay
          sharp and legible.
        </p>
      </Modal>
    </div>
  );
};
