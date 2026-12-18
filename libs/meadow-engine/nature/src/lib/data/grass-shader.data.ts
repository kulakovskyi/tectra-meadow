import { HEIGHTMAP_SEGMENTS, SIMPLEX_GLSL, WIND_GLSL, WORLD_SIZE } from '@meadow-engine/core';

export const TUFT_RADIUS = 0.34;

export const HEIGHT_GLSL = `
  uniform sampler2D uHeightMap;
  float sampleHeight(vec2 xz) {
    vec2 uv = (xz + ${(WORLD_SIZE / 2).toFixed(1)}) / ${WORLD_SIZE.toFixed(1)} * (${HEIGHTMAP_SEGMENTS.toFixed(1)} / ${(HEIGHTMAP_SEGMENTS + 1).toFixed(1)}) + 0.5 / ${(HEIGHTMAP_SEGMENTS + 1).toFixed(1)};
    return texture2D(uHeightMap, uv).r;
  }
`;

export const LIGHT_GLSL = `
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbient;
  uniform float uNight;
  uniform vec3 uGrassRoot;
  uniform vec3 uGrassTip;
  uniform vec4 uTreeShadow;
  uniform float uTime;
  uniform vec2 uWindDir;
  uniform float uWindStrength;
  uniform float uRain;
  uniform vec3 uSeasonTint;
  uniform float uSnow;
  vec3 meadowTint(vec2 xz) {
    float broad = snoise(xz * 0.011) * 0.5 + 0.5;
    float patches = snoise(xz * 0.043 + 7.3) * 0.5 + 0.5;
    vec3 tint = mix(vec3(0.74, 1.0, 0.7), vec3(1.06, 1.06, 0.8), smoothstep(0.28, 0.72, broad));
    tint = mix(tint, vec3(1.2, 1.04, 0.62), smoothstep(0.64, 0.86, patches) * 0.75);
    return mix(tint, vec3(0.66, 0.9, 0.66), smoothstep(0.7, 0.2, patches) * 0.35) * uSeasonTint;
  }
  float cloudShadow(vec2 xz) {
    vec2 p = xz * 0.0045 - uWindDir * uTime * 0.014;
    float cover = snoise(p) * 0.65 + snoise(p * 2.3 + 3.1) * 0.35;
    return mix(1.0, 0.42, smoothstep(0.12, 0.5, cover) * (1.0 - uNight) * (1.0 - uRain * 0.9));
  }
  float treeShadow(vec2 xz) {
    vec2 d = xz - uTreeShadow.xy;
    float shape = length(d) + snoise(xz * 0.35) * 1.2;
    return 1.0 - uTreeShadow.w * (1.0 - smoothstep(uTreeShadow.z * 0.55, uTreeShadow.z, shape));
  }
`;

