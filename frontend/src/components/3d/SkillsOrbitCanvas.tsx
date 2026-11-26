'use client';

import React, { Suspense, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useVfx } from './VfxContext';

export interface SkillNode {
  label: string;
  category: string;
  color: string;
}

interface OrbitSceneProps {
  nodes: SkillNode[];
  activeCategory: string;
}

function SkillConstellation({ nodes, activeCategory }: OrbitSceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.12;
  });

  const positioned = useMemo(() => {
    const phi = Math.PI * (3 - Math.sqrt(5));
    return nodes.map((node, i) => {
      const y = 1 - (i / Math.max(nodes.length - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const r = 2.15;
      return {
        ...node,
        position: [
          Math.cos(theta) * radiusAtY * r,
          y * r * 0.85,
          Math.sin(theta) * radiusAtY * r,
        ] as [number, number, number],
      };
    });
  }, [nodes]);

  return (
    <group ref={groupRef}>
      {/* Central wireframe sphere */}
      <mesh>
        <icosahedronGeometry args={[0.95, 2]} />
        <meshStandardMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.22}
          emissive="#38bdf8"
          emissiveIntensity={0.35}
        />
      </mesh>

      {positioned.map((node) => {
        const isHighlighted = activeCategory === 'All' || node.category === activeCategory;
        return (
          <Float key={node.label} speed={1.5} floatIntensity={0.25}>
            <group position={node.position}>
              <mesh scale={isHighlighted ? 1 : 0.65}>
                <octahedronGeometry args={[0.11, 0]} />
                <meshStandardMaterial
                  color={node.color}
                  emissive={node.color}
                  emissiveIntensity={isHighlighted ? 1.2 : 0.25}
                  transparent
                  opacity={isHighlighted ? 0.95 : 0.3}
                />
              </mesh>
              <Html
                center
                distanceFactor={6.5}
                style={{
                  pointerEvents: 'none',
                  opacity: isHighlighted ? 1 : 0.28,
                  transition: 'opacity 250ms ease',
                }}
              >
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium whitespace-nowrap border border-slate-700/70 bg-slate-950/85 text-slate-100 backdrop-blur-md shadow-sm">
                  {node.label}
                </span>
              </Html>
            </group>
          </Float>
        );
      })}
    </group>
  );
}

function OrbitCanvasInner({ nodes, activeCategory }: OrbitSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.6], fov: 45 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 4]} intensity={1.8} color="#38bdf8" />
      <pointLight position={[-4, -4, 3]} intensity={1.5} color="#8b5cf6" />
      <SkillConstellation nodes={nodes} activeCategory={activeCategory} />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
    </Canvas>
  );
}

const DynamicOrbitCanvas = dynamic(() => Promise.resolve(OrbitCanvasInner), {
  ssr: false,
});

export default function SkillsOrbitCanvas({ nodes, activeCategory }: OrbitSceneProps) {
  const { reducedMotion, webglSupported } = useVfx();

  if (reducedMotion || !webglSupported) {
    return (
      <div className="h-[260px] rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 backdrop-blur-md flex flex-wrap items-center justify-center gap-2 p-6">
        {nodes
          .filter((n) => activeCategory === 'All' || n.category === activeCategory)
          .map((n) => (
            <span
              key={n.label}
              className="px-3 py-1 rounded-full text-xs font-mono border border-[var(--border-2)] bg-[var(--surface-2)] text-[var(--text-1)]"
            >
              {n.label}
            </span>
          ))}
      </div>
    );
  }

  return (
    <div className="h-[340px] sm:h-[380px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)]/45 backdrop-blur-md overflow-hidden relative">
      <div className="absolute top-3 left-4 z-10 text-[11px] font-mono text-[var(--text-3)]">
        Drag to rotate 3D skill constellation
      </div>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[var(--text-3)]">
            Loading 3D constellation...
          </div>
        }
      >
        <DynamicOrbitCanvas nodes={nodes} activeCategory={activeCategory} />
      </Suspense>
    </div>
  );
}
