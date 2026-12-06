'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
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
  highlighted?: boolean
) => void;

function SkillConstellation({
  nodes,
  activeCategory,
  onUpdateLabel,
}: OrbitSceneProps & {
  onUpdateLabel: UpdateLabelFn;
}) {
  const groupRef = useRef<THREE.Group>(null);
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
      const r = 2.05;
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

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();
    group.rotation.y = t * 0.12;
    group.updateMatrixWorld(true);

    const cam = state.camera as THREE.PerspectiveCamera;
    cam.updateMatrixWorld();
    const { width, height } = state.size;
    const vFov = ((cam.fov || 45) * Math.PI) / 180;
    const fovFactor = 2 * Math.tan(vFov / 2);

    for (let i = 0; i < positioned.length; i++) {
      const node = positioned[i];
      const floatY = Math.sin(t * 1.5 + i * 0.9) * 0.08;
      localVec.set(node.position[0], node.position[1] + floatY, node.position[2]);

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.copy(localVec);
        mesh.rotation.y = t * 0.6 + i;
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
      const scale = Math.min(1.15, Math.max(0.68, 6.5 / (fovFactor * dist)));
      const isHighlighted = activeCategory === 'All' || node.category === activeCategory;

      onUpdateLabel(i, true, px, py, scale, Math.round(1000 - dist * 10), isHighlighted);
    }
  });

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

      {positioned.map((node, i) => {
        const isHighlighted = activeCategory === 'All' || node.category === activeCategory;
        return (
          <mesh
            key={node.label}
            ref={(el) => {
              meshRefs.current[i] = el;
            }}
            position={node.position}
            scale={isHighlighted ? 1 : 0.65}
          >
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={isHighlighted ? 1.2 : 0.25}
              transparent
              opacity={isHighlighted ? 0.95 : 0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export default function SkillsOrbitCanvas({ nodes, activeCategory }: OrbitSceneProps) {
  const { reducedMotion, webglSupported } = useVfx();
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleUpdateLabel = useCallback<UpdateLabelFn>(
    (index, visible, px = 0, py = 0, scale = 1, zIndex = 0, highlighted = true) => {
      const labelEl = labelRefs.current[index];
      if (!labelEl) return;
      if (!visible) {
        labelEl.style.display = 'none';
        return;
      }
      labelEl.style.display = 'block';
      labelEl.style.zIndex = String(zIndex);
      labelEl.style.opacity = highlighted ? '1' : '0.28';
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
      threshold: 0.02,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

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
    <div
      ref={containerRef}
      className="h-[340px] sm:h-[380px] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)]/45 backdrop-blur-md overflow-hidden relative"
    >
      <div className="absolute top-3 left-4 z-20 text-[11px] font-mono text-[var(--text-3)] pointer-events-none">
        Drag to rotate 3D skill constellation
      </div>

      {mounted ? (
        <>
          <Canvas
            frameloop={inView && tabVisible ? 'always' : 'never'}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.6], fov: 45 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={0.5} />
            <pointLight position={[4, 4, 4]} intensity={1.8} color="#38bdf8" />
            <pointLight position={[-4, -4, 3]} intensity={1.5} color="#8b5cf6" />
            <SkillConstellation
              nodes={nodes}
              activeCategory={activeCategory}
              onUpdateLabel={handleUpdateLabel}
            />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
          </Canvas>

          {/* Direct 3D-projected DOM labels (avoids @react-three/drei <Html> React 19 root unmount race) */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            {nodes.map((node, i) => (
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
                  transition: 'opacity 250ms ease',
                  willChange: 'transform',
                }}
              >
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium whitespace-nowrap border border-slate-700/70 bg-slate-950/85 text-slate-100 backdrop-blur-md shadow-sm">
                  {node.label}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[var(--text-3)]">
          Loading 3D constellation...
        </div>
      )}
    </div>
  );
}
