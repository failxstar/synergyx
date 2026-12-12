import React from 'react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] hover:text-white border border-[var(--color-accent)] shadow-sm sx-chamfer-sm',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-fg)] hover:bg-[var(--color-surface-elevated)] border border-[var(--color-border-strong)] hover:border-[var(--color-accent)] sx-chamfer-sm',
  ghost:
    'bg-transparent text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-surface-elevated)] border border-transparent rounded-xl',
  danger:
    'bg-[var(--color-badge-err-bg)] text-[var(--color-accent-warm)] hover:opacity-90 border border-[var(--color-badge-err-bd)] sx-chamfer-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-7 py-3.5 text-sm tracking-[0.04em] uppercase font-display',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,color,border-color,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}) => (
  <button
    type={type}
    className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
    {...props}
  >
    {children}
  </button>
);

interface ButtonLinkProps {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  to,
  variant = 'primary',
  size = 'md',
  className,
  children,
}) => (
  <Link
    to={to}
    className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
  >
    {children}
  </Link>
);
