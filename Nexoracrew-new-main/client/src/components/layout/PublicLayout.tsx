import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const LazyNexoraConsultant = lazy(() =>
  import('@/components/chat/NexoraConsultant').then((m) => ({ default: m.NexoraConsultant }))
);

export const PublicLayout: React.FC = () => {
  const [mountChat, setMountChat] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setMountChat(true), 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-midnight text-offwhite">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {mountChat && (
        <Suspense fallback={null}>
          <LazyNexoraConsultant />
        </Suspense>
      )}
    </div>
  );
};
