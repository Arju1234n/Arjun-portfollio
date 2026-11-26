'use client';

import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useVfx } from './VfxContext';

const STAR_COUNT = 420;
const STAR_POSITIONS = (() => {
  const arr = new Float32Array(STAR_COUNT * 3);
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < STAR_COUNT; i++) {
    arr[i * 3] = (nextRand() - 0.5) * 28;
    arr[i * 3 + 1] = (nextRand() - 0.5) * 22;
    arr[i * 3 + 2] = (nextRand() - 0.5) * 14 - 4;
  }
  return arr;
})();

function StarField() {
  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.015;
    pointsRef.current.rotation.x = Math.sin(t * 0.02) * 0.04;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[STAR_POSITIONS, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#93c5fd"
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function SpaceBackdrop() {
  const { reducedMotion, webglSupported } = useVfx();

  if (reducedMotion || !webglSupported) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 opacity-65"
    >
      <Suspense fallback={null}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6], fov: 50 }}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        >
          <StarField />
        </Canvas>
      </Suspense>
    </div>
  );
}
