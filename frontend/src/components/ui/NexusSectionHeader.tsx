'use client';

import React from 'react';
import Reveal from '../Reveal';

interface NexusSectionHeaderProps {
  index: string;
  tag: string;
  title: string;
  accentWord: string;
  description?: string;
  rightSlot?: React.ReactNode;
}

export default function NexusSectionHeader({
  index,
  tag,
  title,
  accentWord,
  description,
  rightSlot,
}: NexusSectionHeaderProps) {
  return (
    <Reveal>
      <div className="mb-10 md:mb-12">
        <div className="flex items-center gap-3 mb-4">
          <span className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
            {index}
          </span>
          <span className="h-px w-8 bg-gradient-to-r from-cyan-400/70 to-transparent" aria-hidden="true" />
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-cyan-300/85">
            {tag}
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2
              className="font-bold tracking-tight text-white"
              style={{
                fontFamily: 'var(--font-display), var(--font-inter), sans-serif',
                fontSize: 'clamp(1.9rem, 4vw, 3rem)',
                lineHeight: 1.1,
                letterSpacing: '-0.025em',
              }}
            >
              {title}{' '}
              <span
                className="text-cyan-400"
                style={{
                  textShadow: '0 0 24px rgba(56, 189, 248, 0.28)',
                }}
              >
                {accentWord}
              </span>
            </h2>
            {description && (
              <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
        </div>
      </div>
    </Reveal>
  );
}
