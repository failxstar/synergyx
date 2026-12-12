import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, CheckCircle2 } from 'lucide-react';
import { EventRegistrationSchema, formatZodFieldErrors } from '@synergyx/shared';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { Modal } from '@/components/system/Modal';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

interface CommunityEventItem {
  slug: string;
  title: string;
  dateLabel: string;
  location: string;
  status: 'upcoming' | 'past';
  description: string;
}

interface ArticleItem {
  slug: string;
  title: string;
  publishedDate: string;
  category: string;
  summary: string;
  content: string[];
}

const FALLBACK_EVENTS: CommunityEventItem[] = [
  {
    slug: 'synergyx-builder-cohort',
    title: 'SynergyX AI & Web Builder Cohort',
    dateLabel: 'Open Intake',
    location: 'JJ College Incubation Centre & Hybrid',
    status: 'upcoming',
    description:
      'Hands-on engineering workshops, full-stack sprints, and technical mentorship for student builders.',
  },
  {
    slug: 'synergyx-launch-event-2025',
    title: 'SynergyX Launch Event',
    dateLabel: 'Dec 20, 2025 (Completed)',
    location: 'JJ College Auditorium',
    status: 'past',
    description: 'Official campus launch showcase introducing SynergyX and partner collaborations.',
  },
];

const FALLBACK_ARTICLES: ArticleItem[] = [
  {
    slug: 'rise-of-ai-in-web-dev',
    title: 'The Rise of AI in Web Dev',
    publishedDate: 'Oct 12, 2025',
    category: 'Engineering',
    summary: 'Combining typed TypeScript/React frontends with grounded server-side AI workflows.',
    content: [
      'Applied AI works best when paired with deterministic validation, clear domain boundaries, and server-side key management.',
    ],
  },
];

export const CommunityPage: React.FC = () => {
  const [events, setEvents] = useState<CommunityEventItem[]>(FALLBACK_EVENTS);
  const [articles, setArticles] = useState<ArticleItem[]>(FALLBACK_ARTICLES);
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);
  const [registerEvent, setRegisterEvent] = useState<CommunityEventItem | null>(null);

  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    organization: '',
    role: '',
    honeypot: '',
    turnstileToken: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [regError, setRegError] = useState<string | null>(null);
  const [regRef, setRegRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(apiUrl('/api/community'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { events?: CommunityEventItem[]; articles?: ArticleItem[] } | null) => {
        if (data?.events && data.events.length > 0) setEvents(data.events);
        if (data?.articles && data.articles.length > 0) setArticles(data.articles);
      })
      .catch(() => {
        // Keep fallback store offline
      });
  }, []);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerEvent) return;
    setRegError(null);

    const parsed = EventRegistrationSchema.safeParse({
      ...regForm,
      eventId: registerEvent.slug,
    });
    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch(apiUrl('/api/community/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as {
        referenceId?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setRegError(data.error || 'Registration failed.');
        return;
      }

      setRegRef(data.referenceId || 'CONFIRMED');
    } catch {
      setRegError('Unable to reach registration endpoint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Community & Events"
        description="Technical articles, student workshops, and event registrations from SynergyX."
        path="/community"
      />
      <SectionWrapper
        eyebrow="Community & Learning"
        title="Workshops, studio notes, and builder sprints."
        subtitle="Explore articles written by our crew and register for upcoming cohorts."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Studio Notes &amp; Articles
            </h2>
            {articles.map((article) => (
              <ModuleCard key={article.slug} code={article.category} interactive>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--color-fg-subtle)] mb-1">
                      {article.publishedDate}
                    </p>
                    <h3 className="type-h3 font-bold text-[var(--color-fg)]">{article.title}</h3>
                    <p className="text-sm text-[var(--color-fg-muted)] mt-1">{article.summary}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveArticle(article)}
                    className="shrink-0"
                  >
                    Read Article
                  </Button>
                </div>
              </ModuleCard>
            ))}
          </div>

          <div className="space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Events &amp; Cohorts
            </h2>
            {events.map((ev) => (
              <ModuleCard
                key={ev.slug}
                code={ev.dateLabel}
                status={ev.status === 'upcoming' ? 'OPEN' : 'PAST'}
                statusTone={ev.status === 'upcoming' ? 'live' : 'neutral'}
              >
                <h3 className="text-lg font-bold text-[var(--color-fg)]">{ev.title}</h3>
                <p className="text-xs text-[var(--color-fg-subtle)] mt-1">{ev.location}</p>
                <p className="text-sm text-[var(--color-fg-muted)] mt-3 leading-relaxed">
                  {ev.description}
                </p>
                {ev.status === 'upcoming' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => {
                      setRegRef(null);
                      setRegError(null);
                      setFieldErrors({});
                      setRegisterEvent(ev);
                    }}
                  >
                    Register for Event
                  </Button>
                )}
              </ModuleCard>
            ))}
          </div>
        </div>
      </SectionWrapper>

      <Modal
        open={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title || ''}
      >
        {activeArticle && (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[var(--color-accent-text)]">
              {activeArticle.category} ({activeArticle.publishedDate})
            </p>
            {activeArticle.content.map((p, idx) => (
              <p
                key={idx}
                className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed"
              >
                {p}
              </p>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(registerEvent)}
        onClose={() => setRegisterEvent(null)}
        title={registerEvent ? `Register: ${registerEvent.title}` : 'Register'}
      >
        {regRef ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-[var(--color-status-live)] mx-auto" />
            <p className="text-base font-bold text-[var(--color-fg)]">Registration Confirmed</p>
            <p className="font-mono text-sm text-[var(--color-accent-text)]">{regRef}</p>
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
            <div className="hidden" aria-hidden="true">
              <input
                tabIndex={-1}
                autoComplete="off"
                value={regForm.honeypot}
                onChange={(e) => setRegForm({ ...regForm, honeypot: e.target.value })}
              />
            </div>

            <FormField id="ev-fullName" label="Full Name" required error={fieldErrors.fullName}>
              {(props) => (
                <input
                  {...props}
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                />
              )}
            </FormField>

            <FormField id="ev-email" label="Email" required error={fieldErrors.email}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
              )}
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField id="ev-org" label="College / Organization">
                {(props) => (
                  <input
                    {...props}
                    value={regForm.organization}
                    onChange={(e) => setRegForm({ ...regForm, organization: e.target.value })}
                  />
                )}
              </FormField>
              <FormField id="ev-role" label="Role / Discipline">
                {(props) => (
                  <input
                    {...props}
                    placeholder="Developer, Designer..."
                    value={regForm.role}
                    onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                  />
                )}
              </FormField>
            </div>

            <TurnstileWidget
              onVerify={(token) => setRegForm((prev) => ({ ...prev, turnstileToken: token }))}
            />

            {regError && <p className="text-sm text-[var(--color-accent-warm)]">{regError}</p>}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Confirm Registration'}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
};
