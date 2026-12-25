import { lockScroll } from '@/utils/lockScroll';
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  translucent?: boolean;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  translucent = false,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const unlockScroll = lockScroll();

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const outside = !panelRef.current.contains(document.activeElement);
      if (e.shiftKey && (outside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      unlockScroll();
      window.removeEventListener('keydown', handleKey);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="modal-backdrop"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        translucent ? 'backdrop-blur-xl' : 'backdrop-blur-xs'
      }`}
      style={{
        backgroundColor: translucent
          ? 'color-mix(in srgb, #10150f 62%, transparent)'
          : 'var(--color-backdrop)',
      }}
      onClick={onClose}
      onDoubleClick={onClose}
    >
      <div
        ref={panelRef}
        className={`relative max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-2xl border border-[var(--color-border-strong)] p-6 md:p-8 ${
          translucent ? 'bg-[var(--color-surface)]' : 'glass-overlay'
        }`}
        style={{ boxShadow: 'var(--color-shadow-overlay)' }}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="type-h3 font-bold text-[var(--color-fg)]">{title}</h3>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl p-2 text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
