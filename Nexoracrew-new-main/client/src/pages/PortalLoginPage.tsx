import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Lock } from 'lucide-react';
import { Button } from '@/components/system/Button';
import { FormField } from '@/components/system/FormField';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

export const PortalLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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

  return (
    <>
      <SEOHead
        title="Client Portal Login"
        description="Sign in to the NexoraCrew Client Portal scaffold."
        path="/portal/login"
        noindex
      />
      <SectionWrapper
        index="PORTAL // SCAFFOLD"
        eyebrow="Client Workspace (Scaffold)"
        title="Client Portal Login"
        subtitle="Protected preview scaffold for future milestone, deliverable, approval, and document tracking."
      >
        <div className="max-w-md">
          <ModuleCard code="AUTH" status="SCAFFOLD" statusTone="neutral">
            <form onSubmit={handleLogin} className="space-y-4">
              <FormField id="portal-email" label="Client Email" required>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                )}
              </FormField>
              <FormField id="portal-password" label="Password" required>
                {(props) => (
                  <input
                    {...props}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}
              </FormField>
              {error && <p className="text-sm text-red-300">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                <Lock className="h-4 w-4" />
                {loading ? 'Signing in...' : 'Sign In to Portal'}
              </Button>
            </form>
          </ModuleCard>
        </div>
      </SectionWrapper>
    </>
  );
};
