import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'Tools', to: '/tools' },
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
    <rect width="36" height="36" rx="9" fill="#0A0F1C" stroke="#3B82F6" strokeOpacity="0.45" />
    <circle cx="10" cy="11" r="2.3" fill="#3B82F6" />
    <circle cx="26" cy="11" r="2.3" fill="#7C3AED" />
    <circle cx="18" cy="25" r="2.3" fill="#F4F6FB" />
    <path
      d="M11.6 12.8L16.8 23.2M24.4 12.8L19.2 23.2M12.3 11H23.7"
      stroke="#3B82F6"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="glass-overlay sticky top-0 z-40 border-b border-white/10">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-bright"
        >
          <BrandMark />
          <span className="font-display text-lg font-bold tracking-tight text-offwhite">
            {SITE_CONFIG.brand.displayName}
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-bright',
                  isActive
                    ? 'bg-electric/15 text-offwhite border border-electric-bright/30'
                    : 'text-slate-copy hover:text-offwhite hover:bg-white/5'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <ButtonLink to="/estimator" variant="ghost" size="sm">
            Estimator
          </ButtonLink>
          <ButtonLink to="/contact" variant="primary" size="sm">
            Start a Project
          </ButtonLink>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden rounded-lg p-2 text-slate-copy hover:bg-white/10 hover:text-offwhite focus-visible:outline-2 focus-visible:outline-electric-bright"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="glass-overlay border-t border-white/10 lg:hidden px-4 py-4 space-y-1"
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
                      ? 'bg-electric/15 text-offwhite border border-electric-bright/30'
                      : 'text-slate-copy hover:bg-white/5 hover:text-offwhite'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/estimator"
              className="block rounded-xl px-4 py-3 text-base font-medium text-slate-copy hover:bg-white/5 hover:text-offwhite"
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
