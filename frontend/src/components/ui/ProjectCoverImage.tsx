'use client';

import React, { useMemo, useState } from 'react';
import { Cpu } from 'lucide-react';

interface ProjectCoverImageProps {
  coverImage?: string;
  gallery?: string[];
  title: string;
  fallbackLabel: string;
  iconSize?: number;
}

export default function ProjectCoverImage({
  coverImage,
  gallery,
  title,
  fallbackLabel,
  iconSize = 24,
}: ProjectCoverImageProps) {
  const candidates = useMemo(
    () => Array.from(new Set([coverImage, ...(gallery ?? [])].filter((u): u is string => Boolean(u)))),
    [coverImage, gallery]
  );
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const activeSrc = candidates.find((u) => !failedMap[u]);

  if (!activeSrc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.14),transparent_70%)] px-4 text-center">
        <Cpu size={iconSize} className="text-cyan-400/75" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300/80 line-clamp-1">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={activeSrc}
      alt={title}
      loading="lazy"
      onError={() => setFailedMap((prev) => ({ ...prev, [activeSrc]: true }))}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
