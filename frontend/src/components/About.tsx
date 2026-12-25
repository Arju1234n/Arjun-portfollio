'use client';
// src/components/About.tsx
// NEXUS Personal Identity Interface — holographic panels & journey chronology.

import React, { useState } from 'react';
import { GraduationCap, Code2, Bot, Cloud, MapPin, Cpu, Layers } from 'lucide-react';
import Reveal from './Reveal';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { useAbout } from '@/hooks/usePortfolioData';

const FOCUS_TABS = [
  {
    id: 'overview',
    label: 'Identity',
    summary:
      'Final-year Computer Science & Engineering student at Government Engineering College, Bhojpur (2023–2027). Focused on full-stack web engineering, Generative AI systems, and cloud-ready backends.',
    highlights: [
      'Full-Stack Web Engineering (Next.js, React, TypeScript, Node.js)',
      'Backend Architecture, REST APIs & MongoDB Schema Design',
      'Generative AI, RAG Pipelines, Embeddings & AI Agents',
    ],
  },
  {
    id: 'interests',
    label: 'GenAI & Cloud',
    summary:
      'Exploring how Large Language Models, retrieval-augmented pipelines, and Model Context Protocol (MCP) tools integrate cleanly with reliable backend services and containerized cloud infrastructure.',
    highlights: [
      'LLM Tool Calling & Multi-Step AI Agent Workflows',
      'Vector Search, Semantic Embeddings & Grounded RAG',
      'Docker, CI/CD Pipelines & Cloud Deployment (AWS)',
    ],
  },
] as const;

export default function About() {
  const { data: about, hasLoaded } = useAbout();
  const [activeTab, setActiveTab] = useState<'overview' | 'interests'>('overview');

  const fallbackTimeline = [
    {
      year: '2023',
      event:
        'Began B.Tech in Computer Science & Engineering at Government Engineering College, Bhojpur (2023–2027).',
    },
    {
      year: '2024',
      event:
        'Built full-stack web applications and REST APIs using React, Node.js, Express.js, and MongoDB.',
    },
    {
      year: '2025',
      event:
        'Completed MERN Stack Training at CDAC Patna and collaborated on a Hospital Management System capstone.',
    },
    {
      year: 'Now',
      event:
        'Final-year CSE student engineering AI-powered products with LLMs, RAG, AI Agents, and Cloud & DevOps.',
    },
  ];

  const timeline = hasLoaded
    ? (Array.isArray(about.timeline) ? about.timeline : [])
    : fallbackTimeline;

  const normalizedBio =
    about.bio &&
    !about.bio.includes('2nd-year') &&
    !about.bio.includes('Arjun Kumar')
      ? about.bio
      : '';

  const currentTab = FOCUS_TABS.find((t) => t.id === activeTab) ?? FOCUS_TABS[0];

  return (
    <section id="about" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="02"
          tag="IDENTITY INTERFACE"
          title="Engineering Ideas Into"
          accentWord="Real-World Products."
          rightSlot={
            <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-cyan-500/25 bg-[#030712]/70 font-mono text-[11px] text-cyan-300">
              <Cpu size={13} className="text-cyan-400" />
              <span>B.TECH CSE // 2023–2027</span>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-stretch">
          {/* Left Holographic Identity Interface */}
          <Reveal>
            <NexusHudPanel label="IDENTITY_CORE // ARJUN GOND" className="h-full flex flex-col">
              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 h-full">
                <div className="space-y-5">
                  {/* Interactive Holographic Mode Switcher */}
                  <div className="flex flex-wrap items-center gap-2">
                    {FOCUS_TABS.map((tab) => {
                      const selected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider border transition-all cursor-pointer ${
                            selected
                              ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                              : 'border-cyan-500/20 bg-slate-950/50 text-slate-400 hover:text-cyan-200 hover:border-cyan-400/40'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
                    {activeTab === 'overview' && normalizedBio ? (
                      normalizedBio
                        .split('\n')
                        .filter(Boolean)
                        .map((para, i) => <p key={i}>{para}</p>)
                    ) : (
                      <p>{currentTab.summary}</p>
                    )}
                  </div>

                  <ul className="space-y-2.5 pt-2">
                    {currentTab.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 border border-cyan-500/15 bg-cyan-950/15 px-3.5 py-2.5"
                      >
                        <Layers size={14} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Telemetry chips */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-cyan-500/15">
                  {[
                    { Icon: GraduationCap, text: 'Final-Year B.Tech CSE' },
                    { Icon: Code2, text: 'Full-Stack Development' },
                    { Icon: Bot, text: 'Generative AI & Agents' },
                    { Icon: Cloud, text: 'Cloud & DevOps' },
                    { Icon: MapPin, text: 'Bihar, India' },
                  ].map(({ Icon, text }) => (
                    <span
                      key={text}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-cyan-500/20 bg-[#050b18]/80 font-mono text-[11px] text-cyan-200/90"
                    >
                      <Icon size={12} className="text-cyan-400" aria-hidden="true" />
                      {text}
                    </span>
                  ))}
                </div>
              </div>
            </NexusHudPanel>
          </Reveal>

          {/* Right Holographic Chronology */}
          <Reveal>
            <NexusHudPanel label="CHRONOLOGY // DEV_TIMELINE" className="h-full">
              <div className="p-6 sm:p-8">
                {timeline.length === 0 ? (
                  <p className="font-mono text-xs text-slate-400">
                    No timeline milestones published yet.
                  </p>
                ) : (
                <div className="relative pl-6 border-l border-cyan-500/30 space-y-6">
                  {timeline.map(({ year, event }, idx) => {
                    const isCurrent = idx === timeline.length - 1;
                    return (
                      <div key={`${year}-${idx}`} className="relative group">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[29px] top-1 w-2.5 h-2.5 rotate-45 border transition-all"
                          style={{
                            background: isCurrent ? '#38bdf8' : '#030712',
                            borderColor: isCurrent ? '#7dd3fc' : 'rgba(56,189,248,0.45)',
                            boxShadow: isCurrent ? '0 0 12px rgba(56,189,248,0.8)' : 'none',
                          }}
                        />
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-cyan-400">
                            {year}
                          </span>
                          <span className="h-px flex-1 bg-cyan-500/15" />
                        </div>
                        <p className="text-sm leading-relaxed text-slate-300 group-hover:text-white transition-colors">
                          {event}
                        </p>
                      </div>
                    );
                  })}
                </div>
                )}
              </div>
            </NexusHudPanel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
