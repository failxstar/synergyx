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
    text: 'text-emerald-300',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/10',
  },
  active: {
    dot: 'bg-electric-bright',
    text: 'text-blue-300',
    border: 'border-electric-bright/30',
    bg: 'bg-electric/10',
  },
  beta: {
    dot: 'bg-status-warn',
    text: 'text-amber-200',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/10',
  },
  warn: {
    dot: 'bg-status-error',
    text: 'text-red-200',
    border: 'border-red-500/30',
    bg: 'bg-red-500/10',
  },
  neutral: {
    dot: 'bg-slate-muted',
    text: 'text-slate-copy',
    border: 'border-white/15',
    bg: 'bg-white/5',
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
