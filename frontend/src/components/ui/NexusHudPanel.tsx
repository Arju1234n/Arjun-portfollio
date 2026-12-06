'use client';

import React, { useCallback, useRef, useState } from 'react';

interface NexusHudPanelProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
  enableTilt?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export default function NexusHudPanel({
  children,
  className = '',
  label,
  enableTilt = false,
  active = false,
  onClick,
}: NexusHudPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: -300, y: -300 });
  const [tilt, setTilt] = useState('');

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCoords({ x, y });

      if (enableTilt) {
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        setTilt(`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(4px)`);
      }
    },
    [enableTilt]
  );

  const handlePointerLeave = useCallback(() => {
    setCoords({ x: -300, y: -300 });
    if (enableTilt) {
      setTilt('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    }
  }, [enableTilt]);

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      style={{
        transform: tilt || undefined,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
      }}
      className={`relative overflow-hidden border bg-[#030712]/78 backdrop-blur-xl ${
        active
          ? 'border-cyan-400/65 shadow-[0_0_36px_rgba(56,189,248,0.16)]'
          : 'border-cyan-500/20 hover:border-cyan-400/45'
      } ${className}`}
    >
      {/* Precision HUD Corner Reticles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400/60"
      />

      {/* Cursor-tracked cyan rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, rgba(56, 189, 248, 0.11), transparent 65%)`,
        }}
      />

      {/* Top hairline telemetry bar */}
      {label && (
        <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-2 border-b border-cyan-500/15 bg-cyan-950/15">
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-cyan-300/80 truncate min-w-0">
            {label}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400/70 flex-shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80" />
            ONLINE
          </span>
        </div>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
