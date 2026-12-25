'use client';
// src/components/Education.tsx
// 06. Education — Digital Learning Archive.

import React from 'react';
import { GraduationCap, Calendar, MapPin, BookOpen } from 'lucide-react';
import Reveal from './Reveal';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { EDUCATION_DATA } from '@/data/education';
import { useEducation } from '@/hooks/usePortfolioData';

export default function Education() {
  const { data: apiEducation, loading, error, hasLoaded } = useEducation();

  const mappedEducation = apiEducation.map((e) => {
    const start = e.startYear || e.startDate || '2023';
    const end = e.endYear || e.endDate;
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const degreeTitle =
      e.field && !normalize(e.degree).includes(normalize(e.field))
        ? `${e.degree} — ${e.field}`
        : e.degree;
    return {
      id: e._id,
      degree: degreeTitle,
      institution: e.institution,
      location: e.location || 'Bhojpur, Bihar, India',
      period: e.current
        ? `${start}–${end || 'Present'}`
        : end
          ? `${start}–${end}`
          : start,
      description: e.description?.trim() ?? '',
      relevantCourses: Array.isArray(e.relevantCourses) ? e.relevantCourses : [],
    };
  });

  const items = hasLoaded
    ? mappedEducation
    : !loading && error
      ? EDUCATION_DATA
      : [];

  return (
    <section id="education" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="06"
          tag="DIGITAL LEARNING ARCHIVE"
          title="Academic"
          accentWord="Foundation"
          description="Computer Science & Engineering curriculum and foundational systems coursework."
        />

        {loading && !hasLoaded && (
          <div className="h-44 border border-cyan-500/20 bg-[#030712]/60 animate-pulse mb-6" />
        )}

        {hasLoaded && !loading && items.length === 0 && (
          <Reveal>
            <NexusHudPanel label="ARCHIVE_FEED // ACADEMIC_ARCHIVE">
              <div className="p-8 sm:p-10 text-center space-y-2">
                <p className="font-mono text-sm text-white">No education entries published yet</p>
                <p className="text-xs text-slate-400">
                  Academic records published in the Admin Dashboard appear here automatically.
                </p>
              </div>
            </NexusHudPanel>
          </Reveal>
        )}

        <div className="space-y-6">
          {items.map((edu, idx) => (
            <Reveal key={edu.id}>
              <NexusHudPanel label={`RECORD_0${idx + 1} // ACADEMIC_ARCHIVE`}>
                <div className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center flex-shrink-0 text-cyan-300">
                        <GraduationCap size={22} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{edu.degree}</h3>
                        <p className="text-sm font-medium mt-0.5 text-cyan-300">{edu.institution}</p>
                        <div className="flex flex-wrap items-center gap-4 mt-2 font-mono text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={12} className="text-cyan-400" aria-hidden="true" />{' '}
                            {edu.period}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={12} className="text-cyan-400" aria-hidden="true" />{' '}
                            {edu.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="self-start px-3 py-1 border border-cyan-500/30 bg-cyan-950/20 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                      STATUS // ENROLLED
                    </span>
                  </div>

                  {/* Animated data divider */}
                  <div className="h-px w-full bg-gradient-to-r from-cyan-400/50 via-cyan-500/15 to-transparent mb-5" />

                  {edu.description && (
                    <p className="text-sm sm:text-base leading-relaxed text-slate-300 mb-6">
                      {edu.description}
                    </p>
                  )}

                  {edu.relevantCourses.length > 0 && (
                    <div>
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] mb-3 flex items-center gap-2 text-cyan-300">
                        <BookOpen size={13} className="text-cyan-400" aria-hidden="true" /> Relevant Coursework
                      </h4>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {edu.relevantCourses.map((c, cIdx) => (
                          <div
                            key={c}
                            className="flex items-center gap-2.5 px-3 py-2 border border-cyan-500/20 bg-[#050b18]/75 font-mono text-xs text-slate-200"
                          >
                            <span className="text-[10px] text-cyan-400">
                              {String(cIdx + 1).padStart(2, '0')}
                            </span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </NexusHudPanel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
