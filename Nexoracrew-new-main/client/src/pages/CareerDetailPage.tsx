import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CareerApplicationSchema, formatZodFieldErrors } from '@synergyx/shared';
import { SITE_CONFIG } from '@/config/site';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';
import { NotFoundPage } from './NotFoundPage';

export const CareerDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const role = SITE_CONFIG.careers.find((c) => c.slug === slug);

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    coverNote: '',
    honeypot: '',
    turnstileToken: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  if (!role) return <NotFoundPage />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = CareerApplicationSchema.safeParse({
      ...formState,
      roleSlug: role.slug,
      roleTitle: role.title,
    });

    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    if (resumeFile && resumeFile.size > 5 * 1024 * 1024) {
      setFieldErrors({ resume: 'Resume file must be 5 MB or smaller.' });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const body = new FormData();
      body.append('fullName', parsed.data.fullName);
      body.append('email', parsed.data.email);
      body.append('phone', parsed.data.phone);
      body.append('roleSlug', parsed.data.roleSlug);
      body.append('roleTitle', parsed.data.roleTitle);
      body.append('portfolioUrl', parsed.data.portfolioUrl || '');
      body.append('coverNote', parsed.data.coverNote);
      body.append('honeypot', parsed.data.honeypot || '');
      body.append('turnstileToken', parsed.data.turnstileToken || '');
      if (resumeFile) {
        body.append('resume', resumeFile);
      }

      const res = await fetch(apiUrl('/api/careers/apply'), { method: 'POST', body });
      const data = (await res.json()) as {
        referenceId?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(data.error || 'Could not submit application.');
        return;
      }

      setReferenceId(data.referenceId || 'LOGGED');
    } catch {
      setServerError('Unable to reach application server. Try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead title={role.title} description={role.summary} path={`/careers/${role.slug}`} />
      <SectionWrapper
        eyebrow={`${role.type} (${role.location})`}
        title={role.title}
        subtitle={role.summary}
      >
        <div className="mb-8">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Open Tracks
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <ModuleCard variant="none">
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Responsibilities</h2>
              <ul className="space-y-2.5 text-sm text-[var(--color-fg-muted)]">
                {role.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>
            <ModuleCard variant="none">
              <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-3">Requirements</h2>
              <ul className="space-y-2.5 text-sm text-[var(--color-fg-muted)]">
                {role.requirements.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--color-accent-warm)] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </ModuleCard>
          </div>

          <ModuleCard code="Application Form" status="Open" statusTone="live">
            {referenceId ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-[var(--color-status-live)] mx-auto" />
                <h2 className="type-h3 font-bold text-[var(--color-fg)]">Application Submitted</h2>
                <p className="text-sm text-[var(--color-fg-muted)]">Tracking reference:</p>
                <p className="inline-block rounded-lg border border-[var(--color-badge-active-bd)] bg-[var(--color-bg)] px-4 py-2 font-mono font-bold text-[var(--color-accent-text)]">
                  {referenceId}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="hidden" aria-hidden="true">
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.honeypot}
                    onChange={(e) => setFormState({ ...formState, honeypot: e.target.value })}
                  />
                </div>

                <FormField
                  id="app-fullName"
                  label="Full Name"
                  required
                  error={fieldErrors.fullName}
                >
                  {(props) => (
                    <input
                      {...props}
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                    />
                  )}
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="app-email" label="Email" required error={fieldErrors.email}>
                    {(props) => (
                      <input
                        {...props}
                        type="email"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      />
                    )}
                  </FormField>
                  <FormField id="app-phone" label="Phone" required error={fieldErrors.phone}>
                    {(props) => (
                      <input
                        {...props}
                        type="tel"
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      />
                    )}
                  </FormField>
                </div>

                <FormField
                  id="app-portfolioUrl"
                  label="Portfolio / GitHub URL (Optional)"
                  error={fieldErrors.portfolioUrl}
                >
                  {(props) => (
                    <input
                      {...props}
                      type="url"
                      placeholder="https://..."
                      value={formState.portfolioUrl}
                      onChange={(e) => setFormState({ ...formState, portfolioUrl: e.target.value })}
                    />
                  )}
                </FormField>

                <FormField
                  id="app-resume"
                  label="Resume (PDF, DOC, DOCX — max 5 MB)"
                  error={fieldErrors.resume}
                >
                  {(props) => (
                    <input
                      {...props}
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                    />
                  )}
                </FormField>

                <FormField
                  id="app-coverNote"
                  label="Why this track?"
                  required
                  error={fieldErrors.coverNote}
                >
                  {(props) => (
                    <textarea
                      {...props}
                      rows={4}
                      value={formState.coverNote}
                      onChange={(e) => setFormState({ ...formState, coverNote: e.target.value })}
                      placeholder="Share relevant projects or skills..."
                    />
                  )}
                </FormField>

                <TurnstileWidget
                  onVerify={(token) => setFormState((prev) => ({ ...prev, turnstileToken: token }))}
                />

                {serverError && (
                  <p role="alert" className="text-sm text-[var(--color-accent-warm)]">
                    {serverError}
                  </p>
                )}

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? 'Uploading Application...' : 'Submit Application'}
                </Button>
              </form>
            )}
          </ModuleCard>
        </div>
      </SectionWrapper>
    </>
  );
};
