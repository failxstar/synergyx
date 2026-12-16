import React from 'react';
import { cn } from '@/utils/cn';
import { StatusPill } from './StatusPill';

export type ModuleCardVariant = 'primary' | 'secondary' | 'none';

interface ModuleCardProps {
  code?: string;
  status?: string;
  statusTone?: 'live' | 'active' | 'beta' | 'neutral' | 'warn';
  variant?: ModuleCardVariant;
  interactive?: boolean;
  chamfer?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  code,
  status,
  statusTone = 'active',
  variant,
  interactive = false,
  chamfer,
  className,
  children,
}) => {
  const resolvedVariant: ModuleCardVariant = variant ?? (chamfer ? 'primary' : 'secondary');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || resolvedVariant !== 'primary') return;
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    target.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  if (resolvedVariant === 'primary') {
    return (
      <div
        onMouseMove={handleMouseMove}
        className={cn(
          'sx-chamfer-frame',
          interactive && 'sx-chamfer-frame-interactive group',
          className
        )}
      >
        <div className="sx-chamfer-frame-inner sx-spotlight flex h-full flex-col overflow-hidden p-6">
          {(code || status) && (
            <div className="mb-4 flex items-center justify-between gap-2">
              {code ? (
                <span className="text-xs font-medium text-[var(--color-fg-subtle)]">{code}</span>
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

  if (resolvedVariant === 'none') {
    return (
      <div
        className={cn(
          'relative flex flex-col border-t border-[var(--color-divider)] pt-5',
          className
        )}
      >
        {(code || status) && (
          <div className="mb-3 flex items-center justify-between gap-2">
            {code ? (
              <span className="text-xs font-medium text-[var(--color-fg-subtle)]">{code}</span>
            ) : (
              <span />
            )}
            {status && <StatusPill label={status} tone={statusTone} />}
          </div>
        )}
        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'module-surface relative flex flex-col overflow-hidden rounded-xl p-6',
        interactive && 'module-surface-interactive group',
        className
      )}
    >
      {(code || status) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {code ? (
            <span className="text-xs font-medium text-[var(--color-fg-subtle)]">{code}</span>
          ) : (
            <span />
          )}
          {status && <StatusPill label={status} tone={statusTone} />}
        </div>
      )}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
};
