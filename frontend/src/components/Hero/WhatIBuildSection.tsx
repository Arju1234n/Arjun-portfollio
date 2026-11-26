'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Bot, Cloud, Code2, Cpu, Layers } from 'lucide-react';
import NexusHudPanel from '../ui/NexusHudPanel';

interface Capability {
  id: string;
  code: string;
  title: string;
  summary: string;
  deliverables: string[];
  stackTags: string[];
  icon: React.ElementType;
}

const CAPABILITIES: Capability[] = [
  {
    id: 'fullstack',
    code: 'CAP_01',
    title: 'Full-Stack Web Applications',
    summary:
      'Responsive, high-performance web applications engineered end-to-end with clean component architecture and reliable data persistence.',
    deliverables: [
      'Next.js & React TypeScript interfaces',
      'End-to-end state & role-based dashboards',
      'Accessible, responsive desktop-to-mobile UX',
    ],
    stackTags: ['Next.js', 'React', 'TypeScript', 'MongoDB'],
    icon: Code2,
  },
  {
    id: 'ai-apps',
    code: 'CAP_02',
    title: 'AI-Powered Applications',
    summary:
      'Practical software products infused with Large Language Models, intelligent automation, and streaming AI user experiences.',
    deliverables: [
      'Context-aware conversational & copilot workflows',
      'Structured LLM output pipelines & evaluation',
      'Latency-conscious UI & safety fallbacks',
    ],
    stackTags: ['LLMs', 'TypeScript', 'Next.js', 'REST APIs'],
    icon: Cpu,
  },
  {
    id: 'genai-agents',
    code: 'CAP_03',
    title: 'GenAI & AI Agent Integration',
    summary:
      'Multi-step agentic workflows, retrieval-augmented generation, semantic search, and Model Context Protocol (MCP) tooling.',
    deliverables: [
      'Grounded RAG & vector retrieval pipelines',
      'Autonomous tool-calling AI Agent loops',
      'MCP server & external tool integrations',
    ],
    stackTags: ['RAG', 'AI Agents', 'Embeddings', 'MCP'],
    icon: Bot,
  },
  {
    id: 'backend-cloud',
    code: 'CAP_04',
    title: 'Backend APIs & Cloud Deployment',
    summary:
      'Secure RESTful services, database schema design, authentication, containerization, and automated deployment workflows.',
    deliverables: [
      'Node.js & Express.js REST API architecture',
      'JWT authentication, validation & rate limiting',
      'Docker containers, AWS & CI/CD pipelines',
    ],
    stackTags: ['Node.js', 'Express.js', 'Docker', 'AWS'],
    icon: Cloud,
  },
];

interface WhatIBuildSectionProps {
  onStartProject: () => void;
  reducedMotion: boolean;
}

export default function WhatIBuildSection({
  onStartProject,
  reducedMotion,
}: WhatIBuildSectionProps) {
  const [activeId, setActiveId] = useState<string>(CAPABILITIES[0].id);
  const active = CAPABILITIES.find((c) => c.id === activeId) ?? CAPABILITIES[0];
  const ActiveIcon = active.icon;

  return (
    <div id="home-what-i-build" className="container-lg py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-2.5">
            <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-cyan-400">
              ENGINEERING CAPABILITIES
            </span>
            <span className="h-px w-8 bg-gradient-to-r from-cyan-400/70 to-transparent" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-400">
              WHAT I BUILD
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
            From Architecture to{' '}
            <span
              className="text-cyan-400"
              style={{ textShadow: '0 0 22px rgba(56, 189, 248, 0.25)' }}
            >
              Intelligent Systems
            </span>
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
          Select a capability module below to inspect how I structure applications, AI workflows, and cloud backends.
        </p>
      </div>

      {/* Interactive 3D HUD Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          const isSelected = cap.id === activeId;
          return (
            <button
              key={cap.id}
              type="button"
              onClick={() => setActiveId(cap.id)}
              onMouseEnter={() => setActiveId(cap.id)}
              className="w-full text-left h-full flex flex-col cursor-pointer focus:outline-none"
            >
              <NexusHudPanel
                enableTilt={!reducedMotion}
                active={isSelected}
                label={cap.code}
                className="w-full h-full flex flex-col [&>*:last-child]:flex-1 [&>*:last-child]:flex [&>*:last-child]:flex-col"
              >
                <div className="p-5 flex flex-col justify-between gap-4 h-full">
                  <div>
                    <div
                      className={`w-10 h-10 border flex items-center justify-center mb-4 transition-colors ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-400/15 text-cyan-300 shadow-[0_0_18px_rgba(56,189,248,0.22)]'
                          : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <h3 className="text-base font-bold text-white mb-2 leading-snug">
                      {cap.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{cap.summary}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-cyan-500/15">
                    {cap.stackTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 border border-cyan-500/20 bg-[#050b18]/80 font-mono text-[10px] text-cyan-200/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </NexusHudPanel>
            </button>
          );
        })}
      </div>

      {/* Futuristic Interactive Architecture Readout Bar */}
      <NexusHudPanel label={`ACTIVE_MODULE // ${active.code} // ${active.title.toUpperCase()}`}>
        <div className="p-5 sm:p-6 grid md:grid-cols-[180px_1fr_auto] items-center gap-6">
          {/* Isometric CSS 3D Wireframe Matrix */}
          <div
            aria-hidden="true"
            className="hidden md:flex items-center justify-center relative h-28"
          >
            <div
              className="relative w-24 h-24 rounded-full border border-cyan-400/35 flex items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(3,7,18,0.85) 70%)',
                boxShadow: '0 0 28px rgba(56,189,248,0.16)',
              }}
            >
              <div
                className={`absolute inset-2 rounded-full border border-dashed border-cyan-300/35 ${
                  reducedMotion ? '' : 'animate-[spin_18s_linear_infinite]'
                }`}
              />
              <div
                className={`w-12 h-12 border border-cyan-400/50 bg-cyan-950/40 flex items-center justify-center rotate-45 ${
                  reducedMotion ? '' : 'transition-transform duration-500'
                }`}
              >
                <ActiveIcon size={20} className="text-cyan-300 -rotate-45" />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
              Core Engineering Scope
            </p>
            <ul className="grid sm:grid-cols-3 gap-2.5">
              {active.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 border border-cyan-500/20 bg-[#050b18]/75 px-3 py-2 text-xs text-slate-200"
                >
                  <Layers size={13} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 border border-cyan-400/45 bg-cyan-400/10 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            Build With Me <ArrowUpRight size={14} />
          </button>
        </div>
      </NexusHudPanel>
    </div>
  );
}
