'use client';
// src/components/Experience.tsx
// NEXUS Career Timeline — glowing path, interactive milestone nodes & expandable details.

import React, { useState } from 'react';
import { Calendar, MapPin, ExternalLink, Terminal, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import Reveal from './Reveal';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { useExperience } from '@/hooks/usePortfolioData';
import { EXPERIENCES } from '@/data/experience';

export default function Experience() {
  const { data: apiExperiences, loading, error, hasLoaded } = useExperience();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [expanded, setExpanded] = useState(true);

  const mappedExperiences = apiExperiences.map((exp) => ({
    id: exp._id,
    title: exp.position,
    company: exp.company,
    location: exp.location,
    period: exp.current
      ? `${exp.startDate} – Present`
      : exp.endDate
        ? `${exp.startDate} – ${exp.endDate}`
        : exp.startDate,
    description: exp.description,
    achievements: exp.achievements,
    skills: exp.techStack,
    link: exp.companyUrl,
  }));

  const items = hasLoaded
    ? mappedExperiences
    : !loading && error
      ? EXPERIENCES
      : [];

  const active = items[selectedIdx] ?? items[0];

  return (
    <section id="experience" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="03"
          tag="CAREER TIMELINE"
          title="Training &"
          accentWord="Capstone Experience"
          description="Structured full-stack engineering training, backend API architecture, and collaborative capstone delivery."
        />

        {loading && !hasLoaded && (
          <div className="h-48 border border-cyan-500/20 bg-[#030712]/60 animate-pulse mb-6" />
        )}

        {hasLoaded && !loading && items.length === 0 && (
          <Reveal>
            <NexusHudPanel label="CAREER_FEED // EXPERIENCE">
              <div className="p-8 sm:p-10 text-center space-y-2">
                <p className="font-mono text-sm text-white">No experience entries published yet</p>
                <p className="text-xs text-slate-400">
                  Experience milestones added or updated in the Admin Dashboard appear here automatically.
                </p>
              </div>
            </NexusHudPanel>
          </Reveal>
        )}

        {active && (
          <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
            {/* Glowing Timeline Nodes Rail */}
            <Reveal>
              <div className="relative pl-6 space-y-3">
                {/* Glowing vertical energy beam */}
                <div
                  aria-hidden="true"
                  className="absolute left-2 top-3 bottom-3 w-px bg-gradient-to-b from-cyan-400 via-cyan-500/40 to-transparent"
                />

                {items.map((item, idx) => {
                  const isActive = idx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedIdx(idx);
                        setExpanded(true);
                      }}
                      className={`w-full text-left relative p-4 border transition-all cursor-pointer backdrop-blur-xl ${
                        isActive
                          ? 'bg-[#050e20]/85 border-cyan-400/65 shadow-[0_0_24px_rgba(56,189,248,0.16)]'
                          : 'bg-[#030712]/65 border-cyan-500/20 hover:border-cyan-400/45'
                      }`}
                    >
                      {/* Animated milestone node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] top-6 w-3 h-3 rotate-45 border-2 transition-all"
                        style={{
                          background: isActive ? '#38bdf8' : '#030712',
                          borderColor: isActive ? '#e0f2fe' : 'rgba(56,189,248,0.5)',
                          boxShadow: isActive ? '0 0 14px #38bdf8' : 'none',
                        }}
                      />
                      {/* Horizontal energy link */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[10px] top-[29px] w-2.5 h-px bg-cyan-400"
                        />
                      )}

                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-cyan-400 mb-1">
                        {item.period}
                      </p>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.company}</p>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* Expandable Detail HUD Panel */}
            <Reveal>
              <NexusHudPanel
                label={`MILESTONE_0${selectedIdx + 1} // ${active.company.toUpperCase()}`}
                active
              >
                <div className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center flex-shrink-0 text-cyan-300">
                        <Terminal size={20} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{active.title}</h3>
                        <p className="text-sm font-medium mt-0.5 text-cyan-300">{active.company}</p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 font-mono text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={12} className="text-cyan-400" /> {active.period}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={12} className="text-cyan-400" /> {active.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start">
                      {active.link && (
                        <a
                          href={active.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-cyan-500/25 font-mono text-[11px] text-cyan-300 hover:border-cyan-400"
                        >
                          LINK <ExternalLink size={11} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        className="inline-flex items-center gap-1 px-3 py-1 border border-cyan-500/25 bg-cyan-950/20 font-mono text-[11px] text-cyan-200 hover:border-cyan-400 cursor-pointer"
                      >
                        {expanded ? 'Collapse' : 'Expand'}
                        {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-slate-300 mb-5">
                    {active.description}
                  </p>

                  {expanded && active.achievements.length > 0 && (
                    <ul className="space-y-2.5 mb-6 pt-4 border-t border-cyan-500/15">
                      {active.achievements.map((ach, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                          <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0 text-cyan-400" />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-cyan-500/15">
                    {active.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 border border-cyan-500/20 bg-[#050b18]/80 font-mono text-xs text-cyan-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </NexusHudPanel>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
