import React from 'react';
import { cn } from '@/utils/cn';

type StatusTone = 'live' | 'active' | 'beta' | 'neutral' | 'warn';

interface StatusPillProps {
  label: string;
  tone?: StatusTone;
  className?: string;
}

const TONE_MAP: Record<StatusTone, { dot: string; styleClass: string }> = {
  live: {
    dot: 'bg-[var(--color-status-live)]',
    styleClass:
      'bg-[var(--color-badge-live-bg)] text-[var(--color-badge-live-fg)] border-[var(--color-badge-live-bd)]',
  },
  active: {
    dot: 'bg-[var(--color-accent)]',
    styleClass:
      'bg-[var(--color-badge-active-bg)] text-[var(--color-badge-active-fg)] border-[var(--color-badge-active-bd)]',
  },
  beta: {
    dot: 'bg-[var(--color-accent-warm)]',
    styleClass:
      'bg-[var(--color-badge-warn-bg)] text-[var(--color-badge-warn-fg)] border-[var(--color-badge-warn-bd)]',
  },
  warn: {
    dot: 'bg-[var(--color-status-error)]',
    styleClass:
      'bg-[var(--color-badge-err-bg)] text-[var(--color-badge-err-fg)] border-[var(--color-badge-err-bd)]',
  },
  neutral: {
    dot: 'bg-[var(--color-fg-subtle)]',
    styleClass:
      'bg-[var(--color-surface-elevated)] text-[var(--color-fg-muted)] border-[var(--color-border)]',
  },
};

export const StatusPill: React.FC<StatusPillProps> = ({ label, tone = 'active', className }) => {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.05em]',
        styles.styleClass,
        className
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} />
      {label}
    </span>
  );
};
