import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  LogOut,
  Mail,
  MessageCircle,
  Save,
  Search,
} from 'lucide-react';
import {
  APPLICATION_STATUSES,
  DEFAULT_PRICING_RULES,
  ENQUIRY_STATUSES,
  type PricingRules,
} from '@synergyx/shared';
import { DetailDrawer } from '@/components/admin/DetailDrawer';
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
type SortOrder = 'newest' | 'oldest' | 'name';

function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(formulaSafe) ? `"${formulaSafe.replace(/"/g, '""')}"` : formulaSafe;
}

function triggerCsvDownload(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [headers.join(','), ...rows.map((row) => row.map(sanitizeCsvCell).join(','))];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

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
  const [enquiryQuery, setEnquiryQuery] = useState('');
  const [enquirySort, setEnquirySort] = useState<SortOrder>('newest');
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiry | null>(null);
  const [enquiryNotes, setEnquiryNotes] = useState('');

  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [appFilter, setAppFilter] = useState<string>('');
  const [appQuery, setAppQuery] = useState('');
  const [appSort, setAppSort] = useState<SortOrder>('newest');
  const [selectedApp, setSelectedApp] = useState<AdminApplication | null>(null);
  const [appNotes, setAppNotes] = useState('');

  const [pricingRules, setPricingRules] = useState<PricingRules>(DEFAULT_PRICING_RULES);
  const [pricingSaved, setPricingSaved] = useState<string | null>(null);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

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

  const visibleEnquiries = useMemo(() => {
    const q = enquiryQuery.trim().toLowerCase();
    const filtered = q
      ? enquiries.filter((item) =>
          [item.referenceId, item.fullName, item.email, item.service, item.company || '']
            .join(' ')
            .toLowerCase()
            .includes(q)
        )
      : enquiries;
    const sorted = [...filtered];
    if (enquirySort === 'oldest') {
      sorted.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    } else if (enquirySort === 'name') {
      sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
    } else {
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return sorted;
  }, [enquiries, enquiryQuery, enquirySort]);

  const visibleApplications = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    const filtered = q
      ? applications.filter((item) =>
          [item.referenceId, item.fullName, item.email, item.roleTitle]
            .join(' ')
            .toLowerCase()
            .includes(q)
        )
      : applications;
    const sorted = [...filtered];
    if (appSort === 'oldest') {
      sorted.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    } else if (appSort === 'name') {
      sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
    } else {
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return sorted;
  }, [applications, appQuery, appSort]);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      window.setTimeout(() => setCopiedValue(null), 1500);
    } catch {
      setCopiedValue(null);
    }
  };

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

  const whatsappReplyHref = (phone?: string, name?: string, service?: string) => {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) return '';
    const target = digits.length === 10 ? `91${digits}` : digits;
    const text = `Hi ${name || ''}, thanks for reaching out to SynergyX regarding ${service || 'your project'}.`;
    return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      <SEOHead
        title="Admin Dashboard"
        description="Protected SynergyX studio admin MVP."
        path="/admin"
        noindex
      />
      <SectionWrapper
        index="ADMIN // WORKSPACE"
        eyebrow="Studio Operations"
        title="Admin Dashboard"
        subtitle="Real counts computed directly from MongoDB collections, searchable inbox controls, and slide-over review drawers."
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
                    className={`sx-chamfer-sm border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      tab === item.id
                        ? 'border-electric bg-electric text-white'
                        : 'border-slate-900/12 bg-navy-surface text-slate-copy hover:text-offwhite'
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

            {/* Chamfered KPI cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                {
                  label: 'Total Enquiries',
                  value: counts.totalEnquiries,
                  accent: 'border-t-electric-bright',
                },
                {
                  label: 'New Enquiries',
                  value: counts.newEnquiries,
                  accent: 'border-t-cyan-telemetry',
                },
                {
                  label: 'Applications',
                  value: counts.totalApplications,
                  accent: 'border-t-violet-accent',
                },
                {
                  label: 'New Applications',
                  value: counts.receivedApplications,
                  accent: 'border-t-status-live',
                },
                {
                  label: 'Event Registrations',
                  value: counts.totalEventRegistrations,
                  accent: 'border-t-amber-600',
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`sx-chamfer border border-slate-900/12 border-t-2 ${m.accent} bg-navy-surface p-5`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted">
                    {m.label}
                  </p>
                  <p className="type-h2 font-bold tabular-nums text-offwhite mt-1.5">{m.value}</p>
                </div>
              ))}
            </div>

            {/* ENQUIRIES TAB */}
            {tab === 'enquiries' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-electric" />
                    <input
                      type="search"
                      value={enquiryQuery}
                      onChange={(e) => setEnquiryQuery(e.target.value)}
                      placeholder="Search by ref ID, name, email, service..."
                      aria-label="Search enquiries"
                      className="w-full rounded-xl border border-slate-900/18 bg-white py-2 pl-9 pr-3 text-sm text-offwhite placeholder:text-slate-muted focus:border-electric focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Filter enquiries by status"
                      value={enquiryFilter}
                      onChange={(e) => setEnquiryFilter(e.target.value)}
                      className="rounded-xl border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
                    >
                      <option value="">All statuses</option>
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Sort enquiries"
                      value={enquirySort}
                      onChange={(e) => setEnquirySort(e.target.value as SortOrder)}
                      className="rounded-xl border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="name">Name (A–Z)</option>
                    </select>

                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={visibleEnquiries.length === 0}
                      onClick={() =>
                        triggerCsvDownload(
                          `synergyx-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
                          [
                            'referenceId',
                            'createdAt',
                            'fullName',
                            'email',
                            'phone',
                            'company',
                            'service',
                            'budgetBand',
                            'timeline',
                            'status',
                            'source',
                          ],
                          visibleEnquiries.map((e) => [
                            e.referenceId,
                            e.createdAt,
                            e.fullName,
                            e.email,
                            e.phone || '',
                            e.company || '',
                            e.service,
                            e.budgetBand,
                            e.timeline,
                            e.status,
                            e.source,
                          ])
                        )
                      }
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-electric" /> Export CSV
                    </Button>
                  </div>
                </div>

                {visibleEnquiries.length === 0 ? (
                  <ModuleCard code="INBOX // EMPTY">
                    <p className="text-sm text-slate-copy">
                      No enquiries match the active search or status filter.
                    </p>
                  </ModuleCard>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {visibleEnquiries.map((enq) => (
                      <button
                        key={enq._id}
                        type="button"
                        onClick={() => {
                          setSelectedEnquiry(enq);
                          setEnquiryNotes(enq.notes || '');
                        }}
                        className={`sx-chamfer w-full text-left border p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          selectedEnquiry?._id === enq._id
                            ? 'border-electric bg-electric/8'
                            : 'border-slate-900/12 bg-navy-surface hover:border-electric/45'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-electric">{enq.referenceId}</p>
                          <p className="font-semibold text-offwhite truncate">
                            {enq.fullName} — {enq.service}
                          </p>
                          <p className="text-xs text-slate-muted truncate">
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
            )}

            {/* APPLICATIONS TAB */}
            {tab === 'applications' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-electric" />
                    <input
                      type="search"
                      value={appQuery}
                      onChange={(e) => setAppQuery(e.target.value)}
                      placeholder="Search applications by name, email, role..."
                      aria-label="Search applications"
                      className="w-full rounded-xl border border-slate-900/18 bg-white py-2 pl-9 pr-3 text-sm text-offwhite placeholder:text-slate-muted focus:border-electric focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Filter applications by status"
                      value={appFilter}
                      onChange={(e) => setAppFilter(e.target.value)}
                      className="rounded-xl border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
                    >
                      <option value="">All statuses</option>
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Sort applications"
                      value={appSort}
                      onChange={(e) => setAppSort(e.target.value as SortOrder)}
                      className="rounded-xl border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="name">Name (A–Z)</option>
                    </select>

                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={visibleApplications.length === 0}
                      onClick={() =>
                        triggerCsvDownload(
                          `synergyx-applications-${new Date().toISOString().slice(0, 10)}.csv`,
                          [
                            'referenceId',
                            'createdAt',
                            'fullName',
                            'email',
                            'phone',
                            'roleTitle',
                            'status',
                          ],
                          visibleApplications.map((a) => [
                            a.referenceId,
                            a.createdAt,
                            a.fullName,
                            a.email,
                            a.phone,
                            a.roleTitle,
                            a.status,
                          ])
                        )
                      }
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-electric" /> Export CSV
                    </Button>
                  </div>
                </div>

                {visibleApplications.length === 0 ? (
                  <ModuleCard code="APPLICATIONS // EMPTY">
                    <p className="text-sm text-slate-copy">
                      No job applications match your filters.
                    </p>
                  </ModuleCard>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {visibleApplications.map((app) => (
                      <button
                        key={app._id}
                        type="button"
                        onClick={() => {
                          setSelectedApp(app);
                          setAppNotes(app.notes || '');
                        }}
                        className={`sx-chamfer w-full text-left border p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          selectedApp?._id === app._id
                            ? 'border-electric bg-electric/8'
                            : 'border-slate-900/12 bg-navy-surface hover:border-electric/45'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-electric">{app.referenceId}</p>
                          <p className="font-semibold text-offwhite truncate">
                            {app.fullName} — {app.roleTitle}
                          </p>
                          <p className="text-xs text-slate-muted truncate">{app.email}</p>
                        </div>
                        <StatusPill label={app.status} />
                      </button>
                    ))}
                  </div>
                )}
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
                        className="w-full rounded-lg border border-slate-900/18 bg-white px-3 py-2 text-offwhite focus:border-electric focus:outline-none"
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
                        className="w-full rounded-lg border border-slate-900/18 bg-white px-3 py-2 text-offwhite focus:border-electric focus:outline-none"
                      />
                    </div>
                  </div>
                  {pricingSaved && <p className="text-xs text-emerald-800">{pricingSaved}</p>}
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

      {/* ENQUIRY SLIDE-OVER DRAWER */}
      <DetailDrawer
        open={Boolean(selectedEnquiry)}
        onClose={() => setSelectedEnquiry(null)}
        title={selectedEnquiry?.fullName || ''}
        subtitle={selectedEnquiry?.referenceId}
        badge={
          selectedEnquiry && (
            <StatusPill
              label={selectedEnquiry.status}
              tone={selectedEnquiry.status === 'new' ? 'live' : 'active'}
            />
          )
        }
      >
        {selectedEnquiry && (
          <>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Email</dt>
                <dd className="mt-1 text-offwhite break-all">{selectedEnquiry.email}</dd>
              </div>
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Phone</dt>
                <dd className="mt-1 text-offwhite">{selectedEnquiry.phone || '—'}</dd>
              </div>
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Service</dt>
                <dd className="mt-1 text-offwhite">{selectedEnquiry.service}</dd>
              </div>
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Budget &amp; Timeline</dt>
                <dd className="mt-1 text-offwhite">
                  {selectedEnquiry.budgetBand} • {selectedEnquiry.timeline}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-900/12 bg-midnight p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted mb-2">
                Project Description ({selectedEnquiry.source})
              </p>
              <p className="text-xs text-slate-copy whitespace-pre-wrap leading-relaxed">
                {selectedEnquiry.projectDescription}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopy(selectedEnquiry.email)}
              >
                {copiedValue === selectedEnquiry.email ? (
                  <Check className="h-3.5 w-3.5 text-status-live" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedValue === selectedEnquiry.email ? 'Copied Email' : 'Copy Email'}
              </Button>
              <a
                href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(
                  `Re: ${selectedEnquiry.referenceId} — ${selectedEnquiry.service}`
                )}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3 py-2 text-xs text-offwhite hover:border-electric/50"
              >
                <Mail className="h-3.5 w-3.5 text-electric" /> Email Reply
              </a>
              {whatsappReplyHref(
                selectedEnquiry.phone,
                selectedEnquiry.fullName,
                selectedEnquiry.service
              ) && (
                <a
                  href={whatsappReplyHref(
                    selectedEnquiry.phone,
                    selectedEnquiry.fullName,
                    selectedEnquiry.service
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              )}
            </div>

            <div className="space-y-4 border-t border-slate-900/10 pt-4">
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
                  className="w-full rounded-lg border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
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
                  className="w-full rounded-lg border border-slate-900/18 bg-white p-2.5 text-xs text-offwhite"
                />
              </div>
              <Button
                size="sm"
                className="w-full"
                onClick={() =>
                  handleEnquiryUpdate(selectedEnquiry._id, selectedEnquiry.status, enquiryNotes)
                }
              >
                <Save className="h-3.5 w-3.5" /> Save Enquiry Changes
              </Button>
            </div>
          </>
        )}
      </DetailDrawer>

      {/* JOB APPLICATION SLIDE-OVER DRAWER */}
      <DetailDrawer
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.fullName || ''}
        subtitle={selectedApp?.referenceId}
        badge={selectedApp && <StatusPill label={selectedApp.status} />}
      >
        {selectedApp && (
          <>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Role</dt>
                <dd className="mt-1 text-offwhite">{selectedApp.roleTitle}</dd>
              </div>
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-3">
                <dt className="font-mono uppercase text-slate-muted">Contact</dt>
                <dd className="mt-1 text-offwhite break-all">
                  {selectedApp.email} • {selectedApp.phone}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-900/12 bg-midnight p-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-muted mb-2">
                Cover Note
              </p>
              <p className="text-xs text-slate-copy whitespace-pre-wrap leading-relaxed">
                {selectedApp.coverNote}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedApp.resumeFileKey && (
                <a
                  href={apiUrl(`/api/admin/applications/${selectedApp._id}/resume`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-electric/35 bg-electric/10 px-3 py-2 text-xs font-semibold text-offwhite hover:bg-electric/18"
                >
                  <Download className="h-3.5 w-3.5 text-electric" />
                  Download Resume ({selectedApp.resumeOriginalName || 'file'})
                </a>
              )}
              <Button variant="secondary" size="sm" onClick={() => handleCopy(selectedApp.email)}>
                <Copy className="h-3.5 w-3.5" />
                {copiedValue === selectedApp.email ? 'Copied' : 'Copy Email'}
              </Button>
            </div>

            <div className="space-y-4 border-t border-slate-900/10 pt-4">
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
                  className="w-full rounded-lg border border-slate-900/18 bg-white px-3 py-2 text-xs text-offwhite"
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
                className="w-full rounded-lg border border-slate-900/18 bg-white p-2.5 text-xs text-offwhite"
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
          </>
        )}
      </DetailDrawer>
    </>
  );
};
