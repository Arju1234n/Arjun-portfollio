'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useVfx } from './VfxContext';

function seededRand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function AmbientStars({ isMobile }: { isMobile: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const { pointerNdcRef, scrollProgressRef } = useVfx();

  const count = isMobile ? 280 : 650;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (seededRand(i * 3 + 1) - 0.5) * 26;
      arr[i * 3 + 1] = (seededRand(i * 3 + 2) - 0.5) * 20;
      arr[i * 3 + 2] = (seededRand(i * 3 + 3) - 0.5) * 14 - 4;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    const s = scrollProgressRef.current;
    // Fade ambient stars in gently below hero so hero owns the Nexus 3D universe
    pointsRef.current.rotation.y = t * 0.015 + pointerNdcRef.current.x * 0.08;
    pointsRef.current.rotation.x = pointerNdcRef.current.y * 0.05 - s * 0.25;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#7dd3fc"
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function UniverseScene() {
  const { quality } = useVfx();
  const isMobile = quality === 'mobile';

  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 6], fov: 48 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      className="w-full h-full"
    >
      <AmbientStars isMobile={isMobile} />
    </Canvas>
  );
}
