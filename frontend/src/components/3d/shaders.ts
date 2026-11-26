// Custom GLSL Shaders for Plasma Energy Sphere & GPU Particle Simulation

export const ENERGY_SPHERE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  // Compact 3D hash-based value noise
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec3(0.31, 0.17, 0.43);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 pos = position;
    float n = fbm(pos * 1.45 + vec3(uTime * 0.25, uTime * 0.18, -uTime * 0.2));
    float ripple = sin(pos.y * 5.0 - uTime * 3.0) * 0.04 * uPulse;
    float mouseInfluence = dot(normalize(pos), normalize(vec3(uMouse.x, uMouse.y, 1.0)));
    float disp = (n - 0.45) * (0.28 + uPulse * 0.22) + ripple + max(0.0, mouseInfluence) * 0.08;

    vec3 displaced = pos + normal * disp;
    vNoise = n;
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ENERGY_SPHERE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorCore;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normalize(vNormal))), 2.6);

    float band = smoothstep(0.35, 0.78, vNoise);
    vec3 baseColor = mix(uColorCore, uColorA, band);
    vec3 rimColor = mix(uColorA, uColorB, sin(uTime * 0.6 + vNoise * 4.0) * 0.5 + 0.5);

    vec3 finalColor = baseColor + rimColor * fresnel * (1.55 + uPulse * 0.9);
    float alpha = 0.86 + fresnel * 0.14;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const GPU_PARTICLES_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uMouse3D;
  uniform vec3 uBurstOrigin;
  uniform float uBurstAge;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aSeed;

  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 p = position;

    // Gentle orbital drift
    float angle = uTime * (0.08 + aSeed * 0.06) + uScroll * 2.4;
    float s = sin(angle * 0.35);
    float c = cos(angle * 0.35);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.6 + aSeed * 12.0) * 0.25;

    // Scroll morphing: helix compression in mid-scroll, portal ring near end
    float helixWave = sin(p.y * 1.4 + uTime * 0.9) * uScroll * 0.85;
    p.x += helixWave;

    // Cursor attraction / repulsion field
    vec3 toMouse = p - uMouse3D;
    float dist = length(toMouse);
    float force = smoothstep(3.2, 0.0, dist);
    p += normalize(toMouse + vec3(0.0001)) * force * 0.85;

    // Click burst shockwave
    if (uBurstAge >= 0.0 && uBurstAge < 1.8) {
      vec3 fromBurst = p - uBurstOrigin;
      float bDist = length(fromBurst);
      float ring = exp(-pow(bDist - uBurstAge * 4.5, 2.0) * 1.4);
      p += normalize(fromBurst + vec3(0.0001)) * ring * 1.35 * (1.0 - uBurstAge / 1.8);
    }

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (38.0 / max(1.0, -mvPosition.z));

    vAlpha = smoothstep(22.0, 4.0, -mvPosition.z) * (0.45 + force * 0.55);
    vMix = fract(aSeed + uScroll * 0.4);
  }
`;

export const GPU_PARTICLES_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 color = mix(uColorA, uColorB, vMix);
    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;
