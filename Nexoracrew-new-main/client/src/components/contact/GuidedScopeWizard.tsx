import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Mail,
  MessageCircle,
  RotateCcw,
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
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { apiUrl } from '@/utils/api';

type EstimateSnapshot = z.infer<typeof EstimateSnapshotSchema>;

interface WizardQuestion {
  id: string;
  label: string;
  type: 'single' | 'multi' | 'text';
  options?: string[];
  placeholder?: string;
  optional?: boolean;
}

const SERVICE_OPTIONS = [...SITE_CONFIG.services.map((s) => s.title), 'Custom Multi-Module Build'];

const FOLLOW_UP_QUESTIONS: Record<string, WizardQuestion[]> = {
  'Web & Mobile Development': [
    {
      id: 'platform_type',
      label: 'What kind of platform are you building?',
      type: 'multi',
      options: ['Web Application', 'Mobile App (Flutter)', 'Institutional Portal', 'SaaS MVP'],
    },
    {
      id: 'auth_scope',
      label: 'Does it need user accounts or an admin dashboard?',
      type: 'single',
      options: [
        'Yes — role-based auth & admin',
        'Basic login only',
        'No — public site',
        'Not sure',
      ],
    },
    {
      id: 'existing_assets',
      label: 'Do you already have designs or copy?',
      type: 'single',
      options: ['Figma & copy ready', 'Partially ready', 'Need full design & build'],
    },
  ],
  'AI Automation & Assistants': [
    {
      id: 'ai_workflows',
      label: 'Which workflows should the AI assist with?',
      type: 'multi',
      options: [
        'Lead Qualification Bot',
        'Customer Support Agent',
        'Document / PDF Extraction',
        'Internal Copilot',
      ],
    },
    {
      id: 'knowledge_source',
      label: 'What data or systems should it connect to?',
      type: 'text',
      placeholder: 'e.g., studio docs, product catalog, MongoDB records, or help articles...',
      optional: true,
    },
    {
      id: 'handoff',
      label: 'Where should qualified leads or outputs go?',
      type: 'single',
      options: ['MongoDB Admin Queue', 'Email Notification', 'Webhook / Custom API', 'Not decided'],
    },
  ],
  'Product & UI/UX Design': [
    {
      id: 'design_scope',
      label: 'Which design deliverables do you need?',
      type: 'multi',
      options: [
        'Design System / Tokens',
        'Interactive Figma Prototype',
        '3D Web Showcase',
        'Redesign Audit',
      ],
    },
    {
      id: 'dev_handoff',
      label: 'Should SynergyX engineer the frontend too?',
      type: 'single',
      options: ['Design + Code', 'Design specs only', 'Undecided'],
    },
  ],
  'Branding & Visual Identity': [
    {
      id: 'brand_deliverables',
      label: 'Which brand assets do you need?',
      type: 'multi',
      options: ['Logo & Color System', 'Event Identity Pack', 'Motion Teasers', 'Pitch Collateral'],
    },
    {
      id: 'brand_stage',
      label: 'Are you launching new or rebranding?',
      type: 'single',
      options: ['New venture / event', 'Refreshing existing brand'],
    },
  ],
  'SEO & Digital Growth': [
    {
      id: 'seo_focus',
      label: 'What areas need attention?',
      type: 'multi',
      options: [
        'Technical SEO & Schema',
        'Core Web Vitals / LCP',
        'Metadata & Sitemaps',
        'Content Strategy',
      ],
    },
    {
      id: 'current_site',
      label: 'Existing website URL (if any)',
      type: 'text',
      placeholder: 'https://...',
      optional: true,
    },
  ],
  'Cloud & Hosting Architecture': [
    {
      id: 'cloud_tasks',
      label: 'Which infrastructure capabilities are needed?',
      type: 'multi',
      options: [
        'Edge Frontend Deploy',
        'Node API & DB Hosting',
        'Backup & Monitoring',
        'Environment Hardening',
      ],
    },
    {
      id: 'stack_env',
      label: 'Preferred stack or provider notes',
      type: 'text',
      placeholder: 'e.g., Vercel, MongoDB Atlas, Cloudflare, Node.js...',
      optional: true,
    },
  ],
  'Network & Security Hardening': [
    {
      id: 'security_focus',
      label: 'What needs securing or auditing?',
      type: 'multi',
      options: [
        'API & Auth Hardening',
        'CORS / CSP / Headers',
        'Campus / Office LAN',
        'Role Permissions',
      ],
    },
    {
      id: 'environment_size',
      label: 'Approximate system scale',
      type: 'single',
      options: ['Single web portal', 'Multi-service app', 'Campus / office network'],
    },
  ],
  'Corporate & Event Print Media': [
    {
      id: 'print_items',
      label: 'What print collateral is required?',
      type: 'multi',
      options: [
        'Event Banners & Signage',
        'ID Badges & Lanyards',
        'Brochures & Folders',
        'Stationery',
      ],
    },
    {
      id: 'print_readiness',
      label: 'Are brand logos and copy ready?',
      type: 'single',
      options: ['Yes', 'Need design from scratch'],
    },
  ],
  'Custom Multi-Module Build': [
    {
      id: 'modules_mix',
      label: 'Which studio modules will work together?',
      type: 'multi',
      options: [
        'Web / Mobile App',
        'AI Assistant',
        'UI/UX & Brand',
        'Cloud & Security',
        'SEO Growth',
      ],
    },
    {
      id: 'custom_notes',
      label: 'Briefly summarize the core problem you want solved',
      type: 'text',
      placeholder: 'Outline key users, workflow goals, or integration priorities...',
    },
  ],
};

