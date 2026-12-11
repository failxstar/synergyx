import React from 'react';
import { cn } from '@/utils/cn';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: (controlProps: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
    className: string;
  }) => React.ReactNode;
}

const INPUT_BASE =
  'w-full rounded-xl border bg-midnight/90 px-4 py-3 text-sm text-offwhite placeholder:text-slate-muted/70 focus:outline-none focus:ring-2 transition-colors';

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}) => {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-copy">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-electric-bright">
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy,
        className: cn(
          INPUT_BASE,
          error
            ? 'border-status-error focus:border-status-error focus:ring-status-error/30'
            : 'border-white/15 focus:border-electric-bright focus:ring-electric-bright/30'
        ),
      })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-300">
          {error}
        </p>
      )}
    </div>
  );
};
