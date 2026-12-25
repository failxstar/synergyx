import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { isAnalyticsHost } from '@/utils/analytics';
import { HomePage } from '@/pages/HomePage';

const ServicesPage = lazy(() =>
  import('@/pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('@/pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const WorkPage = lazy(() => import('@/pages/WorkPage').then((m) => ({ default: m.WorkPage })));
const WorkDetailPage = lazy(() =>
  import('@/pages/WorkDetailPage').then((m) => ({ default: m.WorkDetailPage }))
);
const ProcessPage = lazy(() =>
  import('@/pages/ProcessPage').then((m) => ({ default: m.ProcessPage }))
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ToolsPage = lazy(() => import('@/pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPage = lazy(() =>
  import('@/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() => import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const FaqPage = lazy(() => import('@/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PortalLoginPage = lazy(() =>
  import('@/pages/PortalLoginPage').then((m) => ({ default: m.PortalLoginPage }))
);
const PortalDashboardPage = lazy(() =>
  import('@/pages/PortalDashboardPage').then((m) => ({ default: m.PortalDashboardPage }))
);
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const DevSystemPage = lazy(() =>
  import('@/pages/DevSystemPage').then((m) => ({ default: m.DevSystemPage }))
);

const ScrollToLocation: React.FC = () => {
  const { pathname, hash } = useLocation();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const pathChanged = prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    if (hash) {
      const targetId = hash.slice(1);
      const scroll = () => {
        const target = document.getElementById(targetId);
        target?.scrollIntoView({ behavior: 'auto' });
        return Boolean(target);
      };
      if (scroll()) return;
      const observer = new MutationObserver(() => {
        if (scroll()) observer.disconnect();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const timer = window.setTimeout(() => observer.disconnect(), 5000);
      return () => {
        window.clearTimeout(timer);
        observer.disconnect();
      };
    }
    if (pathChanged) {
      window.scrollTo(0, 0);
    }
    return undefined;
  }, [pathname, hash]);
  return null;
};

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-widest text-slate-muted">
    Compiling route...
  </div>
);

const ENABLE_DEV_SYSTEM = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEV_SYSTEM === 'true';

export const App: React.FC = () => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    if (isAnalyticsHost()) setAnalyticsEnabled(true);
  }, []);

  return (
    <HelmetProvider>
      {analyticsEnabled && <Analytics />}
      <ScrollToLocation />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* The portal sign-in has its own header, so it sits outside the public layout. */}
          <Route path="/portal/login" element={<PortalLoginPage />} />
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServiceDetailPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/work/:slug" element={<WorkDetailPage />} />
            <Route path="/process" element={<ProcessPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/portal" element={<PortalDashboardPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/admin-login" element={<Navigate to="/admin/login" replace />} />
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />
            <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            {ENABLE_DEV_SYSTEM && <Route path="/dev/system" element={<DevSystemPage />} />}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </HelmetProvider>
  );
};

export default App;
