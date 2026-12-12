import React from 'react';
import { cn } from '@/utils/cn';

type StatusTone = 'live' | 'active' | 'beta' | 'neutral' | 'warn';

interface StatusPillProps {
  label: string;
  tone?: StatusTone;
  className?: string;
}

const TONE_MAP: Record<StatusTone, { dot: string; text: string; border: string; bg: string }> = {
  live: {
    dot: 'bg-status-live',
    text: 'text-emerald-800',
    border: 'border-emerald-700/25',
    bg: 'bg-emerald-50',
  },
  active: {
    dot: 'bg-electric',
    text: 'text-electric',
    border: 'border-electric/25',
    bg: 'bg-electric/8',
  },
  beta: {
    dot: 'bg-status-warn',
    text: 'text-amber-800',
    border: 'border-amber-700/25',
    bg: 'bg-amber-50',
  },
  warn: {
    dot: 'bg-status-error',
    text: 'text-red-800',
    border: 'border-red-700/25',
    bg: 'bg-red-50',
  },
  neutral: {
    dot: 'bg-slate-muted',
    text: 'text-slate-copy',
    border: 'border-slate-900/15',
    bg: 'bg-slate-900/5',
  },
};

export const StatusPill: React.FC<StatusPillProps> = ({ label, tone = 'active', className }) => {
  const styles = TONE_MAP[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider',
        styles.border,
        styles.bg,
        styles.text,
        className
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} />
      {label}
    </span>
  );
};
