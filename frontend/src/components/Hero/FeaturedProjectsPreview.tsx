'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  ExternalLink,
  FolderGit2,
  Github,
  RefreshCw,
  Star,
} from 'lucide-react';
import NexusHudPanel from '../ui/NexusHudPanel';
import type { ApiProject } from '@/hooks/usePortfolioData';

interface FeaturedProjectsPreviewProps {
  projects: ApiProject[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onViewAll: () => void;
  reducedMotion: boolean;
}

const EXPECTED_PROJECTS = [
  'SmartClassAI Monitor',
  'AI Dev Team / CodeX',
  'Hospital Management System',
] as const;

export default function FeaturedProjectsPreview({
  projects,
  loading,
  error,
  onRetry,
  onViewAll,
  reducedMotion,
}: FeaturedProjectsPreviewProps) {
  return (
    <div id="home-featured-projects" className="container-lg py-12 sm:py-16">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-2.5">
            <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-cyan-400">
              FEATURED WORK
            </span>
            <span className="h-px w-8 bg-gradient-to-r from-cyan-400/70 to-transparent" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-400">
              LIVE BACKEND FEED
            </span>
          </div>
          <h2
            className="font-bold tracking-tight text-white"
            style={{
              fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
              fontSize: 'clamp(1.6rem, 3.4vw, 2.35rem)',
              lineHeight: 1.12,
            }}
          >
            Selected{' '}
            <span
              className="text-cyan-400"
              style={{ textShadow: '0 0 22px rgba(56, 189, 248, 0.25)' }}
            >
              Systems &amp; Products
            </span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 border border-cyan-500/35 bg-[#030712]/75 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:border-cyan-400 hover:bg-cyan-400/10 transition-all cursor-pointer"
        >
          View All Projects
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-72 border border-cyan-500/20 bg-[#030712]/65 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Real Backend Projects */}
      {!loading && projects.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, idx) => {
            const thumbnail = project.coverImage || project.gallery?.[0] || '';
            const shortCat =
              project.category && project.category.length <= 28
                ? project.category
                : 'Featured System';
            return (
              <NexusHudPanel
                key={project._id}
                enableTilt={!reducedMotion}
                label={`PRJ_${String(idx + 1).padStart(2, '0')} // ${shortCat.toUpperCase()}`}
                className="w-full h-full flex flex-col [&>*:last-child]:flex-1 [&>*:last-child]:flex [&>*:last-child]:flex-col"
              >
                <div className="flex flex-col h-full">
                  <div className="relative aspect-[16/9] bg-[#050b18] border-b border-cyan-500/20 overflow-hidden group">
                    {thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbnail}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.14),transparent_70%)] px-4 text-center">
                        <Cpu size={22} className="text-cyan-400/75" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300/80 line-clamp-1">
                          {shortCat}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/85 via-transparent to-transparent" />
                    {project.featured && (
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 border border-amber-400/35 bg-[#030712]/85 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                        <Star size={10} fill="currentColor" /> Featured
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1.5">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3 mb-3">
                        {project.shortDescription}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 border border-cyan-500/20 bg-cyan-950/25 font-mono text-[10px] text-cyan-200"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 4 && (
                          <span className="px-2 py-0.5 border border-cyan-500/15 font-mono text-[10px] text-slate-400">
                            +{project.techStack.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-cyan-500/15">
                      <div className="flex items-center gap-3">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            <Github size={13} /> GitHub
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                          >
                            <ExternalLink size={13} /> Live Demo
                          </a>
                        )}
                      </div>

                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300 hover:text-cyan-200 transition-colors"
                      >
                        Details <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                </div>
              </NexusHudPanel>
            );
          })}
        </div>
      )}

      {/* Backend Error State */}
      {!loading && error && (
        <NexusHudPanel label="BACKEND_STATUS // CONNECTION_ISSUE">
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-xs sm:text-sm font-semibold text-rose-300">
                  Unable to load featured projects from backend
                </p>
                <p className="text-xs text-slate-300 mt-1">{error}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rose-400/45 bg-rose-500/15 font-mono text-xs uppercase tracking-wider text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              >
                <RefreshCw size={13} /> Retry
              </button>
              <button
                type="button"
                onClick={onViewAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-cyan-500/30 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:border-cyan-400 cursor-pointer"
              >
                Projects Section <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </NexusHudPanel>
      )}

      {/* Honest Empty Backend State (zero fabricated details or links) */}
      {!loading && !error && projects.length === 0 && (
        <NexusHudPanel label="PROJECT_MATRIX // AWAITING_CMS_PUBLISH">
          <div className="p-6 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <FolderGit2 size={18} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-xs sm:text-sm font-semibold text-cyan-200">
                    No published projects found in backend database yet
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Project descriptions, tech stacks, screenshots, and repository links render live
                    once published in MongoDB via the Admin panel.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              {EXPECTED_PROJECTS.map((title, idx) => (
                <div
                  key={title}
                  className="border border-cyan-500/20 bg-[#050b18]/75 p-4 flex flex-col justify-between gap-2"
                >
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-cyan-400/80">
                    SLOT_0{idx + 1} // PENDING PUBLISH
                  </span>
                  <p className="text-sm font-semibold text-white">{title}</p>
                </div>
              ))}
            </div>
          </div>
        </NexusHudPanel>
      )}
    </div>
  );
}
