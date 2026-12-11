import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock } from 'lucide-react';
import { AdminLoginSchema, formatZodFieldErrors } from '@nexoracrew/shared';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = AdminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: string; user?: { role?: string } };
      if (!res.ok) {
        setServerError(data.error || 'Invalid credentials.');
        return;
      }
      if (data.user?.role !== 'admin') {
        setServerError('Admin role required.');
        return;
      }
      navigate('/admin');
    } catch {
      setServerError('Could not connect to authentication endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Admin Login"
        description="NexoraCrew protected studio admin login."
        path="/admin/login"
        noindex
      />
      <SectionWrapper
        index="ADMIN // AUTH"
        eyebrow="Protected Area"
        title="Studio Admin Sign In"
        subtitle="Authenticate using your seeded admin account to manage enquiries, applications, and estimator pricing rules."
      >
        <div className="max-w-md">
          <ModuleCard code="CREDENTIALS" status="HTTPONLY JWT">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FormField id="admin-email" label="Admin Email" required error={fieldErrors.email}>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                )}
              </FormField>

              <FormField id="admin-password" label="Password" required error={fieldErrors.password}>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}
              </FormField>

              {serverError && (
                <p role="alert" className="text-sm text-red-300">
                  {serverError}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                <Lock className="h-4 w-4" />
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>
          </ModuleCard>
        </div>
      </SectionWrapper>
    </>
  );
};
