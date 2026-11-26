'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { NexusScrollState } from './HeroAnimations';

const PARTICLES_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPower;
  uniform float uScroll;
  uniform vec3 uMouse3D;
  uniform vec3 uBurstOrigin;
  uniform float uBurstAge;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aDepth;
  attribute float aSeed;

  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 p = position;

    // Multi-depth orbital drift
    float orbit = uTime * (0.04 + aSeed * 0.04) * aDepth;
    float s = sin(orbit);
    float c = cos(orbit);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.45 + aSeed * 12.0) * 0.16 * aDepth;

    // Depth-based pointer parallax
    p.x += uMouse3D.x * 0.12 * aDepth;
    p.y += uMouse3D.y * 0.10 * aDepth;

    // Scroll depth pull toward the camera
    p.z += uScroll * 2.4 * aDepth;

    // Subtle localized cursor repulsion
    vec3 diff = p - uMouse3D;
    float d = length(diff);
    float push = smoothstep(2.6, 0.0, d);
    p += normalize(diff + vec3(0.0001)) * push * 0.45;

    // Click ripple displacement
    if (uBurstAge >= 0.0 && uBurstAge < 1.4) {
      vec3 bDiff = p - uBurstOrigin;
      float bDist = length(bDiff);
      float wave = exp(-pow(bDist - uBurstAge * 4.2, 2.0) * 1.8);
      p += normalize(bDiff + vec3(0.0001)) * wave * 0.75 * (1.0 - uBurstAge / 1.4);
    }

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (34.0 / max(1.2, -mvPos.z));

    vAlpha = uPower * smoothstep(24.0, 2.5, -mvPos.z) * (0.35 + aDepth * 0.55);
    vMix = aSeed;
  }
`;

const PARTICLES_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, 2.3);
    vec3 cyan = vec3(0.22, 0.75, 0.98);
    vec3 ice  = vec3(0.90, 0.96, 1.0);
    vec3 col  = mix(cyan, ice, smoothstep(0.6, 0.95, vMix));

    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

function seeded(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface ParticleFieldProps {
  count: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  burstRef: React.MutableRefObject<{ x: number; y: number; time: number } | null>;
  scrollStateRef: React.MutableRefObject<NexusScrollState>;
}

export default function ParticleField({
  count,
  pointerRef,
  burstRef,
  scrollStateRef,
}: ParticleFieldProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const geoRef = useRef<THREE.BufferGeometry>(null);

  const { positions, scales, depths, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const dp = new Float32Array(count);
    const sd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const layer = i % 3; // 3 parallax layers: near, mid, deep stars
      const radius = layer === 0 ? 2.5 + seeded(i * 3) * 4.5 : layer === 1 ? 5.5 + seeded(i * 3) * 6 : 9 + seeded(i * 3) * 8;
      const theta = seeded(i * 3 + 1) * Math.PI * 2;
      const phi = Math.acos(2 * seeded(i * 3 + 2) - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.65;
      pos[i * 3 + 2] = radius * Math.cos(phi) - 3.5;

      sc[i] = layer === 0 ? 1.5 + seeded(i * 5) * 1.6 : 0.7 + seeded(i * 5) * 1.2;
      dp[i] = layer === 0 ? 1.0 : layer === 1 ? 0.6 : 0.25;
      sd[i] = seeded(i * 7 + 4);
    }

    return { positions: pos, scales: sc, depths: dp, seeds: sd };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPower: { value: 1 },
      uScroll: { value: 0 },
      uMouse3D: { value: new THREE.Vector3(0, 0, 0) },
      uBurstOrigin: { value: new THREE.Vector3(0, 0, 0) },
      uBurstAge: { value: 10 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.75) : 1 },
    }),
    []
  );

  useEffect(() => {
    const geo = geoRef.current;
    return () => {
      geo?.dispose();
    };
  }, []);

  useFrame((state) => {
    if (!matRef.current) return;
    const t = state.clock.getElapsedTime();
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    matRef.current.uniforms.uTime.value = t;
    matRef.current.uniforms.uPower.value = scrollStateRef.current.powerLevel;
    matRef.current.uniforms.uScroll.value = scrollStateRef.current.scrollProgress;
    matRef.current.uniforms.uMouse3D.value.set(px * 4.2, py * 2.6, 0);

    const b = burstRef.current;
    if (b) {
      const age = performance.now() / 1000 - b.time;
      matRef.current.uniforms.uBurstAge.value = age;
      matRef.current.uniforms.uBurstOrigin.value.set(b.x * 4.2, b.y * 2.6, 0);
    } else {
      matRef.current.uniforms.uBurstAge.value = 10;
    }
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aDepth" args={[depths, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={PARTICLES_VERTEX}
        fragmentShader={PARTICLES_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
