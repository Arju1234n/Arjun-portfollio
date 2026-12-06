'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useVfx } from './VfxContext';
import NexusHudPanel from '../ui/NexusHudPanel';

export interface SkillNode {
  label: string;
  category: string;
  color: string;
}

interface OrbitSceneProps {
  nodes: SkillNode[];
  activeCategory: string;
  selectedSkill?: string;
  onSelectSkill?: (label: string) => void;
}

interface PositionedNode extends SkillNode {
  position: [number, number, number];
}

type UpdateLabelFn = (
  index: number,
  visible: boolean,
  px?: number,
  py?: number,
  scale?: number,
  zIndex?: number,
  opacity?: number
) => void;

function SkillConstellation({
  nodes,
  activeCategory,
  selectedSkill,
  onUpdateLabel,
}: OrbitSceneProps & {
  onUpdateLabel: UpdateLabelFn;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreInnerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const localVec = useMemo(() => new THREE.Vector3(), []);
  const worldVec = useMemo(() => new THREE.Vector3(), []);
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const positioned = useMemo<PositionedNode[]>(() => {
    const phi = Math.PI * (3 - Math.sqrt(5));
    const total = Math.max(nodes.length, 1);
    return nodes.map((node, i) => {
      // Offset by +0.5 so pole nodes stay inside viewport rather than clipping edges
      const y = 1 - ((i + 0.5) / total) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const r = 2.02;
      return {
        ...node,
        position: [
          Math.cos(theta) * radiusAtY * r,
          y * r * 0.85,
          Math.sin(theta) * radiusAtY * r,
        ],
      };
    });
  }, [nodes]);

  const filamentGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const pts: number[] = [];
    for (let i = 0; i < positioned.length; i++) {
      const [x, y, z] = positioned[i].position;
      // Radial filament to core
      pts.push(0, 0, 0, x * 0.96, y * 0.96, z * 0.96);
      // Constellation link to next node on sphere
      if (positioned.length > 1) {
        const next = positioned[(i + 1) % positioned.length].position;
        pts.push(x, y, z, next[0], next[1], next[2]);
      }
    }
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geom;
  }, [positioned]);

  useEffect(() => {
    return () => {
      filamentGeometry.dispose();
    };
  }, [filamentGeometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();
    group.rotation.y = t * 0.14;
    group.rotation.x = Math.sin(t * 0.25) * 0.08;
    group.updateMatrixWorld(true);

    if (coreInnerRef.current) {
      coreInnerRef.current.rotation.y -= delta * 0.65;
      coreInnerRef.current.rotation.x += delta * 0.4;
      const pulse = 1 + Math.sin(t * 2.2) * 0.08;
      coreInnerRef.current.scale.setScalar(pulse);
    }
    if (ringARef.current) ringARef.current.rotation.z += delta * 0.35;
    if (ringBRef.current) ringBRef.current.rotation.z -= delta * 0.28;
    if (ringCRef.current) ringCRef.current.rotation.x += delta * 0.22;

    const cam = state.camera as THREE.PerspectiveCamera;
    cam.updateMatrixWorld();
    const { width, height } = state.size;
    const vFov = ((cam.fov || 45) * Math.PI) / 180;
    const fovFactor = 2 * Math.tan(vFov / 2);

    for (let i = 0; i < positioned.length; i++) {
      const node = positioned[i];
      const floatY = Math.sin(t * 1.5 + i * 0.9) * 0.07;
      localVec.set(node.position[0], node.position[1] + floatY, node.position[2]);

      const isSelected = selectedSkill === node.label;
      const isHighlighted =
        activeCategory === 'All' || node.category === activeCategory || isSelected;

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.copy(localVec);
        mesh.rotation.y = t * 0.7 + i;
        mesh.rotation.x = Math.sin(t * 0.5 + i) * 0.4;
      }

      worldVec.copy(localVec).applyMatrix4(group.matrixWorld);
      projVec.copy(worldVec).project(cam);

      if (projVec.z > 1) {
        onUpdateLabel(i, false);
        continue;
      }

      const px = (projVec.x * 0.5 + 0.5) * width;
      const py = (-projVec.y * 0.5 + 0.5) * height;
      const dist = Math.max(0.5, worldVec.distanceTo(cam.position));
      const scale =
        Math.min(1.16, Math.max(0.68, 6.4 / (fovFactor * dist))) * (isSelected ? 1.08 : 1);
      // Depth fade makes foreground vs back-hemisphere 3D perspective immediately clear
      const depthFade = THREE.MathUtils.clamp((7.8 - dist) / 4.2, 0.42, 1);
      const opacity = isSelected ? 1 : isHighlighted ? depthFade : depthFade * 0.28;

      onUpdateLabel(i, true, px, py, scale, Math.round(1000 - dist * 10), opacity);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Dual-layer holographic 3D core */}
      <mesh>
        <icosahedronGeometry args={[0.92, 2]} />
        <meshStandardMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.28}
          emissive="#38bdf8"
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh ref={coreInnerRef}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#38bdf8"
          emissiveIntensity={1.6}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Gyroscopic 3D orbital rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 3, 0.35, 0]}>
        <torusGeometry args={[1.48, 0.015, 12, 84]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={1.1}
          transparent
          opacity={0.55}
        />
      </mesh>
      <mesh ref={ringBRef} rotation={[-Math.PI / 3.4, -0.45, 0.2]}>
        <torusGeometry args={[1.82, 0.012, 12, 90]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.0}
          transparent
          opacity={0.42}
        />
      </mesh>
      <mesh ref={ringCRef} rotation={[0.4, Math.PI / 2.6, 0]}>
        <torusGeometry args={[2.14, 0.01, 10, 96]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.85}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* 3D Constellation filaments */}
      <lineSegments geometry={filamentGeometry}>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.16} />
      </lineSegments>

      {/* Glowing skill nodes */}
      {positioned.map((node, i) => {
        const isSelected = selectedSkill === node.label;
        const isHighlighted =
          activeCategory === 'All' || node.category === activeCategory || isSelected;
        return (
          <mesh
            key={node.label}
            ref={(el) => {
              meshRefs.current[i] = el;
            }}
            position={node.position}
            scale={isSelected ? 1.45 : isHighlighted ? 1 : 0.65}
          >
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={isSelected ? '#ffffff' : node.color}
              emissive={node.color}
              emissiveIntensity={isSelected ? 2.2 : isHighlighted ? 1.35 : 0.3}
              metalness={0.5}
              roughness={0.2}
              transparent
              opacity={isHighlighted ? 0.98 : 0.35}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export default function SkillsOrbitCanvas({
  nodes,
  activeCategory,
  selectedSkill,
  onSelectSkill,
}: OrbitSceneProps) {
  const { reducedMotion, webglSupported } = useVfx();
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleUpdateLabel = useCallback<UpdateLabelFn>(
    (index, visible, px = 0, py = 0, scale = 1, zIndex = 0, opacity = 1) => {
      const labelEl = labelRefs.current[index];
      if (!labelEl) return;
      if (!visible) {
        labelEl.style.display = 'none';
        return;
      }
      labelEl.style.display = 'block';
      labelEl.style.zIndex = String(zIndex);
      labelEl.style.opacity = opacity.toFixed(2);
      labelEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
    },
    []
  );

  useEffect(() => {
    setMounted(true);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.01,
      rootMargin: '220px 0px',
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (reducedMotion || !webglSupported) {
    return (
      <NexusHudPanel active label="SKILL_ORBIT // MATRIX_FALLBACK">
        <div className="min-h-[260px] flex flex-wrap items-center justify-center gap-2 p-6">
          {nodes
            .filter((n) => activeCategory === 'All' || n.category === activeCategory)
            .map((n) => (
              <button
                key={n.label}
                type="button"
                onClick={() => onSelectSkill?.(n.label)}
                className={`px-3 py-1.5 text-xs font-mono border transition-all cursor-pointer ${
                  selectedSkill === n.label
                    ? 'border-cyan-400 bg-cyan-400/20 text-white'
                    : 'border-cyan-500/25 bg-[#050b18]/80 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                {n.label}
              </button>
            ))}
        </div>
      </NexusHudPanel>
    );
  }

  return (
    <NexusHudPanel active label="SKILL_ORBIT // 3D_CONSTELLATION">
      <div
        ref={containerRef}
        className="h-[350px] sm:h-[400px] w-full overflow-hidden relative bg-[#030712]/60"
      >
        {/* Subtle 3D radial nebula glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.14), rgba(139, 92, 246, 0.08) 45%, transparent 72%)',
          }}
        />

        <div className="absolute top-3 left-4 z-20 text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-300/80 pointer-events-none">
          Drag to orbit · Click node to inspect
        </div>

        {mounted ? (
          <>
            <Canvas
              frameloop={inView && tabVisible ? 'always' : 'never'}
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.15, 5.6], fov: 45 }}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
              className="w-full h-full"
            >
              <ambientLight intensity={0.55} />
              <pointLight position={[4, 4, 4]} intensity={2.2} color="#38bdf8" />
              <pointLight position={[-4, -4, 3]} intensity={1.8} color="#8b5cf6" />
              <SkillConstellation
                nodes={nodes}
                activeCategory={activeCategory}
                selectedSkill={selectedSkill}
                onUpdateLabel={handleUpdateLabel}
              />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                enableDamping
                dampingFactor={0.05}
                rotateSpeed={0.75}
                autoRotate={false}
              />
            </Canvas>

            {/* Direct 3D-projected DOM labels (avoids @react-three/drei <Html> React 19 root unmount race) */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              {nodes.map((node, i) => {
                const isSelected = selectedSkill === node.label;
                return (
                  <div
                    key={node.label}
                    ref={(el) => {
                      labelRefs.current[i] = el;
                    }}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      display: 'none',
                      transition: 'opacity 180ms ease',
                      willChange: 'transform',
                    }}
                  >
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => onSelectSkill?.(node.label)}
                      className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-medium whitespace-nowrap border backdrop-blur-md transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-950/90 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                          : 'border-cyan-500/35 bg-[#030712]/85 text-slate-100 hover:border-cyan-400'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: node.color,
                          boxShadow: `0 0 8px ${node.color}`,
                        }}
                      />
                      {node.label}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs font-mono text-cyan-300/75">
            Initializing 3D constellation...
          </div>
        )}
      </div>
    </NexusHudPanel>
  );
}
