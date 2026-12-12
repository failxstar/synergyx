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
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const hiddenClass =
    variant === 'wipe'
      ? 'opacity-0 translate-x-2'
      : variant === 'slide-left'
        ? 'opacity-0 translate-x-3'
        : variant === 'scale'
          ? 'opacity-0 scale-[0.97]'
          : variant === 'fade'
            ? 'opacity-0'
            : 'opacity-0 translate-y-4';

  const shownClass = 'opacity-100 translate-x-0 translate-y-0 scale-100';

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        visible ? shownClass : hiddenClass,
        className
      )}
    >
      {children}
    </div>
  );
};
