import { lockScroll } from '@/utils/lockScroll';
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  Briefcase,
  HelpCircle,
  Home,
  Info,
  Layers,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'Tools', to: '/tools' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/faq' },
];

const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Services', to: '/services', icon: Layers },
  { label: 'Work', to: '/work', icon: Briefcase },
  { label: 'Process', to: '/process', icon: Workflow },
  { label: 'Tools', to: '/tools', icon: Wrench },
  { label: 'About', to: '/about', icon: Info },
  { label: 'FAQ', to: '/faq', icon: HelpCircle },
  { label: 'Contact', to: '/contact', icon: Mail },
] as const;

export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 36 36"
    fill="none"
    className={cn('h-8 w-8 shrink-0', className)}
  >
    <rect
      width="36"
      height="36"
      rx="9"
      fill="var(--color-surface)"
      stroke="var(--color-accent)"
      strokeOpacity="0.45"
    />
    <circle cx="10" cy="11" r="2.3" fill="var(--color-accent)" />
    <circle cx="26" cy="11" r="2.3" fill="var(--color-accent-warm)" />
    <circle cx="18" cy="25" r="2.3" fill="var(--color-fg)" />
    <path
      d="M11.6 12.8L16.8 23.2M24.4 12.8L19.2 23.2M12.3 11H23.7"
      stroke="var(--color-accent)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const wrapperRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const quickNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const el = wrapperRef.current;
    const quickNav = quickNavRef.current;
    const root = document.documentElement;
    const measureLayout = () => {
      const headerHeight = el?.getBoundingClientRect().height ?? 0;
      const quickNavHeight = quickNav?.getBoundingClientRect().height ?? 0;
      if (headerHeight > 0) {
        root.style.setProperty('--sx-nav-h', `${Math.ceil(headerHeight)}px`);
      }
      if (quickNavHeight > 0) {
        root.style.setProperty('--sx-mobile-nav-h', `${Math.ceil(quickNavHeight)}px`);
      }
    };

    measureLayout();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(measureLayout);
    if (el) observer.observe(el);
    if (quickNav) observer.observe(quickNav);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const unlockScroll = lockScroll();

    const focusTimer = window.setTimeout(() => {
      const firstLink = drawerRef.current?.querySelector<HTMLElement>('a, button');
      firstLink?.focus({ preventScroll: true });
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        toggleBtnRef.current?.focus({ preventScroll: true });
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
      unlockScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const themeToggleLabel =
    theme === 'dark' ? 'Switch to light editorial theme' : 'Switch to engineered dark theme';

  const menuButton = (
    <button
      type="button"
      aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={menuOpen}
      aria-controls="mobile-nav-drawer"
      onClick={(event) => {
        toggleBtnRef.current = event.currentTarget;
        setMenuOpen((prev) => !prev);
      }}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] cursor-pointer"
    >
      {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </button>
  );

  return (
    <header ref={wrapperRef} className="sticky top-0 z-40">
      <div
        data-interface="desktop"
        className="glass-overlay hidden border-b border-[var(--color-border)] transition-shadow duration-200 lg:block"
        style={{
          boxShadow: scrolled ? 'var(--color-shadow-nav-scrolled)' : 'var(--color-shadow-nav)',
        }}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-lg min-h-11 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] shrink-0"
          >
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-[var(--color-fg)]">
              {SITE_CONFIG.brand.displayName}
            </span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-0.5 xl:gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap px-2.5 py-3 text-sm font-medium transition-colors after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:origin-left after:bg-[var(--color-accent)] after:transition-transform after:duration-200 xl:px-3 xl:after:inset-x-3',
                    isActive
                      ? 'text-[var(--color-fg)] after:scale-x-100'
                      : 'text-[var(--color-fg-muted)] after:scale-x-0 hover:text-[var(--color-fg)] hover:after:scale-x-100'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeToggleLabel}
              aria-pressed={theme === 'dark'}
              title={themeToggleLabel}
              className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 xl:px-3 text-xs font-semibold text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[var(--color-accent-warm)]" />
                  <span className="hidden xl:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[var(--color-accent-text)]" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('insyraa:open-palette'))}
              aria-label="Open quick navigation command palette"
              title="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[var(--color-accent-text)]" />
            </button>

            <ButtonLink to="/contact" variant="primary" size="sm">
              Start a Project
            </ButtonLink>

            {menuButton}
          </div>
        </div>
      </div>

      <div
        data-interface="mobile"
        className="glass-overlay border-b border-[var(--color-border)] lg:hidden"
        style={{
          boxShadow: scrolled ? 'var(--color-shadow-nav-scrolled)' : 'var(--color-shadow-nav)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-lg min-h-11 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] shrink-0"
          >
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-[var(--color-fg)]">
              {SITE_CONFIG.brand.displayName}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeToggleLabel}
              aria-pressed={theme === 'dark'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--color-accent-warm)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--color-accent-text)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('insyraa:open-palette'))}
              aria-label="Open search and navigation palette"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
            >
              <Search className="h-4 w-4 text-[var(--color-accent-text)]" />
            </button>
            {menuButton}
          </div>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="sx-fade-in fixed inset-x-0 bottom-0 top-[var(--sx-nav-h)] z-50 bg-[var(--color-backdrop)] backdrop-blur-sm"
          />
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            className="sx-drawer-in fixed bottom-0 right-0 top-[var(--sx-nav-h)] z-50 w-[min(20rem,85vw)] space-y-1 overflow-y-auto overscroll-contain border-l border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-4"
            style={{ boxShadow: 'var(--color-shadow-overlay)' }}
          >
            <nav aria-label="Side menu" className="space-y-1">
              {[...NAV_LINKS, { label: 'Contact', to: '/contact' }].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-xl px-4 py-3 text-base font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)] border border-[var(--color-badge-active-bd)] font-semibold'
                        : 'text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-3">
              <ButtonLink to="/contact" variant="primary" size="md" className="w-full">
                Start a Project
              </ButtonLink>
            </div>
          </div>
        </>
      )}

      <nav
        ref={quickNavRef}
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
      >
        <div className="glass-overlay flex items-stretch justify-center border-t border-[var(--color-border-strong)] px-0.5 pt-1.5 sm:gap-1 sm:px-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]">
          {MOBILE_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 min-w-0 max-w-28 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1 text-[0.625rem] min-[375px]:text-[0.6875rem] font-semibold tracking-tight sm:px-1 sm:text-xs sm:tracking-normal leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]',
                  isActive
                    ? 'bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]'
                    : 'text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)]'
                )
              }
            >
              <item.icon aria-hidden="true" className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
};
