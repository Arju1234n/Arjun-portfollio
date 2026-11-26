'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { NexusScrollState } from './HeroAnimations';

const REACTOR_CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vEnergy;

  void main() {
    vec3 pos = position;
    float wave = sin(pos.x * 4.5 + uTime * 2.2) * cos(pos.y * 4.5 - uTime * 1.7) * sin(pos.z * 4.5 + uTime * 1.9);
    float disp = wave * (0.07 + uPulse * 0.14);
    vec3 displaced = pos + normal * disp;

    vEnergy = wave * 0.5 + 0.5;
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const REACTOR_CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vEnergy;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normalize(vNormal))), 2.4);

    vec3 deepCore = vec3(0.02, 0.08, 0.18);
    vec3 cyanArc  = vec3(0.18, 0.78, 0.98);
    vec3 iceWhite = vec3(0.88, 0.97, 1.0);

    float arc = smoothstep(0.45, 0.88, vEnergy);
    vec3 col = mix(deepCore, cyanArc, arc * 0.85);
    col += cyanArc * fresnel * (1.35 + uPulse * 1.1);
    col += iceWhite * pow(fresnel, 4.0) * (0.65 + uPulse * 0.75);
    col *= uPower;

    gl_FragColor = vec4(col, 0.92);
  }
`;

interface EnergyReactorProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  pulseRef: React.MutableRefObject<number>;
  scrollStateRef: React.MutableRefObject<NexusScrollState>;
  isMobile: boolean;
}

export default function EnergyReactor({
  pointerRef,
  pulseRef,
  scrollStateRef,
  isMobile,
}: EnergyReactorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);

  const shardCount = isMobile ? 20 : 44;

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uPower: { value: 1 },
    }),
    []
  );

  // Procedural energy conduit tube curves
  const conduitGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * (1.65 + Math.sin(a * 3) * 0.14),
          Math.sin(a * 2) * 0.36,
          Math.sin(a) * (1.65 + Math.cos(a * 3) * 0.14)
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 96, 0.014, 8, true);
  }, []);

  const shardSeeds = useMemo(() => {
    return Array.from({ length: shardCount }, (_, i) => {
      const a = (i / shardCount) * Math.PI * 2;
      const layer = i % 3;
      return {
        angle: a,
        radius: 1.95 + layer * 0.34,
        yOffset: ((i % 7) - 3) * 0.22,
        speed: (0.18 + (i % 5) * 0.06) * (i % 2 === 0 ? 1 : -1),
        scale: 0.035 + (i % 4) * 0.015,
      };
    });
  }, [shardCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      conduitGeo.dispose();
    };
  }, [conduitGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const scroll = scrollStateRef.current.scrollProgress;
    const power = scrollStateRef.current.powerLevel;

    // Smooth decay for click pulse
    pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 0, Math.min(1, delta * 3.5));

    if (coreMatRef.current) {
      coreMatRef.current.uniforms.uTime.value = t;
      coreMatRef.current.uniforms.uPulse.value = pulseRef.current;
      coreMatRef.current.uniforms.uPower.value = power;
    }

    if (rootRef.current) {
      // Positioned cleanly to the right on desktop so oversized typography never gets covered
      const targetX = isMobile ? 0.15 : 1.95 - scroll * 0.9;
      const targetY = isMobile ? 0.55 : -0.05 + scroll * 0.25;
      const targetScale = (isMobile ? 0.72 : 1.06) * (0.85 + power * 0.15) * (1 + pulseRef.current * 0.06);

      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, 0.06);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, 0.06);
      rootRef.current.scale.setScalar(targetScale);

      // Subtle cursor-driven tilt
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        px * 0.42 + t * 0.08,
        0.05
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -py * 0.28 + Math.sin(t * 0.35) * 0.06,
        0.05
      );
    }

    const speedBoost = 1 + pulseRef.current * 1.8;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.24 * speedBoost;
      outerRingRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.18;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z -= delta * 0.34 * speedBoost;
      midRingRef.current.rotation.y += delta * 0.22 * speedBoost;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x += delta * 0.45 * speedBoost;
      innerRingRef.current.rotation.y -= delta * 0.28 * speedBoost;
    }

    if (shardsRef.current) {
      for (let i = 0; i < shardCount; i++) {
        const s = shardSeeds[i];
        const a = s.angle + t * s.speed + scroll * 1.5;
        dummy.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(t * 1.2 + i) * 0.12,
          Math.sin(a) * s.radius
        );
        dummy.rotation.set(t * 0.7 + i, t * 0.9 + i, 0);
        dummy.scale.setScalar(s.scale * (1 + pulseRef.current * 0.55));
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} position={[isMobile ? 0.15 : 1.95, isMobile ? 0.55 : -0.05, 0]}>
      {/* Central Holographic Crystalline Core (TorusKnot + shader, not a simple sphere) */}
      <mesh>
        <torusKnotGeometry args={[0.58, 0.19, isMobile ? 96 : 160, isMobile ? 20 : 32, 2, 3]} />
        <shaderMaterial
          ref={coreMatRef}
          vertexShader={REACTOR_CORE_VERTEX}
          fragmentShader={REACTOR_CORE_FRAGMENT}
          uniforms={coreUniforms}
          transparent
        />
      </mesh>

      {/* Inner faceted containment lattice */}
      <mesh scale={1.08}>
        <octahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.22}
          emissive="#0284c7"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Energy Conduit Stream */}
      <mesh geometry={conduitGeo}>
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.25}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* 3 Counter-Rotating Metallic Gyroscopic Rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.25, 0]}>
        <torusGeometry args={[1.82, 0.032, 16, 120]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.92}
          roughness={0.18}
          emissive="#0369a1"
          emissiveIntensity={0.35}
        />
      </mesh>

      <mesh ref={midRingRef} rotation={[-Math.PI / 4, 0.5, 0]}>
        <torusGeometry args={[1.48, 0.022, 16, 100]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.95}
          roughness={0.12}
          emissive="#38bdf8"
          emissiveIntensity={0.55}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[0.4, -Math.PI / 3, 0]}>
        <torusGeometry args={[1.18, 0.016, 12, 88]} />
        <meshStandardMaterial
          color="#38bdf8"
          metalness={0.85}
          roughness={0.2}
          emissive="#7dd3fc"
          emissiveIntensity={0.95}
        />
      </mesh>

      {/* Instanced Orbital Fragments (Single Draw Call) */}
      <instancedMesh ref={shardsRef} args={[undefined, undefined, shardCount]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#bae6fd"
          metalness={0.88}
          roughness={0.15}
          emissive="#38bdf8"
          emissiveIntensity={0.85}
        />
      </instancedMesh>
    </group>
  );
}
