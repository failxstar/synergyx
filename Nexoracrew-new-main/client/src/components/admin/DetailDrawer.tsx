import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface DetailDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  open,
  title,
  subtitle,
  badge,
  onClose,
  children,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      drawerRef.current?.focus();
    }, 10);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const inside = active !== null && drawerRef.current.contains(active);

      if (event.shiftKey) {
        if (!inside || active === first || active === drawerRef.current) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last || active === drawerRef.current) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close detail drawer"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs cursor-pointer"
      />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
        tabIndex={-1}
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-cyan-telemetry/30 bg-navy-surface shadow-[-24px_0_70px_rgba(0,0,0,0.65)] focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-midnight/85 px-6 py-5">
          <div className="min-w-0">
            {subtitle && (
              <p className="font-mono text-xs uppercase tracking-wider text-cyan-telemetry mb-1">
                {subtitle}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="admin-drawer-title"
                className="font-display text-lg font-bold text-offwhite break-words"
              >
                {title}
              </h2>
              {badge}
            </div>
          </div>

          <button
            type="button"
            aria-label="Dismiss details drawer"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-navy-surface text-slate-copy hover:border-cyan-telemetry/50 hover:text-offwhite cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">{children}</div>
      </div>
    </div>
  );
};
