'use client';
// src/components/Reveal.tsx
// Scroll-reveal wrapper using IntersectionObserver with immediate viewport & fallback visibility.

import { useEffect, useRef, useState } from 'react';

export default function Reveal({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [show, setShow] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      queueMicrotask(() => {
        setReducedMotion(true);
        setShow(true);
      });
      return;
    }

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 120) {
      queueMicrotask(() => setShow(true));
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShow(true);
            obs.disconnect();
          }
        });
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    );
    obs.observe(el);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setReducedMotion(true);
        setShow(true);
        obs.disconnect();
      }
    };
    mq.addEventListener('change', onMotionChange);

    return () => {
      obs.disconnect();
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={
        `${className} ` +
        (reducedMotion
          ? ''
          : `transition-all duration-700 ease-out will-change-transform ${
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`)
      }
    >
      {children}
    </div>
  );
}
