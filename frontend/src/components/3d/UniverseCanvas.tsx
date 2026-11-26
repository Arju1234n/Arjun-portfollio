'use client';

import React, { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useVfx } from './VfxContext';

const UniverseScene = dynamic(() => import('./UniverseScene'), {
  ssr: false,
});

interface RippleDom {
  id: number;
  x: number;
  y: number;
}

export default function UniverseCanvas() {
  const { reducedMotion, webglSupported } = useVfx();
  const [ripples, setRipples] = useState<RippleDom[]>([]);

  useEffect(() => {
    if (reducedMotion) return;
    const onClick = (e: MouseEvent) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 750);
    };
    window.addEventListener('click', onClick, { passive: true });
    return () => window.removeEventListener('click', onClick);
  }, [reducedMotion]);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 65% 35%, rgba(56,189,248,0.11), transparent 65%), radial-gradient(ellipse 70% 55% at 25% 75%, rgba(139,92,246,0.10), transparent 65%), #05070e',
        }}
      >
        {!reducedMotion && webglSupported && (
          <Suspense fallback={null}>
            <UniverseScene />
          </Suspense>
        )}
      </div>

      {/* Subtle screen-space energy ripple feedback on click */}
      {!reducedMotion &&
        ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="fixed pointer-events-none z-[1] rounded-full border border-sky-400/50 animate-ping"
            style={{
              left: r.x - 24,
              top: r.y - 24,
              width: 48,
              height: 48,
              animationDuration: '700ms',
              animationIterationCount: 1,
            }}
          />
        ))}
    </>
  );
}
