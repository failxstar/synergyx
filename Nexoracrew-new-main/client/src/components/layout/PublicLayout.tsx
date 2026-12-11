import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const LazySynergyXConsultant = lazy(() =>
  import('@/components/chat/SynergyXConsultant').then((m) => ({ default: m.SynergyXConsultant }))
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
          <LazySynergyXConsultant />
        </Suspense>
      )}
    </div>
  );
};
