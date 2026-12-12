import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertCircle, ArrowRight } from 'lucide-react';
import {
  calculateEstimate,
  DEFAULT_PRICING_RULES,
  type EstimatorInput,
  type PricingRules,
} from '@synergyx/shared';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

export const EstimatorPage: React.FC = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<PricingRules>(DEFAULT_PRICING_RULES);

  const [input, setInput] = useState<EstimatorInput>({
    websiteType: 'corporate',
    pages: 6,
    designComplexity: 'custom_interactive',
    integrationsCount: 2,
    authentication: false,
    adminDashboard: false,
    ecommerce: false,
    aiFunctionality: 'none',
    maintenance: 'none',
    currency: 'INR',
  });

  useEffect(() => {
    fetch(apiUrl('/api/pricing'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { rules?: PricingRules } | null) => {
        if (data?.rules) setRules(data.rules);
      })
      .catch(() => {
        // Retain DEFAULT_PRICING_RULES offline
      });
  }, []);

  const estimate = useMemo(() => calculateEstimate(input, rules), [input, rules]);

  const formatMoney = (amount: number) =>
    input.currency === 'INR'
      ? `₹${amount.toLocaleString('en-IN')}`
      : `$${amount.toLocaleString('en-US')}`;

  const handleRequestQuote = () => {
    const summary = `${input.websiteType.replace('_', ' ')} (${input.pages} pages, ${input.designComplexity.replace('_', ' ')}): ${formatMoney(estimate.minTotal)}–${formatMoney(estimate.maxTotal)}`;
    navigate('/contact?service=Web%20%26%20Mobile%20Development', {
      state: {
        estimate: {
          minTotal: estimate.minTotal,
          maxTotal: estimate.maxTotal,
          monthlyMin: estimate.monthlyMin,
          monthlyMax: estimate.monthlyMax,
          currency: estimate.currency,
          summary,
          breakdown: estimate.breakdown,
        },
      },
    });
  };

  return (
    <>
      <SEOHead
        title="Project Cost Estimator"
        description="Calculate an indicative budget range for web apps, AI automation, design systems, and integrations."
        path="/estimator"
      />
      <SectionWrapper
        index="CALC // 01"
        eyebrow="Scope & Budget Estimator"
        title="Calculate an indicative build range."
        subtitle="Configure project modules below to preview an itemized indicative breakdown before requesting a formal quotation."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-6">
            <ModuleCard code="CONFIGURATION">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="est-type"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    Project / Website Type
                  </label>
                  <select
                    id="est-type"
                    value={input.websiteType}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        websiteType: e.target.value as EstimatorInput['websiteType'],
                      })
                    }
                    className="w-full rounded-xl border border-slate-900/18 bg-white px-3.5 py-2.5 text-sm text-offwhite"
                  >
                    <option value="landing">Landing / Campaign Site</option>
                    <option value="corporate">Multi-Page Studio / Business Site</option>
                    <option value="saas_app">Custom Web App / SaaS Portal</option>
                    <option value="ecommerce">E-Commerce Storefront</option>
                    <option value="custom_ai">AI-First Product Platform</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="est-design"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    Design Complexity
                  </label>
                  <select
                    id="est-design"
                    value={input.designComplexity}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        designComplexity: e.target.value as EstimatorInput['designComplexity'],
                      })
                    }
                    className="w-full rounded-xl border border-slate-900/18 bg-white px-3.5 py-2.5 text-sm text-offwhite"
                  >
                    <option value="clean_modular">Clean Modular System (1.0x)</option>
                    <option value="custom_interactive">
                      Custom Interactive &amp; Motion (1.25x)
                    </option>
                    <option value="flagship_3d">Flagship 3D / Bespoke Experience (1.5x)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="est-pages"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    Estimated Pages / Screens:{' '}
                    <strong className="text-offwhite">{input.pages}</strong>
                  </label>
                  <input
                    id="est-pages"
                    type="range"
                    min={1}
                    max={40}
                    value={input.pages}
                    onChange={(e) => setInput({ ...input, pages: Number(e.target.value) })}
                    className="w-full accent-electric"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-integrations"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    External Integrations (APIs, Payment, CRM):{' '}
                    <strong className="text-offwhite">{input.integrationsCount}</strong>
                  </label>
                  <input
                    id="est-integrations"
                    type="range"
                    min={0}
                    max={10}
                    value={input.integrationsCount}
                    onChange={(e) =>
                      setInput({ ...input, integrationsCount: Number(e.target.value) })
                    }
                    className="w-full accent-electric"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-ai"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    AI Functionality
                  </label>
                  <select
                    id="est-ai"
                    value={input.aiFunctionality}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        aiFunctionality: e.target.value as EstimatorInput['aiFunctionality'],
                      })
                    }
                    className="w-full rounded-xl border border-slate-900/18 bg-white px-3.5 py-2.5 text-sm text-offwhite"
                  >
                    <option value="none">None</option>
                    <option value="assistant">Grounded AI Chat Assistant</option>
                    <option value="custom_workflow">Custom Multi-Step AI Workflow</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="est-maint"
                    className="block text-sm font-medium text-slate-copy mb-2"
                  >
                    Ongoing Maintenance Plan
                  </label>
                  <select
                    id="est-maint"
                    value={input.maintenance}
                    onChange={(e) =>
                      setInput({
                        ...input,
                        maintenance: e.target.value as EstimatorInput['maintenance'],
                      })
                    }
                    className="w-full rounded-xl border border-slate-900/18 bg-white px-3.5 py-2.5 text-sm text-offwhite"
                  >
                    <option value="none">None (Handover Only)</option>
                    <option value="monthly_standard">Monthly Standard Care</option>
                    <option value="monthly_priority">Monthly Priority Support</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-900/10 pt-5">
                {[
                  { key: 'authentication' as const, label: 'Authentication & Roles' },
                  { key: 'adminDashboard' as const, label: 'Admin Dashboard' },
                  { key: 'ecommerce' as const, label: 'E-Commerce Checkout' },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-center gap-3 rounded-xl border border-slate-900/12 bg-midnight px-4 py-3 text-sm text-offwhite cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={input[toggle.key]}
                      onChange={(e) => setInput({ ...input, [toggle.key]: e.target.checked })}
                      className="h-4 w-4 accent-electric"
                    />
                    <span>{toggle.label}</span>
                  </label>
                ))}
              </div>
            </ModuleCard>
          </div>

          {/* Output */}
          <div className="space-y-5">
            <ModuleCard code="ESTIMATE" status="INDICATIVE" statusTone="beta">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-muted">DISPLAY CURRENCY</span>
                <div className="inline-flex rounded-lg border border-slate-900/15 bg-midnight p-0.5 text-xs">
                  {(['INR', 'USD'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setInput({ ...input, currency: curr })}
                      className={`rounded-md px-2.5 py-1 font-mono cursor-pointer ${
                        input.currency === curr ? 'bg-electric text-white' : 'text-slate-copy'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs font-mono uppercase tracking-wider text-slate-muted">
                Estimated Build Range
              </p>
              <p className="type-h2 font-bold text-offwhite mt-1">
                {formatMoney(estimate.minTotal)} – {formatMoney(estimate.maxTotal)}
              </p>

              {estimate.monthlyMax > 0 && (
                <p className="text-xs text-electric-bright mt-1">
                  + {formatMoney(estimate.monthlyMin)}–{formatMoney(estimate.monthlyMax)} / month
                  maintenance
                </p>
              )}

              <div className="my-4 rounded-xl border border-amber-700/25 bg-amber-50 p-3 flex items-start gap-2 text-xs text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{estimate.disclaimer} Final pricing follows a formal technical review.</span>
              </div>

              <div className="space-y-2 border-t border-slate-900/10 pt-4 text-xs">
                <p className="font-mono uppercase tracking-wider text-slate-muted mb-2">
                  Breakdown
                </p>
                {estimate.breakdown.map((line) => (
                  <div
                    key={line.label}
                    className="flex items-start justify-between gap-3 text-slate-copy"
                  >
                    <span>{line.label}</span>
                    <span className="font-mono text-offwhite shrink-0">
                      {formatMoney(line.min)}–{formatMoney(line.max)}
                    </span>
                  </div>
                ))}
              </div>

              <Button className="mt-6 w-full" size="lg" onClick={handleRequestQuote}>
                Request Formal Quotation
                <ArrowRight className="h-4 w-4" />
              </Button>
            </ModuleCard>
          </div>
        </div>
      </SectionWrapper>
    </>
  );
};
