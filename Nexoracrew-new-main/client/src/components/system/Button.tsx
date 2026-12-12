import React from 'react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-electric text-white hover:bg-cyan-telemetry hover:text-midnight border border-electric-bright/45 shadow-[0_0_26px_rgba(37,99,235,0.32)] hover:shadow-[0_10px_28px_rgba(34,211,238,0.28)] sx-chamfer-sm',
  secondary:
    'bg-navy-elevated text-offwhite hover:bg-navy-border border border-white/15 hover:border-cyan-telemetry/60 sx-chamfer-sm',
  ghost:
    'bg-transparent text-slate-copy hover:text-offwhite hover:bg-white/5 border border-transparent rounded-xl',
  danger: 'bg-red-600/20 text-red-200 hover:bg-red-600/35 border border-red-500/40 sx-chamfer-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-4 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-7 py-3.5 text-sm tracking-[0.06em] uppercase font-display',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-telemetry disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer';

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
