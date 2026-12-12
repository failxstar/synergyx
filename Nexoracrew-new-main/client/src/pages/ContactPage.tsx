import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import {
  BUDGET_BANDS,
  CONTACT_METHODS,
  EnquirySchema,
  formatZodFieldErrors,
  TIMELINES,
  type EstimateSnapshotSchema,
} from '@synergyx/shared';
import type { z } from 'zod';
import { SITE_CONFIG } from '@/config/site';
import { GuidedScopeWizard } from '@/components/contact/GuidedScopeWizard';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

type EstimateSnapshot = z.infer<typeof EstimateSnapshotSchema>;

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const locationState = location.state as { estimate?: EstimateSnapshot } | null;

  const initialService = searchParams.get('service') || '';
  const initialMode = searchParams.get('mode') === 'wizard' ? 'wizard' : 'direct';
  const [intakeMode, setIntakeMode] = useState<'direct' | 'wizard'>(initialMode);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    service: initialService,
    budgetBand: '' as string,
    timeline: '' as string,
    projectDescription: locationState?.estimate
      ? `Formal quotation request based on indicative estimator (${locationState.estimate.summary}).\n\nProject goals: `
      : '',
    preferredContact: 'Email' as (typeof CONTACT_METHODS)[number],
    honeypot: '',
    turnstileToken: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (initialService) {
      setFormData((prev) => ({ ...prev, service: initialService }));
    }
  }, [initialService]);

  useEffect(() => {
    if (searchParams.get('mode') === 'wizard') {
      setIntakeMode('wizard');
    }
  }, [searchParams]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const cleanWhatsapp = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  const focusFirstError = (errors: Record<string, string>) => {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return;
    const element = document.getElementById(`contact-${firstKey}`);
    element?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const payload = {
      ...formData,
      source: locationState?.estimate ? ('estimator' as const) : ('contact_form' as const),
      estimateSnapshot: locationState?.estimate,
    };

    const parsed = EnquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errors = formatZodFieldErrors(parsed.error);
      setFieldErrors(errors);
      focusFirstError(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch(apiUrl('/api/enquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const result = (await res.json()) as {
        referenceId?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
          focusFirstError(result.fieldErrors);
        }
        setServerError(result.error || 'Submission failed. Please review your details.');
        return;
      }

      setSubmittedRef(result.referenceId || 'LOGGED');
    } catch {
      setServerError(
        `Could not connect to the enquiry API. You can email us directly at ${SITE_CONFIG.contact.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact & Project Enquiry"
        description="Start a project enquiry with SynergyX or request a formal quotation."
        path="/contact"
        breadcrumbs={[{ name: 'Contact', path: '/contact' }]}
      />
      <SectionWrapper
        eyebrow="Start a Project"
        title="Tell us what you are building."
        subtitle="Complete the structured brief below. Enquiries are saved before notifications dispatch."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left info */}
          <div className="space-y-5">
            <ModuleCard code="Direct Channels">
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[var(--color-accent-text)] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--color-fg)]">Email</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${SITE_CONFIG.contact.email}`}
                        className="text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] break-all"
                      >
                        {SITE_CONFIG.contact.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy studio email"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent-text)] hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--color-status-live)]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[var(--color-accent-text)] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[var(--color-fg)]">Phone</p>
                    <a
                      href={SITE_CONFIG.contact.phoneHref}
                      className="text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                    >
                      {SITE_CONFIG.contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[var(--color-accent-text)] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[var(--color-fg)]">Studio Location</p>
                    <p className="text-[var(--color-fg-muted)]">
                      {SITE_CONFIG.origin.campusLocation}
                    </p>
                  </div>
                </div>

                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--color-badge-live-fg)] hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                  </a>
                )}
              </div>
            </ModuleCard>

            <ModuleCard code="Scoping">
              <h2 className="text-base font-bold text-[var(--color-fg)] mb-2">
                Not sure about budget range?
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)] mb-4">
                Try the Project Cost Estimator to explore indicative scope ranges before submitting.
              </p>
              <Link
                to="/estimator"
                className="text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
              >
                Open Cost Estimator
              </Link>
            </ModuleCard>

            {locationState?.estimate && (
              <ModuleCard code="ATTACHED ESTIMATE" status="INDICATIVE" statusTone="beta">
                <p className="text-xs text-[var(--color-fg-muted)] mb-1">
                  {locationState.estimate.summary}
                </p>
                <p className="text-base font-bold text-[var(--color-fg)]">
                  {locationState.estimate.currency}{' '}
                  {locationState.estimate.minTotal.toLocaleString()} –{' '}
                  {locationState.estimate.maxTotal.toLocaleString()}
                </p>
                <p className="text-xs text-[var(--color-badge-warn-fg)] mt-1 font-medium">
                  Indicative estimate, not a binding quotation.
                </p>
              </ModuleCard>
            )}
          </div>

          {/* Right form */}
          <div className="lg:col-span-2">
            <ModuleCard code="Project Brief" status="Encrypted">
              {!submittedRef && (
                <div
                  role="tablist"
                  aria-label="Enquiry submission mode"
                  className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={intakeMode === 'direct'}
                    onClick={() => setIntakeMode('direct')}
                    className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      intakeMode === 'direct'
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" /> Direct Brief
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={intakeMode === 'wizard'}
                    onClick={() => setIntakeMode('wizard')}
                    className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      intakeMode === 'wizard'
                        ? 'bg-[var(--color-accent)] text-white'
                        : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Guided 4-Step Wizard
                  </button>
                </div>
              )}

              {submittedRef ? (
                <div role="status" className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-badge-live-bg)] text-[var(--color-status-live)]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="type-h3 font-bold text-[var(--color-fg)]">Enquiry Received</h2>
                  <p className="text-sm text-[var(--color-fg-muted)] max-w-md mx-auto">
                    Your project brief has been saved. Keep your reference ID for follow-ups:
                  </p>
                  <p className="inline-block rounded-lg border border-[var(--color-badge-active-bd)] bg-[var(--color-bg)] px-4 py-2 font-mono text-base font-bold text-[var(--color-accent-text)]">
                    {submittedRef}
                  </p>
                  <div className="pt-4">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setSubmittedRef(null);
                        setFormData((prev) => ({
                          ...prev,
                          fullName: '',
                          email: '',
                          phone: '',
                          company: '',
                          projectDescription: '',
                        }));
                      }}
                    >
                      Submit Another Enquiry
                    </Button>
                  </div>
                </div>
              ) : intakeMode === 'wizard' ? (
                <GuidedScopeWizard
                  initialService={initialService}
                  estimate={locationState?.estimate}
                  onSubmitted={(refId) => setSubmittedRef(refId)}
                />
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Honeypot field hidden from screen readers and keyboard focus */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-honeypot">Website</label>
                    <input
                      id="contact-honeypot"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.honeypot}
                      onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      id="contact-fullName"
                      label="Full Name"
                      required
                      error={fieldErrors.fullName}
                    >
                      {(props) => (
                        <input
                          {...props}
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="Your full name"
                        />
                      )}
                    </FormField>

                    <FormField
                      id="contact-email"
                      label="Email Address"
                      required
                      error={fieldErrors.email}
                    >
                      {(props) => (
                        <input
                          {...props}
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="you@company.com"
                        />
                      )}
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FormField
                      id="contact-phone"
                      label="Phone (Optional)"
                      error={fieldErrors.phone}
                    >
                      {(props) => (
                        <input
                          {...props}
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 ..."
                        />
                      )}
                    </FormField>

                    <FormField
                      id="contact-company"
                      label="Company / Organization"
                      error={fieldErrors.company}
                    >
                      {(props) => (
                        <input
                          {...props}
                          type="text"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          placeholder="Optional organization name"
                        />
                      )}
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <FormField
                      id="contact-service"
                      label="Service"
                      required
                      error={fieldErrors.service}
                    >
                      {(props) => (
                        <select
                          {...props}
                          value={formData.service}
                          onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        >
                          <option value="">Select service...</option>
                          {SITE_CONFIG.services.map((s) => (
                            <option key={s.slug} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                          <option value="Custom Multi-Module Build">
                            Custom Multi-Module Build
                          </option>
                        </select>
                      )}
                    </FormField>

                    <FormField
                      id="contact-budgetBand"
                      label="Indicative Budget Band"
                      required
                      error={fieldErrors.budgetBand}
                    >
                      {(props) => (
                        <select
                          {...props}
                          value={formData.budgetBand}
                          onChange={(e) => setFormData({ ...formData, budgetBand: e.target.value })}
                        >
                          <option value="">Select budget...</option>
                          {BUDGET_BANDS.map((band) => (
                            <option key={band} value={band}>
                              {band}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <FormField
                      id="contact-timeline"
                      label="Target Timeline"
                      required
                      error={fieldErrors.timeline}
                    >
                      {(props) => (
                        <select
                          {...props}
                          value={formData.timeline}
                          onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                        >
                          <option value="">Select timeline...</option>
                          {TIMELINES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>
                  </div>

                  <FormField
                    id="contact-preferredContact"
                    label="Preferred Contact Method"
                    required
                    error={fieldErrors.preferredContact}
                  >
                    {(props) => (
                      <select
                        {...props}
                        value={formData.preferredContact}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            preferredContact: e.target.value as (typeof CONTACT_METHODS)[number],
                          })
                        }
                      >
                        {CONTACT_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    )}
                  </FormField>

                  <FormField
                    id="contact-projectDescription"
                    label="Project Description"
                    required
                    hint="Outline your problem, target users, and key deliverables."
                    error={fieldErrors.projectDescription}
                  >
                    {(props) => (
                      <textarea
                        {...props}
                        rows={5}
                        value={formData.projectDescription}
                        onChange={(e) =>
                          setFormData({ ...formData, projectDescription: e.target.value })
                        }
                        placeholder="Tell us what problem you want to solve..."
                      />
                    )}
                  </FormField>

                  <TurnstileWidget
                    onVerify={(token) =>
                      setFormData((prev) => ({ ...prev, turnstileToken: token }))
                    }
                  />

                  {serverError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] p-3.5 text-sm text-[var(--color-badge-err-fg)]"
                    >
                      {serverError}
                    </div>
                  )}

                  <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? 'Submitting Enquiry...' : 'Submit Project Enquiry'}
                  </Button>
                </form>
              )}
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
