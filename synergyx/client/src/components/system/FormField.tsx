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
  'w-full rounded-xl border bg-[var(--color-surface)] min-h-[48px] px-4 py-3 text-base sm:text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:outline-none focus:ring-2 transition-colors';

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
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-fg)]">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-[var(--color-accent-text)]">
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
            ? 'border-[var(--color-accent-warm)] focus:border-[var(--color-accent-warm)] focus:ring-[var(--color-badge-warn-bd)]'
            : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent)] focus:ring-[var(--color-badge-active-bd)]'
        ),
      })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-[var(--color-fg-subtle)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--color-accent-warm)]"
        >
          {error}
        </p>
      )}
    </div>
  );
};
