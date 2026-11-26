'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useVfx } from './VfxContext';

interface HoloCoreProps {
  activeIndex: number;
  hovered: boolean;
}

function HoloProjectMatrix({ activeIndex, hovered }: HoloCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  const colors = useMemo(
    () => ['#38bdf8', '#22d3ee', '#60a5fa', '#7dd3fc'],
    []
  );
  const accent = colors[activeIndex % colors.length];

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const speed = hovered ? 1.8 : 0.7;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45 * speed;
      groupRef.current.rotation.x = Math.sin(t * 0.6) * 0.18;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.55 * speed;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= delta * 0.42 * speed;
    }
  });

  return (
    <group>
      {/* Projector Base Pedestal Ring */}
      <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.55, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.72, 36]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      <Float speed={1.6} floatIntensity={0.4}>
        <group ref={groupRef}>
          {/* Inner Holographic Core */}
          <mesh>
            <octahedronGeometry args={[0.78, 1]} />
            <meshStandardMaterial
              color="#082f49"
              emissive={accent}
              emissiveIntensity={hovered ? 1.4 : 0.85}
              metalness={0.85}
              roughness={0.2}
              wireframe
            />
          </mesh>

          {/* Outer Gyroscopic Projection Rings */}
          <mesh ref={ringARef} rotation={[Math.PI / 3, 0.25, 0]}>
            <torusGeometry args={[1.25, 0.018, 12, 72]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={1.1}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={ringBRef} rotation={[-Math.PI / 4, -0.3, 0]}>
            <torusGeometry args={[1.05, 0.014, 12, 64]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#7dd3fc"
              emissiveIntensity={0.9}
              metalness={0.9}
              roughness={0.15}
            />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function HoloCanvasInner({
  activeIndex,
  hovered,
  active,
}: {
  activeIndex: number;
  hovered: boolean;
  active: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.15, 4.4], fov: 42 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 3, 3]} intensity={2.0} color="#38bdf8" />
      <pointLight position={[-3, -2, 2]} intensity={1.4} color="#0284c7" />
      <HoloProjectMatrix activeIndex={activeIndex} hovered={hovered} />
    </Canvas>
  );
}

const DynamicHoloCanvas = dynamic(() => Promise.resolve(HoloCanvasInner), {
  ssr: false,
});

function HoloFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-36 h-36 rounded-full border border-cyan-400/35 flex items-center justify-center">
        <div className="w-24 h-24 rounded-full border border-cyan-300/25 flex items-center justify-center">
          <div className="w-10 h-10 rotate-45 border border-cyan-400/60 bg-cyan-500/10" />
        </div>
      </div>
    </div>
  );
}

export default function ProjectsHoloStage({
  activeIndex,
  hovered,
}: {
  activeIndex: number;
  hovered: boolean;
}) {
  const { reducedMotion, webglSupported } = useVfx();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-full h-56 sm:h-64 relative select-none"
    >
      {!reducedMotion && webglSupported ? (
        <Suspense fallback={<HoloFallback />}>
          <DynamicHoloCanvas activeIndex={activeIndex} hovered={hovered} active={inView} />
        </Suspense>
      ) : (
        <HoloFallback />
      )}
    </div>
  );
}
