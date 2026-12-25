import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  Lock,
  Moon,
  PackageCheck,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { AdminLoginSchema } from '@synergyx/shared';
import { BrandMark } from '@/components/layout/Navbar';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { SEOHead } from '@/components/system/SEOHead';
import { SITE_CONFIG } from '@/config/site';
import { useTheme } from '@/context/ThemeContext';
import { apiUrl } from '@/utils/api';

const WORKSPACE_AREAS = [
  { label: 'Project Milestones', Icon: Flag },
  { label: 'Deliverable Tracking', Icon: PackageCheck },
  { label: 'Client Approvals', Icon: CheckCheck },
];

/** The brand mark enlarged: three connected points inside slowly drifting outlines. */
const WorkspaceFigure: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 400 300" className="sx-portal-figure w-full max-w-md">
    <g className="sx-portal-drift">
      <rect x="92" y="42" width="216" height="216" rx="28" transform="rotate(12 200 150)" />
    </g>
    <g className="sx-portal-drift sx-portal-drift-slow">
      <rect x="104" y="54" width="192" height="192" rx="96" />
    </g>
    <path className="sx-portal-plane" d="M92 92 308 92 200 244Z" />
    <path className="sx-portal-flow" d="M92 92H308L200 244Z" />
    <circle className="sx-portal-node" cx="92" cy="92" r="13" />
    <circle className="sx-portal-node" cx="308" cy="92" r="13" />
    <circle className="sx-portal-node sx-portal-node-warm" cx="200" cy="244" r="13" />
  </svg>
);

export const PortalLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    // Same schema the server applies, so problems are reported beside the field.
    const parsed = AdminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const next: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        next[issue.path[0] as 'email' | 'password'] ??= issue.message;
      }
      setFieldErrors(next);
      document.getElementById(next.email ? 'portal-email' : 'portal-password')?.focus();
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      navigate('/portal');
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-surface)] text-[var(--color-fg)]">
      <SEOHead
        title="Client Portal Login"
        description="Sign in to the INSYRAA Client Portal."
        path="/portal/login"
        noindex
      />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-2 sm:px-6">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2.5">
          <BrandMark />
          <span className="font-display text-lg font-bold tracking-tight">
            {SITE_CONFIG.brand.displayName}
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>
              Back<span className="max-[359px]:sr-only"> to Website</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)]"
          >
            <ThemeIcon aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main
        id="main-content"
        className="grid flex-1 md:grid-cols-[2fr_3fr] lg:grid-cols-[53fr_47fr]"
      >
        <section className="flex items-center justify-center px-5 py-10 sm:px-8 md:order-2 md:py-8">
          <div className="sx-portal-enter w-full max-w-sm">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
              <Lock aria-hidden="true" className="h-5 w-5" />
            </span>
            <h1 className="font-display mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back.
            </h1>
            <p className="mt-2 text-[var(--color-fg-muted)]">
              Sign in to access your client workspace.
            </p>

            <form noValidate onSubmit={handleLogin} className="mt-8 space-y-5">
              <FormField id="portal-email" label="Client Email" error={fieldErrors.email} required>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    autoComplete="username"
                    inputMode="email"
                    aria-required="true"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((current) => ({ ...current, email: undefined }));
                    }}
                  />
                )}
              </FormField>
              <FormField
                id="portal-password"
                label="Password"
                error={fieldErrors.password}
                required
              >
                {(props) => (
                  <div className="relative">
                    <input
                      {...props}
                      className={`${props.className} pr-12`}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      aria-required="true"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors((current) => ({ ...current, password: undefined }));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((shown) => !shown)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-xl text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                )}
              </FormField>
              {error && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] p-3 text-sm font-medium text-[var(--color-accent-warm)]"
                >
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
                ) : (
                  <Lock aria-hidden="true" className="h-4 w-4" />
                )}
                {loading ? 'Signing in...' : 'Sign In to Portal'}
              </Button>
            </form>

            <p className="mt-6 flex items-center justify-center gap-2 border-t border-[var(--color-divider)] pt-5 text-sm text-[var(--color-fg-muted)]">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[var(--color-accent-text)]" />
              Your workspace is protected.
            </p>
          </div>
        </section>

        <aside
          aria-label="About the client workspace"
          className="sx-portal-panel flex flex-col justify-center gap-6 px-5 py-10 sm:px-8 md:order-1 md:py-8 lg:px-14"
        >
          <div className="mx-auto w-full max-w-lg">
            <p className="font-display text-3xl leading-tight font-bold tracking-tight lg:text-4xl 2xl:text-5xl">
              Your projects. Your progress.{' '}
              <span className="text-[var(--color-accent-text)]">One workspace.</span>
            </p>
            <p className="mt-4 max-w-[48ch] text-[var(--color-fg-muted)]">
              Access your dedicated workspace to follow project milestones, review deliverables,
              manage approvals and stay connected with the INSYRAA team.
            </p>
          </div>
          <div className="mx-auto hidden w-full max-w-lg md:block">
            <WorkspaceFigure />
          </div>
          <ul className="mx-auto flex w-full max-w-lg flex-wrap gap-2">
            {WORKSPACE_AREAS.map(({ label, Icon }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm"
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-[var(--color-accent-text)]" />
                {label}
              </li>
            ))}
          </ul>
        </aside>
      </main>
    </div>
  );
};
