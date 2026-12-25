import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { prefersReducedMotion } from '@/utils/motionPreferences';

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
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerVisible, setHeaderVisible] = useState(asH1);

  useEffect(() => {
    if (headerVisible) return;
    const node = headerRef.current;
    if (!node || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setHeaderVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) =>
              entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.92
          )
        ) {
          setHeaderVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [headerVisible]);

  return (
    <section id={id} className={cn('relative overflow-x-clip py-16 md:py-24 lg:py-28', className)}>
      {showTopConnector && (
        <div
          aria-hidden="true"
          className="mx-auto -mt-16 mb-16 max-w-7xl border-t border-[var(--color-divider)] md:-mt-24 md:mb-24 lg:-mt-28 lg:mb-28"
        />
      )}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {asH1 && (
          <span aria-hidden="true" className="sx-motif">
            <i />
          </span>
        )}
        {(eyebrow || title || subtitle) && (
          <div
            ref={headerRef}
            className={cn('mb-12 md:mb-16', asH1 ? 'max-w-[56rem]' : 'max-w-[68ch]')}
          >
            {(index || eyebrow) && (
              <div
                className={cn(
                  'mb-3 flex items-center gap-3 text-sm font-medium text-[var(--color-accent-text)] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                  headerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3'
                )}
              >
                <div className="inline-flex items-center gap-2.5 shrink-0">
                  {index && (
                    <span className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--color-fg-muted)]">
                      {index}
                    </span>
                  )}
                  {eyebrow && <span>{eyebrow}</span>}
                </div>
              </div>
            )}
            {title &&
              (asH1 ? (
                <h1 className="type-h1 text-balance font-bold text-[var(--color-fg)]">{title}</h1>
              ) : (
                <h2
                  className={cn(
                    'type-h2 font-bold text-[var(--color-fg)] transition-[opacity,transform] duration-[640ms] delay-75 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    headerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                  )}
                >
                  {title}
                </h2>
              ))}
            {subtitle && (
              <p
                className={cn(
                  'mt-4 text-base md:text-lg text-[var(--color-fg-muted)] leading-relaxed max-w-[65ch] transition-[opacity,transform] duration-[640ms] delay-150 ease-[cubic-bezier(0.16,1,0.3,1)]',
                  headerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                )}
              >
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
