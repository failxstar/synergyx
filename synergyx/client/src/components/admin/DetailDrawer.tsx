import { lockScroll } from '@/utils/lockScroll';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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

    const unlockScroll = lockScroll();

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
      unlockScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Rendered on <body> so the sticky header cannot sit on top of the drawer.
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close detail drawer"
        onClick={onClose}
        className="fixed inset-0 backdrop-blur-xs cursor-pointer"
        style={{ backgroundColor: 'var(--color-backdrop)' }}
      />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
        tabIndex={-1}
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--color-border-strong)] bg-[var(--color-surface)] focus:outline-none"
        style={{ boxShadow: 'var(--color-shadow-overlay)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-divider)] bg-[var(--color-bg)] px-6 py-5">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-xs font-medium text-[var(--color-accent-text)] mb-1">{subtitle}</p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="admin-drawer-title"
                className="font-display text-lg font-bold text-[var(--color-fg)] break-words"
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
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">{children}</div>
      </div>
    </div>,
    document.body
  );
};
