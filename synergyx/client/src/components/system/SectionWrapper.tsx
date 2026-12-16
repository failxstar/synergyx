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

export const BuildConnector: React.FC<{ className?: string }> = ({ className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (active) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div ref={ref} aria-hidden="true" className={cn('flex justify-center py-2', className)}>
      <div className="relative flex flex-col items-center">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'h-px w-8 origin-right bg-gradient-to-l from-[var(--color-accent)] to-transparent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
              active ? 'scale-x-100 opacity-55' : 'scale-x-0 opacity-0'
            )}
          />
          <span
            className={cn(
              'flex h-3 w-3 items-center justify-center rounded-full border border-[var(--color-accent)] bg-[var(--color-surface)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              active ? 'scale-100 opacity-100' : 'scale-50 opacity-30'
            )}
          >
            <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
          </span>
          <span
            className={cn(
              'h-px w-8 origin-left bg-gradient-to-r from-[var(--color-accent)] to-transparent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
              active ? 'scale-x-100 opacity-55' : 'scale-x-0 opacity-0'
            )}
          />
        </div>
        <span
          className={cn(
            'h-14 w-px origin-top bg-gradient-to-b from-[var(--color-accent)] via-[var(--color-accent-text)]/50 to-transparent transition-transform duration-700 delay-100 ease-[cubic-bezier(0.16,1,0.3,1)]',
            active ? 'scale-y-100 opacity-85' : 'scale-y-0 opacity-0'
          )}
        />
      </div>
    </div>
  );
};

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
  const skipHeaderEntrance = asH1 || prefersReducedMotion();
  const [headerVisible, setHeaderVisible] = useState(skipHeaderEntrance);

  useEffect(() => {
    if (headerVisible) return;
    const node = headerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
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
    <section id={id} className={cn('relative overflow-x-clip py-16 md:py-24', className)}>
      {showTopConnector && <BuildConnector className="mb-6" />}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {(eyebrow || title || subtitle) && (
          <div ref={headerRef} className="mb-12 md:mb-14 max-w-[68ch]">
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
                {!asH1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'hidden sm:block h-px w-20 origin-left bg-[var(--color-accent)] transition-transform duration-700 delay-100 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      headerVisible ? 'scale-x-100 opacity-55' : 'scale-x-0 opacity-0'
                    )}
                  />
                )}
              </div>
            )}
            {title &&
              (asH1 ? (
                <h1 className="type-h1 font-bold text-[var(--color-fg)]">{title}</h1>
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
