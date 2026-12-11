import React from 'react';
import { cn } from '@/utils/cn';
import { StatusPill } from './StatusPill';

interface ModuleCardProps {
  code?: string;
  status?: string;
  statusTone?: 'live' | 'active' | 'beta' | 'neutral' | 'warn';
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  code,
  status,
  statusTone = 'active',
  interactive = false,
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        'module-surface relative overflow-hidden rounded-2xl p-6',
        interactive && 'module-surface-interactive group',
        className
      )}
    >
      {/* Top luminous build rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-bright/45 to-transparent"
      />
      {(code || status) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {code ? (
            <span className="font-mono text-xs tracking-widest text-slate-muted">{code}</span>
          ) : (
            <span />
          )}
          {status && <StatusPill label={status} tone={statusTone} />}
        </div>
      )}
      {children}
    </div>
  );
};
