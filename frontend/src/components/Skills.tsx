'use client';
// src/components/Skills.tsx
// Interactive 3D technology universe + clickable skill inspector.

import React, { useMemo, useState } from 'react';
import Reveal from './Reveal';
import SpotlightCard from './ui/SpotlightCard';
import SkillsOrbitCanvas, { type SkillNode } from './3d/SkillsOrbitCanvas';
import { SKILLS_DATA, SKILL_DESCRIPTIONS } from '@/data/skills';
import { useSkills, useSkillCategories } from '@/hooks/usePortfolioData';

export default function Skills() {
  const { data: apiSkills } = useSkills();
  const { data: apiCategories } = useSkillCategories();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedSkill, setSelectedSkill] = useState<string>('AI Agents');

  const categories = useMemo(() => {
    if (apiCategories.length && apiSkills.length) {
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
    return SKILLS_DATA;
  }, [apiCategories, apiSkills]);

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

  return (
    <section id="skills" className="section-pad bg-transparent">
      <div className="container-lg">
        <Reveal>
          <div className="flex items-center gap-3 mb-4">
            <span className="section-eyebrow">05</span>
            <span className="w-5 h-px bg-slate-700" />
            <span className="section-eyebrow">Technical Skills</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                Technologies I <span className="text-sky-400">Work With</span>
              </h2>
              <p className="text-sm sm:text-base mt-2 text-slate-300 max-w-2xl">
                Technologies and tools I use to build web applications, AI-powered systems, and cloud-ready software.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {filterNames.map((name) => {
                const active = activeCategory === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setActiveCategory(name)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-400/15 border-sky-400/50 text-sky-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-6 items-start">
          <div className="space-y-4">
            <Reveal>
              <SkillsOrbitCanvas nodes={orbitNodes} activeCategory={activeCategory} />
            </Reveal>

            {/* Interactive Skill Inspector */}
            <div className="rounded-2xl border border-sky-400/30 bg-slate-950/70 backdrop-blur-xl p-5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-sky-400 mb-1">
                Selected Technology
              </p>
              <p className="text-base font-bold text-white">{selectedSkill}</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                {SKILL_DESCRIPTIONS[selectedSkill] ??
                  'Applied in production full-stack, AI, and cloud engineering workflows.'}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {categories
              .filter((c) => activeCategory === 'All' || c.title === activeCategory)
              .map((cat) => (
                <Reveal key={cat.id}>
                  <SpotlightCard className="bento-cell p-5 h-full backdrop-blur-xl bg-slate-950/60 border-slate-800/80">
                    <div className="flex items-center justify-between mb-3.5">
                      <h3 className="text-sm font-semibold tracking-tight text-white">
                        {cat.title}
                      </h3>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: cat.color, boxShadow: `0 0 12px ${cat.color}` }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.items.map((skill) => {
                        const isSelected = selectedSkill === skill;
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => setSelectedSkill(skill)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-sky-400/50'
                            }`}
                          >
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
