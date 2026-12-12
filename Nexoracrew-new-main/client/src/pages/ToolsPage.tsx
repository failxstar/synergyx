import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Braces,
  Calculator,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  QrCode,
  SearchCheck,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { analyzePasswordStrength, auditSeoHtml, formatAndValidateJson } from '@synergyx/shared';
import { Button, ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

type ToolTab = 'qr' | 'password' | 'json' | 'seo';

const SAMPLE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SynergyX Example Landing Page</title>
    <meta name="description" content="An independent digital innovation studio building modern web apps and AI systems." />
    <link rel="canonical" href="https://synergyx.example.com/" />
    <meta property="og:title" content="SynergyX Example" />
    <meta property="og:description" content="Studio overview" />
  </head>
  <body>
    <h1>We Engineer What's Next</h1>
    <img src="/hero.webp" alt="SynergyX architecture diagram" />
  </body>
</html>`;

export const ToolsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTab>('qr');

  // 1. QR Code Generator state
  const [qrText, setQrText] = useState('https://synergyx.example.com');
  const [qrFg, setQrFg] = useState('#12212E');
  const [qrBg, setQrBg] = useState('#FFFFFF');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  useEffect(() => {
    const content = qrText.trim() || ' ';
    QRCode.toDataURL(content, {
      width: 320,
      margin: 2,
      color: { dark: qrFg, light: qrBg },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));

    QRCode.toString(content, {
      type: 'svg',
      margin: 2,
      color: { dark: qrFg, light: qrBg },
    })
      .then(setQrSvg)
      .catch(() => setQrSvg(''));
  }, [qrText, qrFg, qrBg]);

  const downloadBlob = (href: string, filename: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    downloadBlob(url, 'synergyx-qr.svg');
    URL.revokeObjectURL(url);
  };

  // 2. Password Strength Checker state (strictly client-side)
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const passwordResult = useMemo(() => analyzePasswordStrength(passwordInput), [passwordInput]);

  // 3. JSON Formatter & Validator state
  const [jsonInput, setJsonInput] = useState(
    '{\n  "studio": "SynergyX",\n  "modules": ["Web", "AI", "Design"]\n}'
  );
  const [jsonMode, setJsonMode] = useState<2 | 4 | 'minify'>(2);
  const [copiedJson, setCopiedJson] = useState(false);
  const jsonResult = useMemo(
    () => formatAndValidateJson(jsonInput, jsonMode),
    [jsonInput, jsonMode]
  );

  // 4. SEO Checklist + HTML Audit state
  const [seoHtml, setSeoHtml] = useState(SAMPLE_HTML);
  const [manualChecks, setManualChecks] = useState<Record<string, boolean>>({
    sitemap: true,
    robots: true,
    lcp: false,
    schema: false,
  });
  const seoResult = useMemo(() => auditSeoHtml(seoHtml), [seoHtml]);

  return (
    <>
      <SEOHead
        title="Developer Tools"
        description="Free browser-based utilities from SynergyX: QR Code Generator, Password Strength Checker, JSON Formatter, and HTML SEO Checker."
        path="/tools"
      />
      <SectionWrapper
        eyebrow="Studio Utilities"
        title="Four client-side developer utilities."
        subtitle="Everything on this page runs locally inside your browser—nothing you paste or type is sent to a server."
      >
        <div
          role="tablist"
          aria-label="Developer utilities"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
        >
          {[
            { id: 'qr' as const, label: 'QR Code Generator', icon: QrCode },
            { id: 'password' as const, label: 'Password Checker', icon: ShieldCheck },
            { id: 'json' as const, label: 'JSON Formatter', icon: Braces },
            { id: 'seo' as const, label: 'SEO HTML Audit', icon: SearchCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-4 text-left text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-white' : 'text-[var(--color-accent-text)]'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. QR CODE GENERATOR */}
        {activeTab === 'qr' && (
          <ModuleCard code="QR Generator" status="Client-Side" statusTone="live">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <h2 className="type-h3 font-bold text-[var(--color-fg)]">QR Code Generator</h2>
                <p className="text-sm text-[var(--color-fg-muted)]">
                  Encode URLs, Wi-Fi payloads, or contact text and export crisp PNG or vector SVG
                  files.
                </p>
                <div>
                  <label
                    htmlFor="qr-content"
                    className="block text-sm font-medium text-[var(--color-fg)] mb-1.5"
                  >
                    Target URL or Text
                  </label>
                  <textarea
                    id="qr-content"
                    rows={3}
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-fg)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="qr-fg"
                      className="block text-xs font-medium text-[var(--color-fg-subtle)] mb-1"
                    >
                      Foreground
                    </label>
                    <input
                      id="qr-fg"
                      type="color"
                      value={qrFg}
                      onChange={(e) => setQrFg(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-1 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="qr-bg"
                      className="block text-xs font-medium text-[var(--color-fg-subtle)] mb-1"
                    >
                      Background
                    </label>
                    <input
                      id="qr-bg"
                      type="color"
                      value={qrBg}
                      onChange={(e) => setQrBg(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-1 cursor-pointer"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    variant="primary"
                    disabled={!qrDataUrl}
                    onClick={() => downloadBlob(qrDataUrl, 'synergyx-qr.png')}
                  >
                    <Download className="h-4 w-4" /> Download PNG
                  </Button>
                  <Button variant="secondary" disabled={!qrSvg} onClick={handleDownloadSvg}>
                    <Download className="h-4 w-4" /> Download SVG
                  </Button>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-8">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Generated QR code preview"
                    width={240}
                    height={240}
                    className="rounded-xl border border-[var(--color-border)] bg-white"
                  />
                ) : (
                  <p className="text-sm text-[var(--color-fg-subtle)]">
                    Enter content above to generate a preview.
                  </p>
                )}
              </div>
            </div>
          </ModuleCard>
        )}

        {/* 2. PASSWORD STRENGTH CHECKER */}
        {activeTab === 'password' && (
          <ModuleCard code="Password Analyzer" status="Local Only" statusTone="live">
            <div className="max-w-2xl space-y-5">
              <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                Password Strength Checker
              </h2>
              <p className="text-sm text-[var(--color-fg-muted)]">
                Evaluated strictly in browser memory—your password never leaves this device.
              </p>

              <div className="relative">
                <label
                  htmlFor="pw-check-input"
                  className="block text-sm font-medium text-[var(--color-fg)] mb-1.5"
                >
                  Test Password
                </label>
                <div className="relative">
                  <input
                    id="pw-check-input"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Type a password to evaluate..."
                    className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] py-3 pl-4 pr-12 text-sm text-[var(--color-fg)]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    Strength:{' '}
                    <strong className="text-[var(--color-fg)]">{passwordResult.rating}</strong>
                  </span>
                  <span className="text-xs font-medium text-[var(--color-accent-text)]">
                    {passwordResult.score}/100 score, ~{passwordResult.entropyBits} bits entropy
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--color-surface-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-accent)] transition-all duration-300"
                    style={{ width: `${passwordResult.score}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                {[
                  { ok: passwordResult.checks.minLength, label: '12+ characters' },
                  { ok: passwordResult.checks.hasUppercase, label: 'Uppercase letter (A–Z)' },
                  { ok: passwordResult.checks.hasLowercase, label: 'Lowercase letter (a–z)' },
                  { ok: passwordResult.checks.hasNumber, label: 'Numeric digit (0–9)' },
                  { ok: passwordResult.checks.hasSymbol, label: 'Special symbol (!@#...)' },
                  {
                    ok: passwordResult.checks.noCommonPattern,
                    label: 'No common/sequential patterns',
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="flex items-center gap-2 text-[var(--color-fg-muted)]"
                  >
                    {c.ok ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--color-status-live)] shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[var(--color-fg-subtle)] shrink-0" />
                    )}
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>

              {passwordResult.feedback.length > 0 && (
                <ul className="space-y-1 text-xs text-[var(--color-badge-warn-fg)] border-t border-[var(--color-divider)] pt-3">
                  {passwordResult.feedback.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
            </div>
          </ModuleCard>
        )}

        {/* 3. JSON FORMATTER & VALIDATOR */}
        {activeTab === 'json' && (
          <ModuleCard code="JSON Formatter" status="Client-Side" statusTone="live">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                    JSON Formatter &amp; Validator
                  </h2>
                  <p className="text-sm text-[var(--color-fg-muted)]">
                    Validate syntax with exact line/column error locations and format or minify
                    output.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { mode: 2 as const, label: '2 Spaces' },
                    { mode: 4 as const, label: '4 Spaces' },
                    { mode: 'minify' as const, label: 'Minify' },
                  ].map((opt) => (
                    <button
                      key={String(opt.mode)}
                      type="button"
                      onClick={() => setJsonMode(opt.mode)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        jsonMode === opt.mode
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="json-raw"
                    className="block text-xs font-semibold text-[var(--color-fg-subtle)] mb-1.5"
                  >
                    RAW INPUT
                  </label>
                  <textarea
                    id="json-raw"
                    rows={12}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-3.5 font-mono text-xs text-[var(--color-fg)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[var(--color-fg-subtle)]">
                      VALIDATED OUTPUT
                    </span>
                    {jsonResult.valid && jsonResult.formatted && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(jsonResult.formatted || '');
                          setCopiedJson(true);
                          window.setTimeout(() => setCopiedJson(false), 1500);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[var(--color-accent-text)] hover:underline cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedJson ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  {jsonResult.valid ? (
                    <pre className="h-[270px] overflow-auto rounded-xl border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] p-3.5 font-mono text-xs text-[var(--color-badge-live-fg)]">
                      {jsonResult.formatted}
                    </pre>
                  ) : (
                    <div
                      role="alert"
                      className="h-[270px] rounded-xl border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] p-4 font-mono text-xs text-[var(--color-badge-err-fg)] space-y-2"
                    >
                      <p className="font-bold">Invalid JSON</p>
                      <p>{jsonResult.error}</p>
                      {jsonResult.line !== undefined && (
                        <p>
                          Location: Line {jsonResult.line}, Column {jsonResult.column ?? 1}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {jsonResult.valid && jsonResult.stats && (
                <p className="text-xs text-[var(--color-fg-subtle)]">
                  Valid {jsonResult.stats.topLevelType}, {jsonResult.stats.keyCount} keys,{' '}
                  {jsonResult.stats.bytes} bytes
                </p>
              )}
            </div>
          </ModuleCard>
        )}

        {/* 4. SEO CHECKLIST & LOCAL HTML AUDIT */}
        {activeTab === 'seo' && (
          <ModuleCard code="SEO Audit" status="Client-Side" statusTone="live">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                  Local HTML Meta &amp; Tag Audit
                </h2>
                <p className="text-sm text-[var(--color-fg-muted)]">
                  Paste raw HTML markup below to audit title, meta description, canonical, Open
                  Graph, headings, and image alt tags offline.
                </p>
                <label htmlFor="seo-html-input" className="sr-only">
                  HTML snippet to audit
                </label>
                <textarea
                  id="seo-html-input"
                  rows={12}
                  value={seoHtml}
                  onChange={(e) => setSeoHtml(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-3.5 font-mono text-xs text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <span className="text-sm font-semibold text-[var(--color-fg)]">
                    On-Page HTML Score
                  </span>
                  <span className="text-lg font-bold text-[var(--color-accent-text)]">
                    {seoResult.score}%
                  </span>
                </div>

                <div className="space-y-2.5">
                  {seoResult.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 flex items-start gap-2.5"
                    >
                      {item.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-status-live)] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--color-accent-warm)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-[var(--color-fg)]">{item.label}</p>
                        <p className="text-xs text-[var(--color-fg-subtle)]">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[var(--color-divider)] pt-3">
                  <p className="text-xs font-semibold uppercase text-[var(--color-fg-subtle)] mb-2">
                    Deployment Checklist
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { id: 'sitemap', label: 'XML sitemap published (/sitemap.xml)' },
                      { id: 'robots', label: 'robots.txt allows public routes' },
                      { id: 'lcp', label: 'Mobile LCP verified < 2.5s' },
                      { id: 'schema', label: 'JSON-LD Organization/Service present' },
                    ].map((chk) => (
                      <label
                        key={chk.id}
                        className="flex items-center gap-2 text-[var(--color-fg-muted)] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(manualChecks[chk.id])}
                          onChange={(e) =>
                            setManualChecks({ ...manualChecks, [chk.id]: e.target.checked })
                          }
                          className="accent-[var(--color-accent)]"
                        />
                        <span>{chk.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ModuleCard>
        )}

        <div className="mt-10 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-fg)]">
              Looking for budget scoping?
            </h2>
            <p className="text-sm text-[var(--color-fg-muted)]">
              Try the interactive Project Cost Estimator.
            </p>
          </div>
          <ButtonLink to="/estimator" variant="secondary">
            <Calculator className="h-4 w-4" /> Open Cost Estimator
          </ButtonLink>
        </div>
      </SectionWrapper>
    </>
  );
};
