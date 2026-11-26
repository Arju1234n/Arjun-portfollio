'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

interface EnergyEffectsProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  burstRef: React.MutableRefObject<{ x: number; y: number; time: number } | null>;
  enablePostProcessing: boolean;
}

export default function EnergyEffects({
  pointerRef,
  burstRef,
  enablePostProcessing,
}: EnergyEffectsProps) {
  const pointerLightRef = useRef<THREE.PointLight>(null);
  const rippleMeshRef = useRef<THREE.Mesh>(null);
  const monolithsRef = useRef<THREE.InstancedMesh>(null);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  // Distant architectural sci-fi monolith silhouettes for spatial depth
  const monoliths = useMemo(() => {
    const list = [
      { pos: [-7.5, -2.5, -9.5], scale: [0.55, 6.5, 0.55], rot: 0.15 },
      { pos: [-5.8, -3.2, -11.0], scale: [0.4, 4.8, 0.4], rot: -0.1 },
      { pos: [7.8, -2.2, -10.5], scale: [0.65, 7.2, 0.65], rot: -0.2 },
      { pos: [5.4, -3.5, -12.0], scale: [0.45, 5.2, 0.45], rot: 0.1 },
      { pos: [0.6, -4.0, -13.5], scale: [0.9, 4.2, 0.9], rot: 0.3 },
    ];
    const dummy = new THREE.Object3D();
    return list.map((m) => {
      dummy.position.set(m.pos[0], m.pos[1], m.pos[2]);
      dummy.rotation.set(0, m.rot, 0);
      dummy.scale.set(m.scale[0], m.scale[1], m.scale[2]);
      dummy.updateMatrix();
      return dummy.matrix.clone();
    });
  }, []);

  const monolithsInitialized = useRef(false);

  useFrame(() => {
    // Cursor-reactive volumetric point light
    tmpPos.set(pointerRef.current.x * 4.8, pointerRef.current.y * 3.0, 2.8);
    if (pointerLightRef.current) {
      pointerLightRef.current.position.lerp(tmpPos, 0.12);
    }

    // Set instanced monolith matrices once
    if (monolithsRef.current && !monolithsInitialized.current) {
      monoliths.forEach((mat, i) => monolithsRef.current!.setMatrixAt(i, mat));
      monolithsRef.current.instanceMatrix.needsUpdate = true;
      monolithsInitialized.current = true;
    }

    // Localized energy ripple ring on click
    if (rippleMeshRef.current) {
      const b = burstRef.current;
      if (b) {
        const age = performance.now() / 1000 - b.time;
        if (age >= 0 && age < 0.85) {
          rippleMeshRef.current.visible = true;
          rippleMeshRef.current.position.set(b.x * 3.8, b.y * 2.2, 0.5);
          const s = 0.25 + age * 2.2;
          rippleMeshRef.current.scale.setScalar(s);
          const mat = rippleMeshRef.current.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, 0.75 * (1 - age / 0.85));
        } else {
          rippleMeshRef.current.visible = false;
        }
      } else {
        rippleMeshRef.current.visible = false;
      }
    }
  });

  return (
    <>
      <fog attach="fog" args={['#030612', 6, 22]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[4, 6, 4]} intensity={1.1} color="#e0f2fe" />
      <pointLight ref={pointerLightRef} intensity={2.6} distance={9} color="#38bdf8" />
      <pointLight position={[-4, -2, -3]} intensity={1.4} color="#0284c7" />

      {/* Distant dark sci-fi monoliths */}
      <instancedMesh ref={monolithsRef} args={[undefined, undefined, monoliths.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#071024"
          metalness={0.75}
          roughness={0.35}
          emissive="#082f49"
          emissiveIntensity={0.25}
        />
      </instancedMesh>

      {/* Localized click energy ripple */}
      <mesh ref={rippleMeshRef} visible={false}>
        <ringGeometry args={[0.42, 0.48, 48]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {enablePostProcessing && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.62} intensity={0.55} radius={0.55} />
        </EffectComposer>
      )}
    </>
  );
}