export const GRASS_VERTEX = `
  attribute vec3 aOffset;
  attribute vec4 aParams;
  attribute vec4 aTuft;
  uniform vec3 uCamera;
  uniform float uTile;
  uniform float uFadeStart;
  uniform float uFadeInner;
  uniform float uWaterLevel;
  uniform float uSoftRoot;
  uniform float uFlatten;
  uniform float uTaper;
  varying float vT;
  varying float vSeed;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  uniform float uSnow;
  ${WIND_GLSL}
  ${HEIGHT_GLSL}
  #include <fog_pars_vertex>
  void main() {
    vec2 root = uCamera.xz + mod(aOffset.xz - uCamera.xz + uTile * 0.5, uTile) - uTile * 0.5;
    float tc = cos(aParams.z);
    float ts = sin(aParams.z);
    vec2 base = root + vec2(aTuft.x * tc - aTuft.y * ts, aTuft.x * ts + aTuft.y * tc);
    float ground = sampleHeight(base);
    float d = length(root - uCamera.xz);
    float fade = 1.0 - smoothstep(uFadeStart, uTile * 0.5, d);
    fade *= smoothstep(uFadeInner * 0.75, uFadeInner, d);
    fade *= smoothstep(uWaterLevel + 0.05, uWaterLevel + 0.5, ground);
    fade *= obstacleMask(base);
    float clump = snoise(base * 0.045) * 0.5 + 0.5;
    float flatten = mix(1.0, 1.0 - uFlatten, smoothstep(uFadeInner, uTile * 0.42, d));
    float h = aParams.x * aTuft.z * fade * flatten * (0.62 + clump * 0.6);
    h *= 1.0 - uSnow * 0.6;
    float t = position.y;
    float gust;
    vec2 bend = windField(base, fract(aParams.w + aTuft.z), gust);
    float amount = min(length(bend), 1.35);
    vec2 bendDir = amount > 0.0001 ? normalize(bend) : vec2(0.0, 1.0);
    float twist = (fract(aParams.w * 3.1) - 0.5) * 0.9 * t;
    vec2 across = vec2(cos(aParams.z + aTuft.w + twist), sin(aParams.z + aTuft.w + twist));
    float restAngle = aParams.w * 6.2832 + aTuft.w;
    vec2 rest = vec2(cos(restAngle), sin(restAngle)) * (0.12 + 0.3 * fract(aParams.w * 7.3));
    float width = aParams.y * (1.0 - pow(t, 1.6) * uTaper) * (0.78 + 0.3 * smoothstep(0.0, 0.3, t)) * (1.0 + d * 0.012);
    float curve = t * t;
    vec3 local;
    vec2 lean = bendDir * amount + rest;
    float leanAmount = min(length(lean), 1.45);
    local.xz = across * position.x * width + lean * curve * h * 0.92;
    local.y = t * h * (1.0 - 0.36 * curve * leanAmount);
    vec3 world = vec3(base.x, ground - 0.04, base.y) + local;
    vec3 face = normalize(vec3(-across.y, 0.0, across.x));
    vNormalW = normalize(face + vec3(across.x, 0.0, across.y) * position.x * 2.4 + vec3(lean.x * 0.6, 0.9 + leanAmount, lean.y * 0.6) * 0.45);
    vT = t;
    vSeed = aParams.w;
    vGust = gust * amount;
    vWorld = world;
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const GRASS_FRAGMENT = `
  uniform float uSoftRoot;
  varying float vT;
  varying float vSeed;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${LIGHT_GLSL}
  #include <fog_pars_fragment>
  void main() {
    vec3 N = normalize(vNormalW);
    if (!gl_FrontFacing) N = -N;
    N = normalize(N + vec3(0.0, 0.55, 0.0));
    vec3 V = normalize(cameraPosition - vWorld);
    float variation = fract(vSeed * 13.7);
    vec3 tip = uGrassTip * meadowTint(vWorld.xz) * (0.9 + variation * 0.2);
    tip = mix(tip, tip * vec3(1.14, 1.06, 0.72), smoothstep(0.78, 0.95, variation) * 0.7);
    tip = mix(tip, tip * vec3(0.82, 0.95, 0.86), smoothstep(0.2, 0.0, variation) * 0.6);
    vec3 albedo = mix(mix(uGrassRoot, tip, 0.4 + uSoftRoot * 0.35), tip, smoothstep(0.0, 0.85, vT));
    float ao = mix(mix(0.56, 0.84, uSoftRoot), 1.0, smoothstep(0.0, 0.65, vT));
    float shade = treeShadow(vWorld.xz) * cloudShadow(vWorld.xz);
    float diffuse = max(dot(N, uSunDir), 0.0) * 0.5 + 0.5;
    float back = pow(max(dot(V, -uSunDir), 0.0), 3.0) * smoothstep(0.2, 1.0, vT);
    vec3 color = albedo * (uAmbient + uSunColor * diffuse * shade) * ao;
    color += albedo * uSunColor * back * 1.2 * shade;
    float through = max(dot(-N, uSunDir), 0.0) * 0.3 + pow(max(dot(V, -uSunDir), 0.0), 2.0) * 0.35;
    color += tip * uSunColor * through * vT * shade * (1.0 - uNight);
    vec3 H = normalize(uSunDir + V);
    color += uSunColor * pow(max(dot(N, H), 0.0), 28.0) * (0.18 + uRain * 0.5) * vT * shade * (1.0 - uNight);
    color *= 1.0 - uRain * 0.16;
    vec3 snow = vec3(0.9, 0.93, 1.0) * (uAmbient * 1.2 + uSunColor * diffuse * shade * 0.9);
    color = mix(color, snow, uSnow * smoothstep(0.25, 0.9, vT) * 0.85);
    color += albedo * vGust * 0.22 * vT * vT * (1.0 - uNight * 0.8);
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;
