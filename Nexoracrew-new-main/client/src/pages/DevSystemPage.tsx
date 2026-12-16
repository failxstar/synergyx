import React, { useState } from 'react';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { Modal } from '@/components/system/Modal';
import { ModuleCard } from '@/components/system/ModuleCard';
import { BuildConnector, SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';
import { useTheme } from '@/context/ThemeContext';

export const DevSystemPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleInput, setSampleInput] = useState('');
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const tokens = isDark
    ? [
        { name: 'Engineered Dark Bg', hex: '#0A0E17', bg: 'var(--color-bg)', lightText: true },
        { name: 'Surface Slate', hex: '#11151D', bg: 'var(--color-surface)', lightText: true },
        {
          name: 'Elevated Slate',
          hex: '#171E2B',
          bg: 'var(--color-surface-elevated)',
          lightText: true,
        },
        { name: 'Engineering Blue', hex: '#0F76C0', bg: 'var(--color-accent)', lightText: true },
        { name: 'Warm Highlight', hex: '#FF6B35', bg: 'var(--color-accent-warm)', lightText: true },
        { name: 'Primary Ink', hex: '#E8EBF0', bg: 'var(--color-fg)', lightText: false },
      ]
    : [
        { name: 'Warm Stone Bg', hex: '#F2F1F0', bg: 'var(--color-bg)', lightText: false },
        { name: 'Surface White', hex: '#FFFFFF', bg: 'var(--color-surface)', lightText: false },
        {
          name: 'Elevated Stone',
          hex: '#E8EAEE',
          bg: 'var(--color-surface-elevated)',
          lightText: false,
        },
        { name: 'Ocean Teal', hex: '#0A6F8C', bg: 'var(--color-accent)', lightText: true },
        { name: 'Warm Accent', hex: '#C2410C', bg: 'var(--color-accent-warm)', lightText: true },
        { name: 'Midnight Ink', hex: '#12212E', bg: 'var(--color-fg)', lightText: true },
      ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <SEOHead
        title="Design System Preview"
        description="Internal INSYRAA design tokens and component primitives."
        path="/dev/system"
        noindex
      />

      <SectionWrapper
        eyebrow="Design System"
        title="INSYRAA Tokens & Primitives"
        asH1
        subtitle={`Active theme: ${isDark ? 'Engineered Dark' : 'Light Editorial'}. Switch modes from the navigation bar to verify live CSS custom property tokens.`}
      >
        <div className="space-y-12">
          <div>
            <h3 className="type-h3 font-semibold mb-4">Color Tokens</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {tokens.map((token) => (
                <div
                  key={token.name}
                  className="rounded-xl border border-[var(--color-border)] p-3 bg-[var(--color-surface)]"
                >
                  <div
                    className="h-14 rounded-lg mb-3 border border-[var(--color-border)]"
                    style={{ backgroundColor: token.bg }}
                  />
                  <p className="text-sm font-semibold">{token.name}</p>
                  <p className="font-mono text-xs text-[var(--color-fg-subtle)]">{token.hex}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="type-h3 font-semibold mb-4">Fluid Type Scale</h3>
            <ModuleCard code="Type Scale" status="Space Grotesk + Inter">
              <p className="type-hero font-bold">Hero Display Clamp</p>
              <p className="type-h1 font-bold mt-2">Heading One Clamp</p>
              <p className="type-h2 font-bold mt-2">Heading Two Clamp</p>
              <p className="type-h3 font-semibold mt-2">Heading Three Clamp</p>
              <p className="type-body-lg text-[var(--color-fg-muted)] mt-2">
                Body Large readable text in self-hosted Inter with 1.6 line height.
              </p>
            </ModuleCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ModuleCard code="Status Pills" status="Live" statusTone="live">
              <div className="flex flex-wrap gap-2">
                <StatusPill label="LIVE" tone="live" />
                <StatusPill label="ACTIVE" tone="active" />
                <StatusPill label="BETA" tone="beta" />
                <StatusPill label="WARN" tone="warn" />
                <StatusPill label="SCAFFOLD" tone="neutral" />
              </div>
            </ModuleCard>

            <ModuleCard code="Card Roles & Actions" variant="primary" interactive status="Primary">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Save Changes</Button>
                <Button variant="secondary">Inspect Details</Button>
                <Button variant="ghost">Dismiss</Button>
                <Button variant="danger">Delete</Button>
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Open Overlay Modal
                </Button>
              </div>
            </ModuleCard>
          </div>

          <BuildConnector />

          <ModuleCard code="Accessible Form Fields" status="AA">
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
                error="Enter a valid work email address."
              >
                {(props) => <input {...props} defaultValue="bad-email" />}
              </FormField>
            </div>
          </ModuleCard>
        </div>
      </SectionWrapper>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Glass Overlay Modal">
        <p className="text-sm text-[var(--color-fg-muted)]">
          Glassmorphism is restricted strictly to navigation and overlay modals so content stays
          crisp and legible in both Light Editorial and Engineered Dark themes.
        </p>
      </Modal>
    </div>
  );
};
