'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface IntroAnimState {
  coreScale: number;     // 0..1s: tiny spark -> expanding core
  ringProgress: number;  // 1..2s: glowing orbital rings form
  assembly: number;      // 2..3s: 3D metallic reactor assembles
  brightness: number;    // 2..4s: core brightness climbs
  portalOpen: number;    // 4..5s: reactor opens into glowing portal & camera flies through
  fadeOut: number;       // 4.5..5s: transition opacity
}

const INTRO_CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPortal;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vec3 p = position;
    float w = sin(p.x * 5.0 + uTime * 3.0) * cos(p.y * 5.0 - uTime * 2.4) * sin(p.z * 5.0 + uTime * 2.1);
    float disp = w * (0.06 + uPortal * 0.16);
    vec3 displaced = p + normal * disp;

    vWave = w * 0.5 + 0.5;
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const INTRO_CORE_FRAGMENT = /* glsl */ `
  uniform float uBrightness;
  uniform float uPortal;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normalize(vNormal))), 2.2);

    vec3 deep = vec3(0.02, 0.12, 0.28);
    vec3 cyan = vec3(0.15, 0.78, 1.0);
    vec3 whiteHot = vec3(0.92, 0.98, 1.0);

    vec3 col = mix(deep, cyan, smoothstep(0.3, 0.85, vWave));
    col += cyan * fresnel * (1.2 + uBrightness * 1.4);
    col += whiteHot * pow(fresnel, 3.5) * (0.5 + uPortal * 1.3);
    col *= (0.4 + uBrightness * 0.9);

    float alpha = (0.92 - uPortal * 0.35);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const INTRO_PARTICLES_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uInward;
  uniform float uPortal;
  uniform vec2 uPointer;
  uniform float uPixelRatio;

  attribute float aSeed;
  attribute float aScale;

  varying float vAlpha;

  void main() {
    vec3 p = position;

    // 1-2s: particles pull inward toward the center; 4-5s: rush past camera during portal jump
    float pull = mix(1.0, 0.38, uInward);
    p *= pull;

    float angle = uTime * (0.22 + aSeed * 0.35);
    float s = sin(angle);
    float c = cos(angle);
    p.xy = mat2(c, -s, s, c) * p.xy;

    // Portal fly-through warp
    p.z += uPortal * (6.5 + aSeed * 8.0);
    p.x += uPointer.x * (0.35 + aSeed * 0.35);
    p.y += uPointer.y * (0.35 + aSeed * 0.35);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (32.0 / max(0.8, -mvPos.z));

    vAlpha = smoothstep(20.0, 1.5, -mvPos.z) * (0.35 + uInward * 0.65);
  }
`;

const INTRO_PARTICLES_FRAGMENT = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 col = mix(vec3(0.2, 0.78, 1.0), vec3(0.88, 0.96, 1.0), glow);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

