'use client';
// src/components/Skills.tsx
// 05. Technical Skills — Interactive 3D technology constellation + 3D tilt HUD category matrix.

import React, { useMemo, useState } from 'react';
import { Cpu } from 'lucide-react';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import SkillsOrbitCanvas, { type SkillNode } from './3d/SkillsOrbitCanvas';
import { SKILLS_DATA, SKILL_DESCRIPTIONS } from '@/data/skills';
import { useSkills, useSkillCategories } from '@/hooks/usePortfolioData';

export default function Skills() {
  const {
    data: apiSkills,
    loading: skillsLoading,
    error: skillsError,
    hasLoaded: skillsLoaded,
  } = useSkills();
  const {
    data: apiCategories,
    loading: catsLoading,
    error: catsError,
    hasLoaded: catsLoaded,
  } = useSkillCategories();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedSkill, setSelectedSkill] = useState<string>('AI Agents');

  const isLoading = (skillsLoading || catsLoading) && !(skillsLoaded && catsLoaded);
  const bothLoaded = skillsLoaded && catsLoaded;
  const hasOfflineError = !bothLoaded && !isLoading && Boolean(skillsError || catsError);

  const categories = useMemo(() => {
    if (bothLoaded) {
      if (!apiCategories.length || !apiSkills.length) return [];
      return apiCategories
        .map((cat, idx) => {
          const seen = new Set<string>();
          const items = apiSkills
            .filter((s) => {
              const cid = typeof s.categoryId === 'string' ? s.categoryId : s.categoryId?._id;
              return cid === cat._id;
            })
            .map((s) => s.name.trim())
            .filter((name) => {
              const key = name.toLowerCase();
              if (!name || seen.has(key)) return false;
              seen.add(key);
              return true;
            });
          return {
            id: cat._id,
            title: cat.name,
            color: SKILLS_DATA[idx % SKILLS_DATA.length]?.color ?? '#38bdf8',
            items,
          };
        })
        .filter((cat) => cat.items.length > 0);
    }
    return hasOfflineError ? SKILLS_DATA : [];
  }, [apiCategories, apiSkills, bothLoaded, hasOfflineError]);

  const orbitNodes: SkillNode[] = useMemo(() => {
    const seen = new Set<string>();
    return categories.flatMap((cat) =>
      cat.items
        .filter((item) => {
          const key = item.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map((item) => ({
          label: item,
          category: cat.title,
          color: cat.color,
        }))
    );
  }, [categories]);

  const filterNames = ['All', ...categories.map((c) => c.title)];
  const effectiveCategory =
    activeCategory === 'All' || categories.some((c) => c.title === activeCategory)
      ? activeCategory
      : 'All';
  const effectiveSelectedSkill = orbitNodes.some((n) => n.label === selectedSkill)
    ? selectedSkill
    : (orbitNodes[0]?.label ?? '');
  const selectedCategory =
    orbitNodes.find((n) => n.label === effectiveSelectedSkill)?.category ?? 'Core Stack';

  return (
    <section id="skills" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="05"
          tag="TECH CONSTELLATION // MATRIX"
          title="Technologies I"
          accentWord="Work With"
          description="Technologies and tools I use to build web applications, AI-powered systems, and cloud-ready software."
          rightSlot={
            <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-cyan-500/25 bg-[#030712]/70 font-mono text-[11px] text-cyan-300">
              <Cpu size={13} className="text-cyan-400" />
              <span>{orbitNodes.length} ACTIVE NODES</span>
            </div>
          }
        />

        {isLoading ? (
          <div className="h-64 border border-cyan-500/20 bg-[#030712]/60 animate-pulse" />
        ) : categories.length === 0 ? (
          <NexusHudPanel label="TECH_MATRIX // SKILLS">
            <div className="p-8 sm:p-10 text-center space-y-2">
              <p className="font-mono text-sm text-white">No skills published yet</p>
              <p className="text-xs text-slate-400">
                Skills and categories managed through the Admin Dashboard appear here automatically.
              </p>
            </div>
          </NexusHudPanel>
        ) : (
          <>
            {/* Category Filter Telemetry Strip */}
            <div className="flex flex-wrap gap-2 mb-8">
              {filterNames.map((name) => {
                const active = effectiveCategory === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setActiveCategory(name)}
                    className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider border transition-all cursor-pointer ${
                      active
                        ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                        : 'border-cyan-500/20 bg-[#030712]/65 text-slate-300 hover:border-cyan-400/45 hover:text-cyan-200'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-6 items-start">
              <div className="space-y-4">
                <SkillsOrbitCanvas
                  nodes={orbitNodes}
                  activeCategory={effectiveCategory}
                  selectedSkill={effectiveSelectedSkill}
                  onSelectSkill={setSelectedSkill}
                />

                {/* Interactive Skill Inspector */}
                <NexusHudPanel active label={`SELECTED_TECH // ${selectedCategory.toUpperCase()}`}>
                  <div className="p-5">
                    <p className="text-base font-bold text-white">{effectiveSelectedSkill}</p>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                      {SKILL_DESCRIPTIONS[effectiveSelectedSkill] ??
                        'Applied in production full-stack, AI, and cloud engineering workflows.'}
                    </p>
                  </div>
                </NexusHudPanel>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {categories
                  .filter((c) => effectiveCategory === 'All' || c.title === effectiveCategory)
                  .map((cat, idx) => (
                    <NexusHudPanel
                      key={cat.id}
                      enableTilt
                      active={effectiveCategory === cat.title}
                      label={`MODULE_${String(idx + 1).padStart(2, '0')} // ${cat.title.toUpperCase()}`}
                      className="h-full"
                    >
                      <div className="p-5 flex flex-col justify-between gap-4 h-full">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold tracking-tight text-white">
                            {cat.title}
                          </h3>
                          <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: cat.color, boxShadow: `0 0 12px ${cat.color}` }}
                          />
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {cat.items.map((skill) => {
                            const isSelected = effectiveSelectedSkill === skill;
                            return (
                              <button
                                key={skill}
                                type="button"
                                onClick={() => setSelectedSkill(skill)}
                                className={`px-2.5 py-1 text-xs font-mono border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'border-cyan-400 bg-cyan-400/20 text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                                    : 'border-cyan-500/20 bg-[#050b18]/80 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200'
                                }`}
                              >
                                {skill}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </NexusHudPanel>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