interface GuidedScopeWizardProps {
  initialService?: string;
  estimate?: EstimateSnapshot;
  onSubmitted: (referenceId: string) => void;
}

const TOTAL_STEPS = 4;

export const GuidedScopeWizard: React.FC<GuidedScopeWizardProps> = ({
  initialService = '',
  estimate,
  onSubmitted,
}) => {
  const [step, setStep] = useState(1);
  const [service, setService] = useState(
    SERVICE_OPTIONS.includes(initialService) ? initialService : ''
  );
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [budgetBand, setBudgetBand] = useState('');
  const [timeline, setTimeline] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [preferredContact, setPreferredContact] =
    useState<(typeof CONTACT_METHODS)[number]>('Email');
  const [extraNotes, setExtraNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const questions = useMemo(() => FOLLOW_UP_QUESTIONS[service] ?? [], [service]);
  const cleanWhatsapp = SITE_CONFIG.contact.whatsappNumber.replace(/[^\d]/g, '');

  const composedDescription = useMemo(() => {
    const lines: string[] = [`[Guided Scope Brief — ${service || 'Unselected'}]`];
    for (const q of questions) {
      const val = answers[q.id];
      const textVal = Array.isArray(val) ? val.join(', ') : (val ?? '').toString().trim();
      if (textVal) {
        lines.push(`${q.label}: ${textVal}`);
      }
    }
    if (extraNotes.trim()) {
      lines.push(`Additional Goals: ${extraNotes.trim()}`);
    }
    if (estimate) {
      lines.push(`Attached Estimate: ${estimate.summary}`);
    }
    return lines.join('\n');
  }, [answers, estimate, extraNotes, questions, service]);

  const validateCurrentStep = (targetStep: number): boolean => {
    const errs: string[] = [];
    if (targetStep === 1 && !service) {
      errs.push('Choose a service module to continue.');
    }
    if (targetStep === 2) {
      for (const q of questions) {
        const val = answers[q.id];
        if (q.type === 'multi' && (!Array.isArray(val) || val.length === 0)) {
          errs.push(`Please select at least one option for: ${q.label}`);
        } else if (q.type === 'single' && (typeof val !== 'string' || !val)) {
          errs.push(`Please choose an answer for: ${q.label}`);
        } else if (q.type === 'text' && !q.optional && (typeof val !== 'string' || !val.trim())) {
          errs.push(`Please complete: ${q.label}`);
        }
      }
    }
    if (targetStep === 3) {
      if (!budgetBand) errs.push('Please select an indicative budget band.');
      if (!timeline) errs.push('Please select a target timeline.');
    }
    setStepErrors(errs);
    return errs.length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const toggleMulti = (qId: string, option: string) => {
    setStepErrors([]);
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      return {
        ...prev,
        [qId]: existing.includes(option)
          ? existing.filter((item) => item !== option)
          : [...existing, option],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStepErrors([]);

    const payload = {
      fullName,
      email,
      phone,
      company,
      service,
      budgetBand,
      timeline,
      projectDescription: composedDescription,
      preferredContact,
      honeypot,
      turnstileToken,
      source: estimate ? ('estimator' as const) : ('contact_form' as const),
      estimateSnapshot: estimate,
    };

    const parsed = EnquirySchema.safeParse(payload);
    if (!parsed.success) {
      const errs = formatZodFieldErrors(parsed.error);
      setFieldErrors(errs);
      const firstKey = Object.keys(errs)[0];
      if (firstKey) {
        document.getElementById(`wizard-${firstKey}`)?.focus();
      }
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
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setStepErrors([result.error || 'Submission failed. Please verify your contact details.']);
        return;
      }
      onSubmitted(result.referenceId || 'LOGGED');
    } catch {
      setStepErrors([
        `Could not connect to the enquiry API. You can email your brief directly to ${SITE_CONFIG.contact.email}.`,
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setService('');
    setAnswers({});
    setBudgetBand('');
    setTimeline('');
    setExtraNotes('');
    setStepErrors([]);
    setFieldErrors({});
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);
  const mailtoHref = `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(
    `Guided Project Brief (${service || 'SynergyX'})`
  )}&body=${encodeURIComponent(
    `Name: ${fullName}\nEmail: ${email}\nBudget: ${budgetBand}\nTimeline: ${timeline}\n\n${composedDescription}`
  )}`;

  return (
    <div className="space-y-6">
      {/* Progress telemetry bar */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--color-fg-subtle)]">
            Step {step} of {TOTAL_STEPS}
          </span>
          <span className="text-[var(--color-accent-text)]">{progressPct}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-label="Guided scope wizard progress"
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-elevated)]"
        >
          <div
            className="h-full bg-[var(--color-accent)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {stepErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] p-3.5 text-sm text-[var(--color-badge-err-fg)] space-y-1"
        >
          {stepErrors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}

      {/* STEP 1: SERVICE */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
            Step 1 — Select Primary Module
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SERVICE_OPTIONS.map((option) => {
              const selected = service === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (service !== option) {
                      setService(option);
                      setAnswers({});
                    }
                    setStepErrors([]);
                  }}
                  className={`flex min-h-[52px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      selected
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                        : 'border-[var(--color-border-strong)] bg-[var(--color-surface)]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: TAILORED QUESTIONS */}
      {step === 2 && (
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
            Step 2 — Scope Parameters ({service})
          </p>
          {questions.map((q) => (
            <div key={q.id} className="space-y-2.5">
              <p className="text-sm font-semibold text-[var(--color-fg)]">
                {q.label}
                {q.optional && (
                  <span className="ml-1.5 text-xs font-normal text-[var(--color-fg-subtle)]">
                    (optional)
                  </span>
                )}
              </p>
              {q.type === 'text' ? (
                <textarea
                  rows={3}
                  value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                  onChange={(e) => {
                    setStepErrors([]);
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                  }}
                  placeholder={q.placeholder}
                  className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(q.options ?? []).map((opt) => {
                    const selected =
                      q.type === 'multi'
                        ? Array.isArray(answers[q.id]) && (answers[q.id] as string[]).includes(opt)
                        : answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          if (q.type === 'multi') {
                            toggleMulti(q.id, opt);
                          } else {
                            setStepErrors([]);
                            setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                          }
                        }}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            selected
                              ? 'text-[var(--color-accent-text)]'
                              : 'text-[var(--color-fg-subtle)]'
                          }`}
                        />
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* STEP 3: BUDGET & TIMELINE */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-3">
              Step 3 — Indicative Budget Band
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUDGET_BANDS.map((band) => {
                const selected = budgetBand === band;
                return (
                  <button
                    key={band}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setBudgetBand(band);
                      setStepErrors([]);
                    }}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        selected
                          ? 'text-[var(--color-accent-text)]'
                          : 'text-[var(--color-fg-subtle)]'
                      }`}
                    />
                    <span>{band}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-3">
              Target Timeline
            </p>
            <div className="flex flex-wrap gap-2.5">
              {TIMELINES.map((item) => {
                const selected = timeline === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setTimeline(item);
                      setStepErrors([]);
                    }}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        selected
                          ? 'text-[var(--color-accent-text)]'
                          : 'text-[var(--color-fg-subtle)]'
                      }`}
                    />
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: DETAILS & SUBMIT */}
      {step === 4 && (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="wizard-honeypot">Website</label>
            <input
              id="wizard-honeypot"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs text-[var(--color-fg-muted)] whitespace-pre-wrap">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-1.5">
              Compiled Scope Preview
            </p>
            {composedDescription}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="wizard-fullName" label="Full Name" required error={fieldErrors.fullName}>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              )}
            </FormField>

            <FormField id="wizard-email" label="Email Address" required error={fieldErrors.email}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                />
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField id="wizard-phone" label="Phone (Optional)" error={fieldErrors.phone}>
              {(props) => (
                <input
                  {...props}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                />
              )}
            </FormField>

            <FormField
              id="wizard-company"
              label="Organization (Optional)"
              error={fieldErrors.company}
            >
              {(props) => (
                <input
                  {...props}
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company / campus"
                />
              )}
            </FormField>

            <FormField
              id="wizard-preferredContact"
              label="Preferred Contact"
              required
              error={fieldErrors.preferredContact}
            >
              {(props) => (
                <select
                  {...props}
                  value={preferredContact}
                  onChange={(e) =>
                    setPreferredContact(e.target.value as (typeof CONTACT_METHODS)[number])
                  }
                >
                  {CONTACT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          </div>

          <FormField
            id="wizard-projectDescription"
            label="Extra Goals or Constraints (Optional)"
            error={fieldErrors.projectDescription}
          >
            {(props) => (
              <textarea
                {...props}
                rows={3}
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="Any specific links, deadlines, or technical requirements..."
              />
            )}
          </FormField>

          <TurnstileWidget onVerify={setTurnstileToken} />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-2">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--color-accent-text)]" /> Email Copy
              </a>
              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                    `Hi SynergyX!\n${composedDescription}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-fg-muted)] hover:border-[var(--color-status-live)] hover:text-[var(--color-fg)]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[var(--color-status-live)]" /> WhatsApp
                  Copy
                </a>
              )}
            </div>

            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Submitting Brief...' : 'Submit Guided Brief'}
            </Button>
          </div>
        </form>
      )}

      {/* Navigation bar */}
      <div className="flex items-center justify-between border-t border-[var(--color-divider)] pt-5">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStep((prev) => Math.max(1, prev - 1));
                setStepErrors([]);
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={resetWizard}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>

        {step < TOTAL_STEPS && (
          <Button variant="primary" size="md" onClick={handleNext}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};
