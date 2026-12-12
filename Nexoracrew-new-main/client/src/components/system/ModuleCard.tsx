import React from 'react';
import { cn } from '@/utils/cn';
import { StatusPill } from './StatusPill';

interface ModuleCardProps {
  code?: string;
  status?: string;
  statusTone?: 'live' | 'active' | 'beta' | 'neutral' | 'warn';
  interactive?: boolean;
  chamfer?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  code,
  status,
  statusTone = 'active',
  interactive = false,
  chamfer = true,
  className,
  children,
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    target.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  if (chamfer) {
    return (
      <div
        onMouseMove={handleMouseMove}
        className={cn(
          'sx-chamfer-frame',
          interactive && 'sx-chamfer-frame-interactive group',
          className
        )}
      >
        <div
          className={cn(
            'sx-chamfer-frame-inner sx-spotlight flex h-full flex-col overflow-hidden p-6'
          )}
        >
          {/* Top luminous telemetry rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-telemetry/55 to-transparent"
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
          <div className="relative z-10 flex flex-1 flex-col">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'module-surface relative overflow-hidden rounded-2xl p-6',
        interactive && 'module-surface-interactive group',
        className
      )}
    >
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
