'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { SOCIAL_LINKS } from '@/data/socials';

const FOCUS_AREAS = [
  'Full-Stack Development',
  'Generative AI',
  'AI Agents',
  'Cloud Engineering',
] as const;

interface HeroContentProps {
  onExploreProjects: () => void;
  onHireMe: () => void;
  onScrollPreview: () => void;
  onViewResumeSection: () => void;
  onPulseReactor: () => void;
  hasResume: boolean;
  resumeLoading: boolean;
  resumeUrl: string;
  resumeName: string;
  onTrackResumeDownload: () => void;
}

export default function HeroContent({
  onExploreProjects,
  onHireMe,
  onScrollPreview,
  onViewResumeSection,
  onPulseReactor,
  hasResume,
  resumeLoading,
  resumeUrl,
  resumeName,
  onTrackResumeDownload,
}: HeroContentProps) {
  const [selectedFocus, setSelectedFocus] = useState<string>(FOCUS_AREAS[0]);
  const [downloading, setDownloading] = useState(false);

  const githubUrl =
    SOCIAL_LINKS.find((s) => s.name === 'GitHub')?.url ?? 'https://github.com/Arju1234n';
  const linkedinUrl =
    SOCIAL_LINKS.find((s) => s.name === 'LinkedIn')?.url ??
    'https://www.linkedin.com/in/arjun-k-35990b21b/';

  const handleDownloadResume = async () => {
    if (!hasResume || !resumeUrl || downloading) return;
    setDownloading(true);
    const targetDownloadUrl = resumeUrl.includes('/resume/file')
      ? `${resumeUrl}&download=1`
      : resumeUrl;
    try {
      onTrackResumeDownload();
      const headRes = await fetch(targetDownloadUrl, { method: 'HEAD' }).catch(() => null);
      if (headRes && !headRes.ok) {
        throw new Error('Resume file is unavailable.');
      }

      const link = document.createElement('a');
      link.href = targetDownloadUrl;
      link.download = resumeName || 'Arjun-Gond-Resume.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      window.dispatchEvent(
        new CustomEvent('toast', {
          detail: {
            text: 'Unable to retrieve the resume PDF right now. Opening resume section.',
            type: 'error',
          },
        })
      );
      onViewResumeSection();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative z-20 flex-1 flex flex-col justify-between min-h-screen pointer-events-none">
      {/* Main editorial identity block */}
      <div className="flex-1 flex items-center">
        <div className="container-lg w-full pt-24 pb-10 lg:py-24">
          <div className="max-w-3xl pointer-events-auto space-y-5 sm:space-y-6">
            {/* Live opportunity + location bar */}
            <div
              data-nexus-headline
              className="flex flex-wrap items-center gap-2.5 sm:gap-3"
            >
              <span className="inline-flex items-center gap-2 px-3 py-1.5 border border-emerald-400/35 bg-emerald-950/35 backdrop-blur-md font-mono text-[11px] tracking-[0.12em] uppercase text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Open to Software Engineering opportunities
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-cyan-500/25 bg-[#030712]/70 backdrop-blur-md font-mono text-[11px] tracking-[0.14em] uppercase text-slate-300">
                <MapPin size={12} className="text-cyan-400 flex-shrink-0" />
                Based in Arrah, Bihar, India
              </span>
            </div>

            {/* Identity Heading + Professional Title */}
            <div className="space-y-2.5">
              <h1
                data-nexus-headline
                className="font-bold tracking-tight text-white"
                style={{
                  fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
                  fontSize: 'clamp(2.75rem, 7vw, 5.4rem)',
                  lineHeight: 1.0,
                  letterSpacing: '-0.03em',
                }}
              >
                ARJUN <span className="text-cyan-400">GOND</span>
              </h1>

              <div data-nexus-headline className="flex items-center gap-3">
                <span className="h-px w-8 bg-cyan-400/80" aria-hidden="true" />
                <p
                  className="font-mono text-xs sm:text-sm tracking-[0.26em] uppercase text-cyan-300 font-semibold"
                  style={{ textShadow: '0 0 20px rgba(56, 189, 248, 0.25)' }}
                >
                  SOFTWARE ENGINEER
                </p>
              </div>
            </div>

            {/* Supporting Description */}
            <p
              data-nexus-copy
              className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-2xl"
            >
              I build full-stack products and intelligent applications using modern web
              technologies, Generative AI and Cloud.
            </p>

            {/* Interactive Technology Focus Areas */}
            <div data-nexus-focus className="flex flex-wrap gap-2">
              {FOCUS_AREAS.map((area) => {
                const active = selectedFocus === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFocus(area);
                      onPulseReactor();
                    }}
                    className={`px-3 py-1.5 border font-mono text-[11px] tracking-wider uppercase transition-all duration-200 cursor-pointer backdrop-blur-md ${
                      active
                        ? 'border-cyan-400/75 bg-cyan-400/15 text-cyan-200 shadow-[0_0_18px_rgba(56,189,248,0.2)]'
                        : 'border-cyan-500/25 bg-[#030712]/70 text-slate-300 hover:border-cyan-400/55 hover:text-white'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>

            {/* Three Functional CTAs */}
            <div data-nexus-actions className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreProjects();
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-xs sm:text-sm font-semibold tracking-wider uppercase text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_0_28px_rgba(56,189,248,0.28)] cursor-pointer"
              >
                Explore Projects
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onHireMe();
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-xs sm:text-sm font-semibold tracking-wider uppercase text-white border border-cyan-500/40 bg-slate-950/70 backdrop-blur-md hover:border-cyan-400 hover:text-cyan-200 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Mail size={15} className="text-cyan-400" />
                Hire Me
              </button>

              {hasResume ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadResume();
                  }}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-xs sm:text-sm font-semibold tracking-wider uppercase text-cyan-200 border border-slate-700/80 bg-[#050b18]/75 backdrop-blur-md hover:border-cyan-400/70 hover:text-white transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                >
                  <Download size={15} className="text-cyan-400" />
                  {downloading ? 'Downloading...' : 'Download Resume'}
                </button>
              ) : !resumeLoading ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewResumeSection();
                  }}
                  title="Resume PDF not uploaded yet — open Resume status"
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider uppercase text-slate-300 border border-slate-800 bg-[#030712]/70 backdrop-blur-md hover:border-cyan-500/45 hover:text-cyan-200 transition-all duration-200 cursor-pointer"
                >
                  <FileText size={14} className="text-slate-400" />
                  Resume Status
                </button>
              ) : null}
            </div>

            {/* Social Links + Reactor Hint */}
            <div
              data-nexus-meta
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-2 px-3 py-1.5 border border-cyan-500/20 bg-[#030712]/70 font-mono text-xs text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors"
              >
                <Github size={14} className="text-cyan-400" />
                GitHub
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-2 px-3 py-1.5 border border-cyan-500/20 bg-[#030712]/70 font-mono text-xs text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors"
              >
                <Linkedin size={14} className="text-cyan-400" />
                LinkedIn
              </a>

              <span className="hidden md:inline font-mono text-[10px] tracking-[0.18em] uppercase text-slate-400">
                Move cursor &amp; click background to pulse 3D reactor
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll hint */}
      <div className="pb-6 flex justify-center pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onScrollPreview();
          }}
          className="inline-flex flex-col items-center gap-1 font-mono text-[11px] tracking-[0.24em] uppercase text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
        >
          <span>Scroll to explore</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </div>
  );
}
