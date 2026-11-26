'use client';

import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { Volume2, VolumeX, FastForward } from 'lucide-react';
import type { IntroAnimState } from './IntroScene';
import { NexusIntroAudio } from './introAudio';

const IntroScene = dynamic(() => import('./IntroScene'), {
  ssr: false,
  loading: () => <IntroCssFallback />,
});

class IntroErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function IntroCssFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-black overflow-hidden"
    >
      <div
        className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-cyan-400/40 flex items-center justify-center animate-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(14,165,233,0.08) 55%, transparent 75%)',
          boxShadow: '0 0 80px rgba(56,189,248,0.22)',
        }}
      >
        <div className="w-24 h-24 rounded-full border border-sky-300/40" />
      </div>
    </div>
  );
}

const STORAGE_KEY = 'nexus_intro_seen_v1';

export default function NexusIntro() {
  // Start hidden on returning visits or reduced-motion once checked in effect;
  // renders non-blocking overlay so Home preloads right behind it.
  const [visible, setVisible] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const audioRef = useRef<NexusIntroAudio | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const animRef = useRef<IntroAnimState>({
    coreScale: 0.04,
    ringProgress: 0,
    assembly: 0,
    brightness: 0.1,
    portalOpen: 0,
    fadeOut: 0,
  });

  const finishIntro = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    audioRef.current?.dispose();
    audioRef.current = null;
    timelineRef.current?.kill();
    setVisible(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const forceReplay = new URLSearchParams(window.location.search).get('intro') === '1';
    const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === 'reload';

    let alreadySeen: boolean;
    try {
      alreadySeen = localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    if (reduced || (alreadySeen && !isReload && !forceReplay)) {
      return;
    }

    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        setWebgl(false);
      }
    } catch {
      setWebgl(false);
    }

    setIsMobile(window.innerWidth < 768);
    setVisible(true);
  }, []);

  useEffect(() => {
    const onReplay = () => {
      animRef.current = {
        coreScale: 0.04,
        ringProgress: 0,
        assembly: 0,
        brightness: 0.1,
        portalOpen: 0,
        fadeOut: 0,
      };
      setIsMobile(window.innerWidth < 768);
      setVisible(true);
    };
    window.addEventListener('nexus:replay-intro', onReplay);
    return () => window.removeEventListener('nexus:replay-intro', onReplay);
  }, []);

  useEffect(() => {
    if (!visible || !overlayRef.current) return;

    const state = animRef.current;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          finishIntro();
        },
      });
      timelineRef.current = tl;

      // 0-1s: tiny electric-blue energy point ignites & begins expanding
      tl.to(state, { coreScale: 0.45, brightness: 0.4, duration: 1.0, ease: 'power2.out' }, 0)
        // 1-2s: core expands, glowing rings form, particles stream inward
        .to(
          state,
          { coreScale: 0.95, ringProgress: 1, brightness: 0.75, duration: 1.0, ease: 'power2.inOut' },
          1.0
        )
        // 2-3s: 3D metallic reactor assembles & core brightens
        .to(
          state,
          { assembly: 1, brightness: 1.15, duration: 1.0, ease: 'power3.out' },
          2.0
        )
        // 3-4s: reveal typography cleanly without letterSpacing reflow jitter
        .fromTo(
          '[data-intro-name]',
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' },
          2.9
        )
        .fromTo(
          '[data-intro-role]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
          3.15
        )
        .fromTo(
          '[data-intro-tags]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          3.35
        )
        // 4-5s: reactor opens into portal, camera flies through, overlay dissolves into preloaded Home
        .to(
          state,
          {
            portalOpen: 1,
            brightness: 1.6,
            duration: 0.95,
            ease: 'power2.in',
            onStart: () => audioRef.current?.triggerPortalSweep(),
          },
          3.95
        )
        .to(
          overlayRef.current,
          { opacity: 0, duration: 0.65, ease: 'power2.inOut' },
          4.25
        );
    }, overlayRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    const safetyTimer = window.setTimeout(finishIntro, 6200);

    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [visible, finishIntro]);

  const handlePointer = useCallback((clientX: number, clientY: number) => {
    pointerRef.current.x = (clientX / window.innerWidth) * 2 - 1;
    pointerRef.current.y = -(clientY / window.innerHeight) * 2 + 1;
  }, []);

  const toggleSound = useCallback(() => {
    if (!soundEnabled) {
      const synth = new NexusIntroAudio();
      synth.start();
      audioRef.current = synth;
      setSoundEnabled(true);
    } else {
      audioRef.current?.dispose();
      audioRef.current = null;
      setSoundEnabled(false);
    }
  }, [soundEnabled]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label="Website Intro"
      onPointerMove={(e) => handlePointer(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        if (touch) handlePointer(touch.clientX, touch.clientY);
      }}
      className="fixed inset-0 z-[90] bg-black flex flex-col justify-between overflow-hidden select-none"
    >
      {/* 3D Procedural Reactor + Particle Canvas */}
      <div aria-hidden="true" className="absolute inset-0 w-full h-full">
        {webgl ? (
          <IntroErrorBoundary fallback={<IntroCssFallback />}>
            <Suspense fallback={<IntroCssFallback />}>
              <IntroScene animRef={animRef} pointerRef={pointerRef} isMobile={isMobile} />
            </Suspense>
          </IntroErrorBoundary>
        ) : (
          <IntroCssFallback />
        )}
      </div>

      {/* Top Bar Controls: Opt-in Sound & Skip Intro */}
      <div className="relative z-20 flex items-center justify-end px-5 sm:px-8 pt-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute intro sound' : 'Enable intro sound'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-cyan-500/30 bg-black/70 backdrop-blur-md font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:border-cyan-400 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Enable Sound'}</span>
          </button>

          <button
            type="button"
            onClick={finishIntro}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-cyan-400/50 bg-cyan-400/10 backdrop-blur-md font-mono text-[11px] uppercase tracking-wider text-white hover:bg-cyan-400/25 transition-colors cursor-pointer"
          >
            <span>Skip Intro</span>
            <FastForward size={13} className="text-cyan-300" />
          </button>
        </div>
      </div>

      {/* Center Typography Reveal (3–4s) */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-4 text-center pointer-events-none">
        <div className="space-y-3">
          <h2
            data-intro-name
            className="opacity-0 font-bold text-white tracking-[0.14em] uppercase"
            style={{
              fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
              fontSize: 'clamp(2rem, 5.2vw, 3.8rem)',
              lineHeight: 1.08,
              textShadow: '0 0 36px rgba(56, 189, 248, 0.35)',
            }}
          >
            ARJUN GOND
          </h2>
          <p
            data-intro-role
            className="opacity-0 font-mono text-xs sm:text-sm tracking-[0.26em] uppercase text-cyan-300"
          >
            SOFTWARE ENGINEER
          </p>
          <p
            data-intro-tags
            className="opacity-0 font-mono text-[11px] sm:text-xs tracking-[0.18em] uppercase text-slate-300/90"
          >
            FULL-STACK DEVELOPMENT | GENERATIVE AI | CLOUD
          </p>
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="relative z-20 pb-6 text-center pointer-events-none">
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-slate-500">
          MOVE CURSOR TO MODULATE FIELD · PRESS ESC TO SKIP
        </span>
      </div>
    </div>
  );
}
