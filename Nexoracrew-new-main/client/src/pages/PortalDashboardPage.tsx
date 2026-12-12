import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { apiUrl } from '@/utils/api';

interface PortalOverviewResponse {
  scaffold: boolean;
  note: string;
  projects: Array<{ _id: string; title: string; code: string; stage: string; status: string }>;
  supportedModels: string[];
}

export const PortalDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<PortalOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiUrl('/api/portal/overview'), { credentials: 'include' })
      .then((res) => {
        if (res.status === 401) {
          navigate('/portal/login');
          return null;
        }
        return res.json();
      })
      .then((json: PortalOverviewResponse | null) => {
        if (json) setData(json);
      })
      .catch(() => navigate('/portal/login'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' });
    navigate('/portal/login');
  };

  return (
    <>
      <SEOHead
        title="Client Portal"
        description="SynergyX Client Portal scaffold."
        path="/portal"
        noindex
      />
      <SectionWrapper
        index="PORTAL // DASHBOARD"
        eyebrow="Protected Scaffold"
        title="Client Project Workspace"
        subtitle="Phase 1 scaffold: authenticated shell, empty state, and backend schema models ready for Phase 2 build-out."
      >
        {loading ? (
          <p className="text-sm text-slate-copy">Checking session...</p>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </div>

            <ModuleCard code="WORKSPACE" status="EMPTY STATE" statusTone="neutral">
              <h2 className="type-h3 font-bold text-offwhite mb-2">
                No active client projects assigned
              </h2>
              <p className="text-sm text-slate-copy mb-4">{data?.note}</p>
              <div className="rounded-xl border border-slate-900/12 bg-midnight p-4 text-xs text-slate-copy">
                <p className="font-mono uppercase text-electric-bright mb-2">
                  Phase 2 Backend Models Ready
                </p>
                <p>{data?.supportedModels.join(' • ')}</p>
              </div>
            </ModuleCard>
          </div>
        )}
      </SectionWrapper>
    </>
  );
};
