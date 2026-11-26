'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import EnergyReactor from './EnergyReactor';
import ParticleField from './ParticleField';
import EnergyEffects from './EnergyEffects';
import type { NexusScrollState } from './HeroAnimations';

interface CameraRigProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollStateRef: React.MutableRefObject<NexusScrollState>;
  isMobile: boolean;
}

function CameraRig({ pointerRef, scrollStateRef, isMobile }: CameraRigProps) {
  useFrame((state) => {
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const scroll = scrollStateRef.current.scrollProgress;

    const baseZ = isMobile ? 6.6 : 5.8;
    const targetX = px * 0.42 + scroll * 0.65;
    const targetY = py * 0.28 - scroll * 0.15;
    const targetZ = baseZ - scroll * 2.1;

    const cam = state.camera;
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, targetX, 0.05),
      THREE.MathUtils.lerp(cam.position.y, targetY, 0.05),
      THREE.MathUtils.lerp(cam.position.z, targetZ, 0.05)
    );
    cam.lookAt(isMobile ? 0.1 : 1.05 - scroll * 0.4, 0, 0);
  });

  return null;
}

export interface HeroSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  pulseRef: React.MutableRefObject<number>;
  burstRef: React.MutableRefObject<{ x: number; y: number; time: number } | null>;
  scrollStateRef: React.MutableRefObject<NexusScrollState>;
  active: boolean;
}

export default function HeroScene({
  pointerRef,
  pulseRef,
  burstRef,
  scrollStateRef,
  active,
}: HeroSceneProps) {
  const [tier, setTier] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const frameDropsRef = useRef(0);
  const [reducedParticles, setReducedParticles] = useState(false);

  useEffect(() => {
    const updateTier = () => {
      const w = window.innerWidth;
      if (w < 768) setTier('mobile');
      else if (w < 1100) setTier('tablet');
      else setTier('desktop');
    };
    updateTier();
    window.addEventListener('resize', updateTier);
    return () => window.removeEventListener('resize', updateTier);
  }, []);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let last = performance.now();
    let checks = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (dt > 45) frameDropsRef.current += 1;
      checks += 1;
      if (checks < 90) {
        rafId = requestAnimationFrame(tick);
      } else if (frameDropsRef.current > 20) {
        setReducedParticles(true);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  const isMobile = tier === 'mobile';
  const baseCount = tier === 'desktop' ? 3600 : tier === 'tablet' ? 2000 : 900;
  const particleCount = reducedParticles ? Math.floor(baseCount * 0.55) : baseCount;

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, isMobile ? 6.6 : 5.8], fov: 44 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <CameraRig
        pointerRef={pointerRef}
        scrollStateRef={scrollStateRef}
        isMobile={isMobile}
      />

      <EnergyEffects
        pointerRef={pointerRef}
        burstRef={burstRef}
        enablePostProcessing={tier === 'desktop' && !reducedParticles}
      />

      <EnergyReactor
        pointerRef={pointerRef}
        pulseRef={pulseRef}
        scrollStateRef={scrollStateRef}
        isMobile={isMobile}
      />

      <ParticleField
        count={particleCount}
        pointerRef={pointerRef}
        burstRef={burstRef}
        scrollStateRef={scrollStateRef}
      />

      {/* 100% Procedural Environment (zero external HDR network fetches) */}
      <Environment resolution={128}>
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#38bdf8"
          scale={[6, 6, 1]}
          position={[0, 4, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#e0f2fe"
          scale={[8, 2, 1]}
          position={[5, 2, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#0284c7"
          scale={[8, 3, 1]}
          position={[-5, -3, -2]}
          target={[0, 0, 0]}
        />
      </Environment>
    </Canvas>
  );
}
