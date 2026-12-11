import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Download, LogOut, Save } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  DEFAULT_PRICING_RULES,
  ENQUIRY_STATUSES,
  type PricingRules,
} from '@nexoracrew/shared';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { StatusPill } from '@/components/system/StatusPill';
import { apiUrl } from '@/utils/api';

interface OverviewCounts {
  totalEnquiries: number;
  newEnquiries: number;
  totalApplications: number;
  receivedApplications: number;
  totalEventRegistrations: number;
}

interface AdminEnquiry {
  _id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budgetBand: string;
  timeline: string;
  projectDescription: string;
  preferredContact: string;
  source: string;
  status: (typeof ENQUIRY_STATUSES)[number];
  notes?: string;
  createdAt: string;
}

interface AdminApplication {
  _id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  roleTitle: string;
  portfolioUrl?: string;
  coverNote: string;
  resumeFileKey?: string;
  resumeOriginalName?: string;
  status: (typeof APPLICATION_STATUSES)[number];
  notes?: string;
  createdAt: string;
}

type AdminTab = 'enquiries' | 'applications' | 'pricing' | 'stubs';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('enquiries');
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<OverviewCounts>({
    totalEnquiries: 0,
    newEnquiries: 0,
    totalApplications: 0,
    receivedApplications: 0,
    totalEventRegistrations: 0,
  });

  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<string>('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiry | null>(null);
  const [enquiryNotes, setEnquiryNotes] = useState('');

  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [appFilter, setAppFilter] = useState<string>('');
  const [selectedApp, setSelectedApp] = useState<AdminApplication | null>(null);
  const [appNotes, setAppNotes] = useState('');

  const [pricingRules, setPricingRules] = useState<PricingRules>(DEFAULT_PRICING_RULES);
  const [pricingSaved, setPricingSaved] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const meRes = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' });
      if (!meRes.ok) {
        navigate('/admin/login');
        return;
      }
      const meJson = (await meRes.json()) as { user?: { role?: string } };
      if (meJson.user?.role !== 'admin') {
        navigate('/admin/login');
        return;
      }

      const [ovRes, enqRes, appRes, prRes] = await Promise.all([
        fetch(apiUrl('/api/admin/overview'), { credentials: 'include' }),
        fetch(
          apiUrl(
            `/api/admin/enquiries${enquiryFilter ? `?status=${encodeURIComponent(enquiryFilter)}` : ''}`
          ),
          { credentials: 'include' }
        ),
        fetch(
          apiUrl(
            `/api/admin/applications${appFilter ? `?status=${encodeURIComponent(appFilter)}` : ''}`
          ),
          { credentials: 'include' }
        ),
        fetch(apiUrl('/api/pricing')),
      ]);

      if (ovRes.ok) {
        const ov = (await ovRes.json()) as { counts: OverviewCounts };
        setCounts(ov.counts);
      }
      if (enqRes.ok) {
        const eq = (await enqRes.json()) as { enquiries: AdminEnquiry[] };
        setEnquiries(eq.enquiries);
      }
      if (appRes.ok) {
        const ap = (await appRes.json()) as { applications: AdminApplication[] };
        setApplications(ap.applications);
      }
      if (prRes.ok) {
        const pr = (await prRes.json()) as { rules: PricingRules };
        setPricingRules(pr.rules);
      }
    } catch {
      navigate('/admin/login');
    } finally {
      setLoading(false);
    }
  }, [navigate, enquiryFilter, appFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleEnquiryUpdate = async (
    id: string,
    status: (typeof ENQUIRY_STATUSES)[number],
    notes: string
  ) => {
    const res = await fetch(apiUrl(`/api/admin/enquiries/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      const data = (await res.json()) as { enquiry: AdminEnquiry };
      setSelectedEnquiry(data.enquiry);
      await loadAll();
    }
  };

  const handleApplicationUpdate = async (
    id: string,
    status: (typeof APPLICATION_STATUSES)[number],
    notes: string
  ) => {
    const res = await fetch(apiUrl(`/api/admin/applications/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      const data = (await res.json()) as { application: AdminApplication };
      setSelectedApp(data.application);
      await loadAll();
    }
  };

  const handleSavePricing = async () => {
    setPricingSaved(null);
    const res = await fetch(apiUrl('/api/admin/pricing'), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ rules: pricingRules }),
    });
    if (res.ok) {
      setPricingSaved('Pricing configuration saved to MongoDB.');
    } else {
      setPricingSaved('Failed to save pricing rules.');
    }
  };

  const handleLogout = async () => {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' });
    navigate('/admin/login');
  };

  return (
    <>
      <SEOHead
        title="Admin Dashboard"
        description="Protected NexoraCrew studio admin MVP."
        path="/admin"
        noindex
      />
      <SectionWrapper
        index="ADMIN // MVP"
        eyebrow="Studio Operations"
        title="Admin Dashboard"
        subtitle="Real counts computed directly from MongoDB collections."
      >
        {loading ? (
          <p className="text-sm text-slate-copy">Loading admin workspace...</p>
        ) : (
          <div className="space-y-8">
            {/* Top actions & counts */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'enquiries', label: 'Enquiries' },
                    { id: 'applications', label: 'Job Applications' },
                    { id: 'pricing', label: 'Pricing Config' },
                    { id: 'stubs', label: 'Project & Content Modules' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold cursor-pointer ${
                      tab === item.id
                        ? 'border-electric-bright bg-electric text-white'
                        : 'border-white/10 bg-navy-surface text-slate-copy hover:text-offwhite'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </div>

            {/* Real DB metric cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Enquiries', value: counts.totalEnquiries },
                { label: 'New Enquiries', value: counts.newEnquiries },
                { label: 'Applications', value: counts.totalApplications },
                { label: 'New Applications', value: counts.receivedApplications },
                { label: 'Event Registrations', value: counts.totalEventRegistrations },
              ].map((m) => (
                <ModuleCard key={m.label}>
                  <p className="font-mono text-xs text-slate-muted">{m.label}</p>
                  <p className="type-h2 font-bold text-offwhite mt-1">{m.value}</p>
                </ModuleCard>
              ))}
            </div>

            {/* ENQUIRIES TAB */}
            {tab === 'enquiries' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-offwhite">Enquiries</h2>
                    <select
                      aria-label="Filter enquiries by status"
                      value={enquiryFilter}
                      onChange={(e) => setEnquiryFilter(e.target.value)}
                      className="rounded-lg border border-white/15 bg-navy-surface px-3 py-1.5 text-xs text-offwhite"
                    >
                      <option value="">All statuses</option>
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {enquiries.length === 0 ? (
                    <ModuleCard>
                      <p className="text-sm text-slate-copy">No enquiries recorded yet.</p>
                    </ModuleCard>
                  ) : (
                    <div className="space-y-3">
                      {enquiries.map((enq) => (
                        <button
                          key={enq._id}
                          type="button"
                          onClick={() => {
                            setSelectedEnquiry(enq);
                            setEnquiryNotes(enq.notes || '');
                          }}
                          className={`w-full text-left module-surface rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer ${
                            selectedEnquiry?._id === enq._id ? 'border-electric-bright' : ''
                          }`}
                        >
                          <div>
                            <p className="font-mono text-xs text-electric-bright">
                              {enq.referenceId}
                            </p>
                            <p className="font-semibold text-offwhite">
                              {enq.fullName} — {enq.service}
                            </p>
                            <p className="text-xs text-slate-muted">
                              {enq.email} • {enq.budgetBand}
                            </p>
                          </div>
                          <StatusPill
                            label={enq.status}
                            tone={enq.status === 'new' ? 'live' : 'active'}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <ModuleCard code="DETAIL">
                    {!selectedEnquiry ? (
                      <p className="text-sm text-slate-copy">
                        Select an enquiry to view details or update status.
                      </p>
                    ) : (
                      <div className="space-y-4 text-sm">
                        <div>
                          <p className="font-mono text-xs text-electric-bright">
                            {selectedEnquiry.referenceId}
                          </p>
                          <h3 className="font-bold text-offwhite text-base">
                            {selectedEnquiry.fullName}
                          </h3>
                          <p className="text-xs text-slate-copy">{selectedEnquiry.email}</p>
                          {selectedEnquiry.phone && (
                            <p className="text-xs text-slate-copy">{selectedEnquiry.phone}</p>
                          )}
                        </div>
                        <div className="rounded-lg border border-white/10 bg-midnight p-3 text-xs space-y-1">
                          <p>
                            <strong>Service:</strong> {selectedEnquiry.service}
                          </p>
                          <p>
                            <strong>Budget:</strong> {selectedEnquiry.budgetBand}
                          </p>
                          <p>
                            <strong>Timeline:</strong> {selectedEnquiry.timeline}
                          </p>
                          <p>
                            <strong>Contact via:</strong> {selectedEnquiry.preferredContact}
                          </p>
                          <p>
                            <strong>Source:</strong> {selectedEnquiry.source}
                          </p>
                        </div>
                        <p className="text-xs text-slate-copy whitespace-pre-wrap">
                          {selectedEnquiry.projectDescription}
                        </p>
                        <div>
                          <label
                            htmlFor="admin-enq-status"
                            className="block text-xs font-mono text-slate-muted mb-1"
                          >
                            Status
                          </label>
                          <select
                            id="admin-enq-status"
                            value={selectedEnquiry.status}
                            onChange={(e) =>
                              handleEnquiryUpdate(
                                selectedEnquiry._id,
                                e.target.value as (typeof ENQUIRY_STATUSES)[number],
                                enquiryNotes
                              )
                            }
                            className="w-full rounded-lg border border-white/15 bg-midnight px-3 py-2 text-xs text-offwhite"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="admin-enq-notes"
                            className="block text-xs font-mono text-slate-muted mb-1"
                          >
                            Internal Notes
                          </label>
                          <textarea
                            id="admin-enq-notes"
                            rows={3}
                            value={enquiryNotes}
                            onChange={(e) => setEnquiryNotes(e.target.value)}
                            className="w-full rounded-lg border border-white/15 bg-midnight p-2.5 text-xs text-offwhite"
                          />
                        </div>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() =>
                            handleEnquiryUpdate(
                              selectedEnquiry._id,
                              selectedEnquiry.status,
                              enquiryNotes
                            )
                          }
                        >
                          <Save className="h-3.5 w-3.5" /> Save Enquiry Changes
                        </Button>
                      </div>
                    )}
                  </ModuleCard>
                </div>
              </div>
            )}

            {/* APPLICATIONS TAB */}
            {tab === 'applications' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-offwhite">Job Applications</h2>
                    <select
                      aria-label="Filter applications by status"
                      value={appFilter}
                      onChange={(e) => setAppFilter(e.target.value)}
                      className="rounded-lg border border-white/15 bg-navy-surface px-3 py-1.5 text-xs text-offwhite"
                    >
                      <option value="">All statuses</option>
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  {applications.length === 0 ? (
                    <ModuleCard>
                      <p className="text-sm text-slate-copy">No job applications submitted yet.</p>
                    </ModuleCard>
                  ) : (
                    <div className="space-y-3">
                      {applications.map((app) => (
                        <button
                          key={app._id}
                          type="button"
                          onClick={() => {
                            setSelectedApp(app);
                            setAppNotes(app.notes || '');
                          }}
                          className="w-full text-left module-surface rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div>
                            <p className="font-mono text-xs text-electric-bright">
                              {app.referenceId}
                            </p>
                            <p className="font-semibold text-offwhite">
                              {app.fullName} — {app.roleTitle}
                            </p>
                            <p className="text-xs text-slate-muted">{app.email}</p>
                          </div>
                          <StatusPill label={app.status} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <ModuleCard code="APPLICANT DETAIL">
                  {!selectedApp ? (
                    <p className="text-sm text-slate-copy">
                      Select an application to inspect or download resume.
                    </p>
                  ) : (
                    <div className="space-y-4 text-sm">
                      <div>
                        <p className="font-mono text-xs text-electric-bright">
                          {selectedApp.referenceId}
                        </p>
                        <h3 className="font-bold text-offwhite">{selectedApp.fullName}</h3>
                        <p className="text-xs text-slate-copy">{selectedApp.roleTitle}</p>
                        <p className="text-xs text-slate-muted">
                          {selectedApp.email} • {selectedApp.phone}
                        </p>
                      </div>
                      <p className="text-xs text-slate-copy whitespace-pre-wrap">
                        {selectedApp.coverNote}
                      </p>
                      {selectedApp.resumeFileKey && (
                        <a
                          href={apiUrl(`/api/admin/applications/${selectedApp._id}/resume`)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-bright hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download Resume ({selectedApp.resumeOriginalName || 'file'})
                        </a>
                      )}
                      <div>
                        <label
                          htmlFor="admin-app-status"
                          className="block text-xs font-mono text-slate-muted mb-1"
                        >
                          Status
                        </label>
                        <select
                          id="admin-app-status"
                          value={selectedApp.status}
                          onChange={(e) =>
                            handleApplicationUpdate(
                              selectedApp._id,
                              e.target.value as (typeof APPLICATION_STATUSES)[number],
                              appNotes
                            )
                          }
                          className="w-full rounded-lg border border-white/15 bg-midnight px-3 py-2 text-xs text-offwhite"
                        >
                          {APPLICATION_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={3}
                        value={appNotes}
                        onChange={(e) => setAppNotes(e.target.value)}
                        placeholder="Reviewer notes..."
                        className="w-full rounded-lg border border-white/15 bg-midnight p-2.5 text-xs text-offwhite"
                      />
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() =>
                          handleApplicationUpdate(selectedApp._id, selectedApp.status, appNotes)
                        }
                      >
                        <Save className="h-3.5 w-3.5" /> Save Application
                      </Button>
                    </div>
                  )}
                </ModuleCard>
              </div>
            )}

            {/* PRICING CONFIG TAB */}
            {tab === 'pricing' && (
              <ModuleCard code="PRICING RULES" status="CONFIGURABLE">
                <div className="space-y-5 max-w-2xl">
                  <h2 className="text-lg font-bold text-offwhite">
                    Estimator Pricing Configuration (INR Base)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label htmlFor="pr-rate" className="block text-xs text-slate-muted mb-1">
                        INR per USD Conversion Rate
                      </label>
                      <input
                        id="pr-rate"
                        type="number"
                        value={pricingRules.inrPerUsd}
                        onChange={(e) =>
                          setPricingRules({
                            ...pricingRules,
                            inrPerUsd: Number(e.target.value) || 85,
                          })
                        }
                        className="w-full rounded-lg border border-white/15 bg-midnight px-3 py-2 text-offwhite"
                      />
                    </div>
                    <div>
                      <label htmlFor="pr-page-min" className="block text-xs text-slate-muted mb-1">
                        Additional Page Min (INR)
                      </label>
                      <input
                        id="pr-page-min"
                        type="number"
                        value={pricingRules.perAdditionalPage.min}
                        onChange={(e) =>
                          setPricingRules({
                            ...pricingRules,
                            perAdditionalPage: {
                              ...pricingRules.perAdditionalPage,
                              min: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full rounded-lg border border-white/15 bg-midnight px-3 py-2 text-offwhite"
                      />
                    </div>
                  </div>
                  {pricingSaved && <p className="text-xs text-emerald-300">{pricingSaved}</p>}
                  <Button onClick={handleSavePricing}>
                    <Save className="h-4 w-4" /> Save Pricing Rules
                  </Button>
                </div>
              </ModuleCard>
            )}

            {/* HONEST STUBS TAB */}
            {tab === 'stubs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ModuleCard code="ADMIN // PROJECTS" status="NOT YET BUILT" statusTone="neutral">
                  <h2 className="type-h3 font-bold text-offwhite mb-2">Project Updates Manager</h2>
                  <p className="text-sm text-slate-copy">
                    Not yet built in MVP. Future CRUD management for case studies and client portal
                    milestones.
                  </p>
                </ModuleCard>
                <ModuleCard code="ADMIN // CONTENT" status="NOT YET BUILT" statusTone="neutral">
                  <h2 className="type-h3 font-bold text-offwhite mb-2">
                    Blog &amp; Community Posts Editor
                  </h2>
                  <p className="text-sm text-slate-copy">
                    Not yet built in MVP. Seeded articles and events currently load from MongoDB
                    collections.
                  </p>
                </ModuleCard>
              </div>
            )}
          </div>
        )}
      </SectionWrapper>
    </>
  );
};
