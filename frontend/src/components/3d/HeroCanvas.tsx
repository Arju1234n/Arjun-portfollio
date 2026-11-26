'use client';

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useVfx } from './VfxContext';

const HeroScene = dynamic(() => import('./HeroScene'), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full flex items-center justify-center relative"
    >
      <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(139,92,246,0.3) 55%, transparent 75%)',
          }}
        />
        <div
          className="relative w-44 h-44 md:w-56 md:h-56 rounded-full border border-sky-400/30 flex items-center justify-center backdrop-blur-xl"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(56,189,248,0.18), rgba(15,23,42,0.85) 70%)',
            boxShadow: '0 0 60px rgba(56,189,248,0.15), inset 0 0 30px rgba(139,92,246,0.18)',
          }}
        >
          <div className="w-24 h-24 rounded-full border border-violet-400/30 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function HeroCanvas() {
  const { reducedMotion, webglSupported } = useVfx();

  if (reducedMotion || !webglSupported) {
    return <HeroFallback />;
  }

  return (
    <div className="w-full h-[360px] sm:h-[420px] lg:h-[520px] relative select-none">
      <Suspense fallback={<HeroFallback />}>
        <HeroScene />
      </Suspense>
    </div>
  );
}