function seeded(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface IntroUniverseProps {
  animRef: React.MutableRefObject<IntroAnimState>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}

function IntroUniverse({ animRef, pointerRef, isMobile }: IntroUniverseProps) {
  const reactorRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const portalRingRef = useRef<THREE.Mesh>(null);
  const strutsRef = useRef<THREE.InstancedMesh>(null);
  const particlesMatRef = useRef<THREE.ShaderMaterial>(null);
  const particlesGeoRef = useRef<THREE.BufferGeometry>(null);
  const pointerLightRef = useRef<THREE.PointLight>(null);

  const particleCount = isMobile ? 1100 : 2800;
  const strutCount = 12;

  const { positions, seeds, scales } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const sd = new Float32Array(particleCount);
    const sc = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.4 + seeded(i * 3 + 1) * 9.5;
      const theta = seeded(i * 3 + 2) * Math.PI * 2;
      const phi = Math.acos(2 * seeded(i * 3 + 3) - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi) - 2.0;
      sd[i] = seeded(i * 5 + 4);
      sc[i] = 0.8 + seeded(i * 7 + 5) * 1.7;
    }
    return { positions: pos, seeds: sd, scales: sc };
  }, [particleCount]);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBrightness: { value: 0.2 },
      uPortal: { value: 0 },
    }),
    []
  );

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInward: { value: 0 },
      uPortal: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.75) : 1 },
    }),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpLight = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const geo = particlesGeoRef.current;
    return () => {
      geo?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const a = animRef.current;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Camera choreography: pulls back slightly as reactor forms, then flies forward through portal
    const targetZ = 8.4 - a.assembly * 2.2 - a.portalOpen * 5.6;
    const cam = state.camera;
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, px * 0.45, 0.08),
      THREE.MathUtils.lerp(cam.position.y, py * 0.3, 0.08),
      THREE.MathUtils.lerp(cam.position.z, targetZ, 0.09)
    );
    cam.lookAt(0, 0, 0);

    // Cursor-reactive volumetric point light
    tmpLight.set(px * 4.5, py * 3.0, 3.0);
    if (pointerLightRef.current) {
      pointerLightRef.current.position.lerp(tmpLight, 0.14);
      pointerLightRef.current.intensity = 1.5 + a.brightness * 2.5;
    }

    if (coreMatRef.current) {
      coreMatRef.current.uniforms.uTime.value = t;
      coreMatRef.current.uniforms.uBrightness.value = a.brightness;
      coreMatRef.current.uniforms.uPortal.value = a.portalOpen;
    }

    if (coreMeshRef.current) {
      const s = Math.max(0.02, a.coreScale * (1.0 - a.portalOpen * 0.65));
      coreMeshRef.current.scale.setScalar(s);
    }

    if (reactorRef.current) {
      reactorRef.current.rotation.y = THREE.MathUtils.lerp(
        reactorRef.current.rotation.y,
        px * 0.38 + t * 0.2,
        0.06
      );
      reactorRef.current.rotation.x = THREE.MathUtils.lerp(
        reactorRef.current.rotation.x,
        -py * 0.25,
        0.06
      );
    }

    // Ring rotations at independent speeds
    if (ring1Ref.current) {
      const s1 = Math.max(0.001, a.ringProgress * (1 + a.portalOpen * 1.4));
      ring1Ref.current.scale.setScalar(s1);
      ring1Ref.current.rotation.z += delta * (0.6 + a.assembly * 0.9);
    }
    if (ring2Ref.current) {
      const s2 = Math.max(0.001, a.ringProgress * (1 + a.portalOpen * 1.1));
      ring2Ref.current.scale.setScalar(s2);
      ring2Ref.current.rotation.z -= delta * (0.9 + a.assembly * 1.1);
      ring2Ref.current.rotation.y += delta * 0.4;
    }
    if (ring3Ref.current) {
      const s3 = Math.max(0.001, a.assembly * (1 + a.portalOpen * 0.8));
      ring3Ref.current.scale.setScalar(s3);
      ring3Ref.current.rotation.x += delta * 1.2;
    }

    if (portalRingRef.current) {
      portalRingRef.current.visible = a.portalOpen > 0.02;
      portalRingRef.current.scale.setScalar(0.8 + a.portalOpen * 2.6);
      const mat = portalRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(a.portalOpen * Math.PI) * 0.9;
    }

    // Assemble 12 metallic reactor struts radially
    if (strutsRef.current) {
      for (let i = 0; i < strutCount; i++) {
        const ang = (i / strutCount) * Math.PI * 2 + t * 0.35;
        const radius = THREE.MathUtils.lerp(4.2, 1.38, a.assembly) + a.portalOpen * 2.4;
        dummy.position.set(Math.cos(ang) * radius, Math.sin(ang) * radius, 0);
        dummy.rotation.set(0, 0, ang + Math.PI / 2);
        dummy.scale.set(0.06, 0.28 * a.assembly, 0.12);
        dummy.updateMatrix();
        strutsRef.current.setMatrixAt(i, dummy.matrix);
      }
      strutsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (particlesMatRef.current) {
      particlesMatRef.current.uniforms.uTime.value = t;
      particlesMatRef.current.uniforms.uInward.value = a.ringProgress;
      particlesMatRef.current.uniforms.uPortal.value = a.portalOpen;
      particlesMatRef.current.uniforms.uPointer.value.set(px, py);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#000000', 5, 22]} />
      <ambientLight intensity={0.25} />
      <pointLight ref={pointerLightRef} color="#38bdf8" intensity={2.2} distance={12} />
      <pointLight position={[0, 0, 2]} color="#0ea5e9" intensity={2.5} distance={10} />

      <group ref={reactorRef}>
        {/* Electric-blue energy core */}
        <mesh ref={coreMeshRef}>
          <icosahedronGeometry args={[0.72, 3]} />
          <shaderMaterial
            ref={coreMatRef}
            vertexShader={INTRO_CORE_VERTEX}
            fragmentShader={INTRO_CORE_FRAGMENT}
            uniforms={coreUniforms}
            transparent
          />
        </mesh>

        {/* Procedurally generated glowing orbital rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.65, 0.025, 16, 120]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.9}
            roughness={0.18}
            emissive="#38bdf8"
            emissiveIntensity={0.85}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-Math.PI / 4, 0.45, 0]}>
          <torusGeometry args={[1.3, 0.02, 16, 100]} />
          <meshStandardMaterial
            color="#e0f2fe"
            metalness={0.92}
            roughness={0.14}
            emissive="#0ea5e9"
            emissiveIntensity={1.0}
          />
        </mesh>

        <mesh ref={ring3Ref} rotation={[0.3, -Math.PI / 3, 0]}>
          <torusGeometry args={[0.98, 0.015, 12, 84]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#7dd3fc"
            emissiveIntensity={1.3}
          />
        </mesh>

        {/* Metallic Reactor Struts (Single Draw Call) */}
        <instancedMesh ref={strutsRef} args={[undefined, undefined, strutCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.95}
            roughness={0.15}
            emissive="#0284c7"
            emissiveIntensity={0.4}
          />
        </instancedMesh>

        {/* Portal Aperture Ring */}
        <mesh ref={portalRingRef} visible={false}>
          <ringGeometry args={[0.92, 1.08, 64]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Thousands of subtle inward-streaming energy particles */}
      <points frustumCulled={false}>
        <bufferGeometry ref={particlesGeoRef}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
          <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={particlesMatRef}
          vertexShader={INTRO_PARTICLES_VERTEX}
          fragmentShader={INTRO_PARTICLES_FRAGMENT}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export default function IntroScene({
  animRef,
  pointerRef,
  isMobile,
}: IntroUniverseProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 8.4], fov: 46 }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <color attach="background" args={['#000000']} />
      <IntroUniverse animRef={animRef} pointerRef={pointerRef} isMobile={isMobile} />
    </Canvas>
  );
}
