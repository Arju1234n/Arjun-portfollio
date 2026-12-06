'use client';
// src/components/Projects.tsx
// 04. Projects — 3D Project Universe with interactive Holo Stage, 3D HUD displays, and Detail Modal.

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Github,
  ExternalLink,
  ArrowRight,
  Star,
  RefreshCw,
  AlertTriangle,
  Eye,
  X,
  Layers,
  Cpu,
} from 'lucide-react';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import ProjectsHoloStage from './3d/ProjectsHoloStage';
import { useProjects, type ApiProject } from '@/hooks/usePortfolioData';

const STATUS_MAP: Record<string, { label: string; dot: string }> = {
  published: { label: 'LIVE', dot: '#22c55e' },
  draft: { label: 'DEV', dot: '#fbbf24' },
  archived: { label: 'ARCHIVE', dot: '#38bdf8' },
};

function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ApiProject;
  onClose: () => void;
}) {
  const screenshots = [project.coverImage, ...(project.gallery ?? [])].filter(
    Boolean
  ) as string[];
  const [activeShot, setActiveShot] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-cyan-400/45 bg-[#030712]/95 shadow-[0_0_60px_rgba(56,189,248,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Telemetry Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-3 border-b border-cyan-500/20 bg-[#040a1a]/95 backdrop-blur-xl">
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-cyan-300">
            PROJECT_DOSSIER // {project.slug.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="p-1.5 border border-cyan-500/25 text-slate-300 hover:text-white hover:border-cyan-400 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-cyan-400 mb-1">
                {project.category}
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">{project.title}</h3>
              <p className="text-sm sm:text-base text-slate-300 mt-2">{project.shortDescription}</p>
            </div>

            <div className="flex flex-wrap gap-2 flex-shrink-0">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
                >
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider text-cyan-200 border border-cyan-500/35 hover:border-cyan-400 transition-colors"
                >
                  <Github size={14} /> GitHub
                </a>
              )}
            </div>
          </div>

          {/* Screenshots Viewer */}
          {screenshots.length > 0 && (
            <div className="space-y-2.5">
              <div className="aspect-[16/9] border border-cyan-500/25 bg-[#050b18] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={screenshots[activeShot]}
                  alt={`${project.title} screenshot ${activeShot + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              {screenshots.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {screenshots.map((shot, idx) => (
                    <button
                      key={`${shot}-${idx}`}
                      type="button"
                      onClick={() => setActiveShot(idx)}
                      className={`w-24 aspect-[16/10] border overflow-hidden flex-shrink-0 cursor-pointer ${
                        idx === activeShot ? 'border-cyan-400' : 'border-cyan-500/20 opacity-65'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={shot} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tech Stack */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400 mb-2">
              Technology Stack
            </p>
            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 border border-cyan-500/25 bg-cyan-950/20 font-mono text-xs text-cyan-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Architecture & Narrative */}
          {project.fullDescription && (
            <div className="border-t border-cyan-500/15 pt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400 mb-2">
                Overview
              </p>
              <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                {project.fullDescription}
              </p>
            </div>
          )}

          {project.features && project.features.length > 0 && (
            <div className="border-t border-cyan-500/15 pt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400 mb-2.5">
                Key Features
              </p>
              <ul className="grid sm:grid-cols-2 gap-2">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-200 border border-cyan-500/15 bg-cyan-950/15 px-3 py-2"
                  >
                    <Layers size={13} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(project.problemStatement || project.solution || project.myRole) && (
            <div className="grid sm:grid-cols-2 gap-4 border-t border-cyan-500/15 pt-5">
              {project.problemStatement && (
                <div className="border border-cyan-500/15 p-4 bg-[#050b18]/60">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400 mb-1.5">
                    Problem
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.problemStatement}
                  </p>
                </div>
              )}
              {project.solution && (
                <div className="border border-cyan-500/15 p-4 bg-[#050b18]/60">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400 mb-1.5">
                    Architecture &amp; Solution
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              )}
              {project.myRole && (
                <div className="border border-cyan-500/15 p-4 bg-[#050b18]/60 sm:col-span-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400 mb-1.5">
                    Role &amp; Engineering Scope
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.myRole}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Dedicated Page Link */}
          <div className="flex justify-end pt-3 border-t border-cyan-500/15">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
            >
              Open Full Case Study Page <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectHoloCard({
  project,
  index,
  isSelected,
  onHover,
  onLeave,
  onOpenDetails,
}: {
  project: ApiProject;
  index: number;
  isSelected: boolean;
  onHover: () => void;
  onLeave: () => void;
  onOpenDetails: () => void;
}) {
  const status = STATUS_MAP[project.status] ?? { label: project.status.toUpperCase(), dot: '#94a3b8' };
  const shortCat =
    project.category && project.category.length <= 28 ? project.category : 'Project System';

  return (
    <div onMouseEnter={onHover} onMouseLeave={onLeave}>
      <NexusHudPanel
        enableTilt
        active={isSelected}
        label={`PRJ_${String(index + 1).padStart(2, '0')} // ${shortCat.toUpperCase()}`}
        className="h-full flex flex-col cursor-pointer"
        onClick={onOpenDetails}
      >
        <div className="flex flex-col h-full">
          {/* Holographic Visual / Screenshot Viewport */}
          <div className="relative aspect-[16/9] bg-[#050b18] border-b border-cyan-500/20 overflow-hidden group">
            {project.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.coverImage}
                alt={project.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.14),transparent_70%)] px-4 text-center">
                <Cpu size={24} className="text-cyan-400/70" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/70 line-clamp-1">
                  {shortCat}
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-transparent to-transparent" />

            {project.featured && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 border border-amber-400/35 bg-[#030712]/85 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <Star size={10} fill="currentColor" /> Featured
              </span>
            )}

            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 border border-cyan-500/30 bg-[#030712]/85 font-mono text-[10px] text-cyan-200">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.dot }} />
              {status.label}
            </span>
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col justify-between flex-1 gap-5">
            <div>
              <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-2">
                {project.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4 line-clamp-3">
                {project.shortDescription}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.slice(0, 6).map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 border border-cyan-500/20 bg-cyan-950/20 font-mono text-[11px] text-cyan-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cyan-500/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 hover:text-white"
                  >
                    <Github size={14} /> Source
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-400 hover:text-cyan-300"
                  >
                    <ExternalLink size={14} /> Live
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenDetails}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-cyan-400/40 bg-cyan-400/10 font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/20 cursor-pointer"
              >
                <Eye size={13} /> View Details
              </button>
            </div>
          </div>
        </div>
      </NexusHudPanel>
    </div>
  );
}

export default function Projects() {
  const { data: projects, loading, error, refetch } = useProjects();
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ApiProject | null>(null);

  const visibleProjects = projects
    .filter((p) => p.status === 'published')
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
  const activePreview = visibleProjects[activeIdx] ?? visibleProjects[0];

  return (
    <section id="projects" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="04"
          tag="3D PROJECT UNIVERSE"
          title="Things I've"
          accentWord="Built"
          description="A collection of software products I've designed, developed, and experimented with — from full-stack applications to AI-powered systems."
          rightSlot={
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-4 py-2 border border-cyan-500/30 bg-[#030712]/70 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:border-cyan-400 transition-colors"
            >
              <Github size={14} />
              All Projects
              <ArrowRight size={13} />
            </Link>
          }
        />

        {/* Interactive 3D Holo Projector Banner */}
        <NexusHudPanel label="HOLO_PROJECTOR // TELEMETRY STAGE" className="mb-8">
          <div className="grid md:grid-cols-[280px_1fr] items-center gap-4 p-4 sm:p-6">
            <ProjectsHoloStage activeIndex={activeIdx} hovered={hovered} />
            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-400">
                {activePreview ? 'Active Projection' : 'System Feed'}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                {activePreview
                  ? activePreview.title
                  : loading
                    ? 'Synchronizing Project Matrix...'
                    : 'Project Repository Feed'}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {activePreview
                  ? activePreview.shortDescription
                  : 'Real-time project records loaded directly from MongoDB. Hover or select any project panel to inspect its architecture, screenshots, and repository.'}
              </p>
              {activePreview && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(activePreview)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-400 text-slate-950 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-cyan-300 cursor-pointer"
                  >
                    <Eye size={14} /> Inspect Active Project
                  </button>
                </div>
              )}
            </div>
          </div>
        </NexusHudPanel>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-80 border border-cyan-500/20 bg-[#030712]/65 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Featured & Published 3D Project Cards */}
        {!loading && visibleProjects.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {visibleProjects.map((p, i) => (
              <ProjectHoloCard
                key={p._id}
                project={p}
                index={i}
                isSelected={activeIdx === i}
                onHover={() => {
                  setActiveIdx(i);
                  setHovered(true);
                }}
                onLeave={() => setHovered(false)}
                onOpenDetails={() => setSelectedProject(p)}
              />
            ))}
          </div>
        )}

        {/* Error State with Retry */}
        {!loading && error && (
          <div className="border border-rose-500/35 bg-rose-950/25 backdrop-blur-xl p-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-sm font-semibold text-rose-300">
                  Unable to load projects
                </p>
                <p className="text-xs text-slate-300 mt-1">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-2 px-4 py-2 border border-rose-400/45 bg-rose-500/15 font-mono text-xs uppercase tracking-wider text-rose-200 hover:bg-rose-500/25 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        )}

        {/* Honest Empty State */}
        {!loading && !error && visibleProjects.length === 0 && (
          <div className="border border-cyan-500/20 bg-[#030712]/70 backdrop-blur-xl p-8 mb-10 text-center">
            <p className="font-mono text-sm text-cyan-200">
              No published projects in database yet.
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              Publish projects (such as SmartClassAI Monitor, AI Dev Team / CodeX, or Hospital
              Management System) from the Admin CMS to display them here.
            </p>
          </div>
        )}
      </div>

      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}
