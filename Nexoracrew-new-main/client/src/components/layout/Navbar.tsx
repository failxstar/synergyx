import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, Search, X } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'Tools', to: '/tools' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Careers', to: '/careers' },
  { label: 'Community', to: '/community' },
  { label: 'About', to: '/about' },
];

export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 36 36"
    fill="none"
    className={cn('h-8 w-8 shrink-0', className)}
  >
    <rect width="36" height="36" rx="9" fill="#FFFFFF" stroke="#0A6F8C" strokeOpacity="0.35" />
    <circle cx="10" cy="11" r="2.3" fill="#0A6F8C" />
    <circle cx="26" cy="11" r="2.3" fill="#475569" />
    <circle cx="18" cy="25" r="2.3" fill="#12212E" />
    <path
      d="M11.6 12.8L16.8 23.2M24.4 12.8L19.2 23.2M12.3 11H23.7"
      stroke="#0A6F8C"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const wrapperRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Measure sticky floating header height so full-bleed Hero starts smoothly underneath
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const syncNavHeight = () => {
      document.documentElement.style.setProperty('--sx-nav-h', `${el.offsetHeight}px`);
    };
    syncNavHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncNavHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Accessible mobile drawer: scroll-lock, focus first item, trap Tab/Shift+Tab, Esc restores focus
  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const mq = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', onBreakpoint);

    const focusTimer = window.setTimeout(() => {
      const firstLink = drawerRef.current?.querySelector<HTMLElement>('a, button');
      firstLink?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      mq.removeEventListener('change', onBreakpoint);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header ref={wrapperRef} className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-8">
      <div
        className={cn(
          'glass-overlay mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl border px-4 sm:px-5 transition-[border-color,box-shadow] duration-200',
          scrolled
            ? 'border-slate-900/15 shadow-[0_14px_40px_rgba(18,33,46,0.12)]'
            : 'border-slate-900/10 shadow-[0_8px_28px_rgba(18,33,46,0.08)]'
        )}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric shrink-0"
        >
          <BrandMark />
          <span className="font-display text-lg font-bold tracking-tight text-offwhite">
            {SITE_CONFIG.brand.displayName}
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-2.5 xl:px-3 py-2 text-xs xl:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric',
                  isActive
                    ? 'bg-electric/10 text-electric border border-electric/30 font-semibold'
                    : 'text-slate-copy hover:text-offwhite hover:bg-slate-900/5'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('synergyx:open-palette'))}
            aria-label="Open quick navigation command palette"
            title="Quick Jump (Ctrl+K)"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-2.5 text-xs font-mono text-slate-copy hover:border-electric/50 hover:text-offwhite transition-colors cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-electric" />
            <span className="hidden xl:inline">⌘K</span>
          </button>
          <ButtonLink to="/estimator" variant="ghost" size="sm">
            Estimator
          </ButtonLink>
          <ButtonLink to="/contact" variant="primary" size="sm">
            Start a Project
          </ButtonLink>
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('synergyx:open-palette'))}
            aria-label="Open search and navigation palette"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/15 bg-white text-slate-copy hover:text-offwhite cursor-pointer"
          >
            <Search className="h-4 w-4 text-electric" />
          </button>
          <button
            ref={toggleBtnRef}
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-copy hover:bg-slate-900/8 hover:text-offwhite focus-visible:outline-2 focus-visible:outline-electric cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          ref={drawerRef}
          className="glass-overlay mx-auto mt-2 max-w-7xl rounded-2xl border border-slate-900/15 lg:hidden px-4 py-4 space-y-1 shadow-xl"
        >
          <nav aria-label="Mobile navigation" className="space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'block rounded-xl px-4 py-3 text-base font-medium transition-colors',
                    isActive
                      ? 'bg-electric/10 text-electric border border-electric/30 font-semibold'
                      : 'text-slate-copy hover:bg-slate-900/5 hover:text-offwhite'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/estimator"
              className="block rounded-xl px-4 py-3 text-base font-medium text-slate-copy hover:bg-slate-900/5 hover:text-offwhite"
            >
              Cost Estimator
            </NavLink>
          </nav>
          <div className="pt-3">
            <ButtonLink to="/contact" variant="primary" size="md" className="w-full">
              Start a Project
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
};
