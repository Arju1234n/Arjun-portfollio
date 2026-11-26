'use client';

import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import HeroContent from './HeroContent';
import { initHeroTimeline, type NexusScrollState } from './HeroAnimations';
import { useHomeData } from './useHomeData';

const HeroScene = dynamic(() => import('./HeroScene'), {
  ssr: false,
  loading: () => <HeroCssFallback />,
});

const HomeShowcase = dynamic(() => import('./HomeShowcase'), {
  loading: () => (
    <div className="container-lg py-12 space-y-6">
      <div className="h-64 border border-cyan-500/20 bg-[#030712]/60 animate-pulse" />
      <div className="h-48 border border-cyan-500/20 bg-[#030712]/60 animate-pulse" />
    </div>
  ),
});

class SceneErrorBoundary extends Component<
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

function HeroCssFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute right-[6%] top-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full border border-cyan-400/20"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(56,189,248,0.16), rgba(3,6,18,0.72) 68%, transparent)',
          boxShadow: '0 0 80px rgba(56,189,248,0.12), inset 0 0 40px rgba(56,189,248,0.1)',
        }}
      >
        <div className="absolute inset-8 rounded-full border border-cyan-300/15" />
        <div className="absolute inset-16 rounded-full border border-slate-400/15" />
      </div>
    </div>
  );
}

export default function HeroSection() {
  const heroFoldRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef(0);
  const burstRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const scrollStateRef = useRef<NexusScrollState>({
    scrollProgress: 0,
    powerLevel: 1,
  });

  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const homeData = useHomeData();

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotion);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      mq.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    const el = heroFoldRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = heroFoldRef.current;
    if (!el) return;
    return initHeroTimeline(el, scrollStateRef.current, reducedMotion);
  }, [reducedMotion]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  }, []);

  const handleBackgroundClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    burstRef.current = { x, y, time: performance.now() / 1000 };
    pulseRef.current = 1.0;
  }, []);

  const triggerPulse = useCallback(() => {
    pulseRef.current = 0.85;
  }, []);

  const scrollToSection = useCallback((selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <section
      id="home"
      className="relative w-full"
      style={{
        background:
          'radial-gradient(ellipse 75% 55% at 72% 28%, rgba(14,116,144,0.16), transparent 65%), linear-gradient(180deg, #02040a 0%, #050b18 45%, #05070e 100%)',
      }}
    >
      {/* Top 3D Interactive Fold */}
      <div
        ref={heroFoldRef}
        onPointerMove={handlePointerMove}
        onClick={handleBackgroundClick}
        className="relative min-h-screen w-full overflow-hidden flex flex-col"
      >
        {/* 3D Canvas Layer */}
        <div aria-hidden="true" className="absolute inset-0 w-full h-full z-0">
          {!reducedMotion && webglSupported ? (
            <SceneErrorBoundary fallback={<HeroCssFallback />}>
              <Suspense fallback={<HeroCssFallback />}>
                <HeroScene
                  pointerRef={pointerRef}
                  pulseRef={pulseRef}
                  burstRef={burstRef}
                  scrollStateRef={scrollStateRef}
                  active={inView && tabVisible}
                />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <HeroCssFallback />
          )}
        </div>

        {/* Mobile + Desktop Readability Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,4,10,0.82) 0%, rgba(2,4,10,0.62) 48%, rgba(2,4,10,0.88) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,4,10,0.9) 0%, rgba(2,4,10,0.64) 48%, rgba(2,4,10,0.14) 100%)',
          }}
        />

        {/* Immediate Hero Identity & Functional CTAs */}
        <HeroContent
          onExploreProjects={() => scrollToSection('#projects')}
          onHireMe={() => scrollToSection('#contact')}
          onScrollPreview={() => scrollToSection('#home-overview')}
          onViewResumeSection={() => scrollToSection('#resume')}
          onPulseReactor={triggerPulse}
          hasResume={homeData.hasResume}
          resumeLoading={homeData.resumeLoading}
          resumeUrl={homeData.resumeUrl}
          resumeName={homeData.resumeName}
          onTrackResumeDownload={homeData.trackResumeDownload}
        />
      </div>

      {/* Lazy-Loaded Home Preview Showcase */}
      <HomeShowcase
        data={homeData}
        reducedMotion={reducedMotion}
        onScrollTo={scrollToSection}
      />
    </section>
  );
}
