'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export interface ClickBurst {
  id: number;
  ndcX: number;
  ndcY: number;
  time: number;
  color: string;
}

interface VfxContextValue {
  reducedMotion: boolean;
  webglSupported: boolean;
  quality: 'high' | 'mobile';
  activeSection: string;
  setActiveSection: (id: string) => void;
  burstsRef: React.MutableRefObject<ClickBurst[]>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  triggerBurst: (clientX: number, clientY: number, color?: string) => void;
}

const VfxContext = createContext<VfxContextValue | null>(null);

export function VfxProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [quality, setQuality] = useState<'high' | 'mobile'>('high');
  const [activeSection, setActiveSection] = useState('home');

  const burstsRef = useRef<ClickBurst[]>([]);
  const pointerNdcRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotionChange);

    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }

    const checkMobile = () => {
      setQuality(window.innerWidth < 768 ? 'mobile' : 'high');
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => {
      mq.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const triggerBurst = useCallback((clientX: number, clientY: number, color = '#38bdf8') => {
    if (typeof window === 'undefined') return;
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    const now = performance.now() / 1000;
    burstsRef.current = [
      ...burstsRef.current.slice(-4),
      { id: nextIdRef.current++, ndcX, ndcY, time: now, color },
    ];
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      pointerNdcRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdcRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onClick = (e: MouseEvent) => {
      triggerBurst(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
    };
  }, [reducedMotion, triggerBurst]);

  return (
    <VfxContext.Provider
      value={{
        reducedMotion,
        webglSupported,
        quality,
        activeSection,
        setActiveSection,
        burstsRef,
        pointerNdcRef,
        scrollProgressRef,
        triggerBurst,
      }}
    >
      {children}
    </VfxContext.Provider>
  );
}

export function useVfx() {
  const ctx = useContext(VfxContext);
  if (!ctx) {
    throw new Error('useVfx must be used inside VfxProvider');
  }
  return ctx;
}
