import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { prefersReducedMotion } from '@/utils/motionPreferences';

export type RevealVariant = 'fade' | 'rise' | 'wipe' | 'slide-left' | 'scale';

interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  variant?: RevealVariant;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delayMs = 0,
  variant = 'rise',
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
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
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenClass =
    variant === 'wipe'
      ? 'opacity-0 translate-x-4 blur-[3px]'
      : variant === 'slide-left'
        ? 'opacity-0 translate-x-5 blur-[3px]'
        : variant === 'scale'
          ? 'opacity-0 scale-[0.94] translate-y-4 blur-[3px]'
          : variant === 'fade'
            ? 'opacity-0 blur-[3px]'
            : 'opacity-0 translate-y-8 blur-[3px]';

  const shownClass = 'opacity-100 translate-x-0 translate-y-0 scale-100 blur-0';

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        'sx-reveal-motion sx-blur-reveal transition-[opacity,transform,filter] duration-[640ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        visible ? shownClass : hiddenClass,
        className
      )}
    >
      {children}
    </div>
  );
};
