import React from 'react';
import { cn } from '@/utils/cn';

interface SectionWrapperProps {
  id?: string;
  index?: string;
  eyebrow?: string;
  title?: React.ReactNode;
  asH1?: boolean;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
  showTopConnector?: boolean;
}

export const BuildConnector: React.FC<{ className?: string }> = ({ className }) => (
  <div aria-hidden="true" className={cn('flex justify-center py-2', className)}>
    <div className="relative flex flex-col items-center">
      <span className="h-2.5 w-2.5 rounded-full border border-[var(--color-accent)] bg-[var(--color-surface)]" />
      <span className="h-10 w-px bg-gradient-to-b from-[var(--color-accent)] to-transparent opacity-60" />
    </div>
  </div>
);

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  index,
  eyebrow,
  title,
  asH1 = false,
  subtitle,
  className,
  children,
  showTopConnector = false,
}) => {
  return (
    <section id={id} className={cn('relative py-16 md:py-24', className)}>
      {showTopConnector && <BuildConnector className="mb-6" />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(eyebrow || title || subtitle) && (
          <div className="mb-12 md:mb-14 max-w-[65ch]">
            {(index || eyebrow) && (
              <div className="mb-3 inline-flex items-center gap-2.5 text-sm font-medium text-[var(--color-accent-text)]">
                {index && (
                  <span className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--color-fg-muted)]">
                    {index}
                  </span>
                )}
                {eyebrow && <span>{eyebrow}</span>}
              </div>
            )}
            {title &&
              (asH1 ? (
                <h1 className="type-h1 font-bold text-[var(--color-fg)]">{title}</h1>
              ) : (
                <h2 className="type-h2 font-bold text-[var(--color-fg)]">{title}</h2>
              ))}
            {subtitle && (
              <p className="mt-4 text-base md:text-lg text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch]">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
};
