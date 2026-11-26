'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ArrowDown, ArrowRight, Wrench } from 'lucide-react';
import NexusHudPanel from '../ui/NexusHudPanel';
import type { HomeDataState } from './useHomeData';

const FeaturedProjectsPreview = dynamic(() => import('./FeaturedProjectsPreview'), {
  loading: () => (
    <div className="container-lg py-12">
      <div className="h-64 border border-cyan-500/20 bg-[#030712]/60 animate-pulse" />
    </div>
  ),
});

const WhatIBuildSection = dynamic(() => import('./WhatIBuildSection'), {
  loading: () => (
    <div className="container-lg py-10">
      <div className="h-56 border border-cyan-500/20 bg-[#030712]/60 animate-pulse" />
    </div>
  ),
});

interface HomeShowcaseProps {
  data: HomeDataState;
  reducedMotion: boolean;
  onScrollTo: (selector: string) => void;
}

export default function HomeShowcase({
  data,
  reducedMotion,
  onScrollTo,
}: HomeShowcaseProps) {
  return (
    <div
      id="home-overview"
      className="relative z-20 border-t border-cyan-500/15 bg-gradient-to-b from-[#040915]/95 via-[#050814]/90 to-transparent"
    >
      {/* Featured Projects Preview */}
      <FeaturedProjectsPreview
        projects={data.featuredProjects}
        loading={data.projectsLoading}
        error={data.projectsError}
        onRetry={data.retryProjects}
        onViewAll={() => onScrollTo('#projects')}
        reducedMotion={reducedMotion}
      />

      {/* What I Build */}
      <WhatIBuildSection
        onStartProject={() => onScrollTo('#contact')}
        reducedMotion={reducedMotion}
      />

      {/* Minimal Skills Navigation Strip (preserves #skills unchanged) */}
      <div className="container-lg pb-8">
        <NexusHudPanel className="bg-[#030712]/70">
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center text-cyan-300 flex-shrink-0">
                <Wrench size={16} />
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-cyan-400">
                  TECHNICAL SKILLS
                </p>
                <p className="text-xs sm:text-sm text-slate-300">
                  Inspect my interactive 3D tech orbit covering Frontend, Backend, GenAI, Cloud &amp; C++.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onScrollTo('#skills')}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 border border-cyan-500/35 bg-[#050b18]/85 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:border-cyan-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              View Technical Skills
              <ArrowDown size={13} />
            </button>
          </div>
        </NexusHudPanel>
      </div>

      {/* Closing Freelancing CTA */}
      <div className="container-lg pb-14 sm:pb-16">
        <NexusHudPanel
          label="FREELANCE & COLLABORATION // DIRECT_DISPATCH"
          active
          className="bg-gradient-to-br from-[#061126]/90 via-[#040919]/92 to-[#030712]/95"
        >
          <div className="p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <h2
                className="font-bold tracking-tight text-white"
                style={{
                  fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
                  fontSize: 'clamp(1.65rem, 3.6vw, 2.5rem)',
                  lineHeight: 1.1,
                }}
              >
                Have an idea?{' '}
                <span
                  className="text-cyan-400"
                  style={{ textShadow: '0 0 24px rgba(56, 189, 248, 0.3)' }}
                >
                  Let&apos;s build it.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Looking for someone to build your next web application or AI-powered product?
                Let&apos;s turn your idea into reality.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onScrollTo('#contact')}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_28px_rgba(56,189,248,0.28)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex-shrink-0"
            >
              Start a Project
              <ArrowRight size={15} />
            </button>
          </div>
        </NexusHudPanel>
      </div>
    </div>
  );
}
