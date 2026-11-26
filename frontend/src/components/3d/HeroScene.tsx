'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, Torus, Environment } from '@react-three/drei';
import * as THREE from 'three';

function NeuralCore() {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const { pointer } = useThree();

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.55 + t * 0.14,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.35 + Math.sin(t * 0.4) * 0.08,
        0.05
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.22;
      outerRingRef.current.rotation.x = Math.sin(t * 0.35) * 0.4;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.32;
      innerRingRef.current.rotation.y += delta * 0.18;
    }
  });

  const orbitalNodes = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      return {
        pos: [Math.cos(angle) * 2.15, Math.sin(angle) * 0.55, Math.sin(angle) * 2.15] as [
          number,
          number,
          number,
        ],
        color: i % 2 === 0 ? '#38bdf8' : '#8b5cf6',
      };
    });
  }, []);

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.7}>
        {/* Abstract Chrome / Obsidian Sculpture Core */}
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[1.18, 4]} />
          <MeshDistortMaterial
            color="#0f172a"
            metalness={0.92}
            roughness={0.14}
            distort={0.28}
            speed={1.8}
            emissive="#1e1b4b"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Inner wireframe shell */}
        <mesh scale={1.24}>
          <icosahedronGeometry args={[1.18, 1]} />
          <meshStandardMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={0.18}
            emissive="#38bdf8"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Outer orbital rings */}
        <Torus ref={outerRingRef} args={[2.05, 0.018, 16, 120]} rotation={[Math.PI / 3, 0.2, 0]}>
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.9}
            metalness={0.8}
            roughness={0.2}
            transparent
            opacity={0.75}
          />
        </Torus>

        <Torus ref={innerRingRef} args={[1.72, 0.014, 16, 100]} rotation={[-Math.PI / 4, 0.4, 0]}>
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={0.95}
            metalness={0.8}
            roughness={0.2}
            transparent
            opacity={0.7}
          />
        </Torus>

        {/* Orbital satellite nodes */}
        {orbitalNodes.map((node, idx) => (
          <mesh key={idx} position={node.pos}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={1.5}
            />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="w-full h-full"
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 4, 4]} intensity={2.2} color="#38bdf8" />
      <pointLight position={[-4, -3, 3]} intensity={2.0} color="#8b5cf6" />
      <spotLight position={[0, 6, 2]} angle={0.45} penumbra={1} intensity={1.5} color="#60a5fa" />

      <NeuralCore />

      <Sparkles
        count={70}
        scale={[7, 5, 4]}
        size={1.6}
        speed={0.35}
        opacity={0.55}
        color="#93c5fd"
      />

      <Environment preset="night" />
    </Canvas>
  );
}
