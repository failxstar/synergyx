import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, Outlet } from 'react-router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const LazySynergyXConsultant = lazy(() =>
  import('@/components/chat/SynergyXConsultant').then((m) => ({ default: m.SynergyXConsultant }))
);
const LazyCommandPalette = lazy(() =>
  import('@/components/system/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);

export const PublicLayout: React.FC = () => {
  const [mountChat, setMountChat] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    const activateChat = () => setMountChat(true);
    window.addEventListener('pointerdown', activateChat, { passive: true, once: true });
    window.addEventListener('scroll', activateChat, { passive: true, once: true });
    const timer = window.setTimeout(activateChat, 2000);
    return () => {
      window.removeEventListener('pointerdown', activateChat);
      window.removeEventListener('scroll', activateChat);
      window.clearTimeout(timer);
    };
  }, []);

  // Global Cmd+K / Ctrl+K shortcut & custom trigger from Navbar
  useEffect(() => {
    const onOpenEvent = () => setPaletteOpen(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('insyraa:open-palette', onOpenEvent);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('insyraa:open-palette', onOpenEvent);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  const { pathname, key } = useLocation();
  const firstLoad = key === 'default';

  // GPU-composited scroll progress telemetry hairline
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    if (window.scrollY > 1) {
      updateProgress();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-midnight text-offwhite">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--color-accent)] via-[var(--color-accent-text)] to-[var(--color-accent-warm)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="public-main flex-1">
        <div key={pathname} className={firstLoad ? undefined : 'sx-page-in'}>
          <Outlet />
        </div>
      </main>
      <Footer />
      {mountChat && (
        <Suspense fallback={null}>
          <LazySynergyXConsultant />
        </Suspense>
      )}
      {paletteOpen && (
        <Suspense fallback={null}>
          <LazyCommandPalette open={paletteOpen} onClose={closePalette} />
        </Suspense>
      )}
    </div>
  );
};
