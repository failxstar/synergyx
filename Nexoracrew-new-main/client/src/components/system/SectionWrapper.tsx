import React from 'react';
import { cn } from '@/utils/cn';
import { Reveal } from './Reveal';

interface SectionWrapperProps {
  id?: string;
  index?: string;
  eyebrow?: string;
  title?: React.ReactNode;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
  showTopConnector?: boolean;
}

export const BuildConnector: React.FC<{ className?: string }> = ({ className }) => (
  <div aria-hidden="true" className={cn('flex justify-center py-2', className)}>
    <div className="relative flex flex-col items-center">
      <span className="h-2.5 w-2.5 rounded-full border border-cyan-telemetry/80 bg-midnight shadow-[0_0_10px_rgba(34,211,238,0.45)]" />
      <span className="h-12 w-px bg-gradient-to-b from-cyan-telemetry/70 via-electric-bright/40 to-transparent" />
    </div>
  </div>
);

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  index,
  eyebrow,
  title,
  subtitle,
  className,
  children,
  showTopConnector = false,
}) => {
  return (
    <section id={id} className={cn('relative py-16 md:py-24', className)}>
      {showTopConnector && <BuildConnector className="mb-8" />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(eyebrow || title || subtitle) && (
          <Reveal className="mb-12 md:mb-16 max-w-3xl">
            {(index || eyebrow) && (
              <div className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-cyan-telemetry">
                {index && <span className="text-slate-muted">{index}</span>}
                {index && eyebrow && <span aria-hidden="true">//</span>}
                {eyebrow && <span>{eyebrow}</span>}
              </div>
            )}
            {title && <h2 className="type-h2 font-bold text-offwhite">{title}</h2>}
            {subtitle && (
              <p className="mt-4 text-base md:text-lg text-slate-copy leading-relaxed">
                {subtitle}
              </p>
            )}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
};
