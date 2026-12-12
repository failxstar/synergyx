import React from 'react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-electric text-white hover:bg-[#12212e] hover:text-white border border-electric hover:border-[#12212e] shadow-sm sx-chamfer-sm',
  secondary:
    'bg-white text-offwhite hover:bg-navy-elevated border border-slate-900/18 hover:border-electric/50 sx-chamfer-sm',
  ghost:
    'bg-transparent text-slate-copy hover:text-offwhite hover:bg-slate-900/5 border border-transparent rounded-xl',
  danger: 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-700/25 sx-chamfer-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-4 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-7 py-3.5 text-sm tracking-[0.06em] uppercase font-display',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer';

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
