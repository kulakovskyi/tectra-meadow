import { SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';

export const TUFT_RADIUS = 0.34;

export const HEIGHT_GLSL = `
  uniform sampler2D uHeightMap;
  float sampleHeight(vec2 xz) {
    vec2 uv = (xz + 500.0) / 1000.0 * (256.0 / 257.0) + 0.5 / 257.0;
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
  varying float vT;
  varying float vSeed;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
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
    float h = aParams.x * aTuft.z * fade * (0.62 + clump * 0.6);
    float t = position.y;
    float gust;
    vec2 bend = windField(base, fract(aParams.w + aTuft.z), gust);
    float amount = min(length(bend), 1.35);
    vec2 bendDir = amount > 0.0001 ? normalize(bend) : vec2(0.0, 1.0);
    vec2 across = vec2(cos(aParams.z + aTuft.w), sin(aParams.z + aTuft.w));
    float width = aParams.y * (1.0 - t * t * 0.78) * (1.0 + d * 0.012);
    float curve = t * t;
    vec3 local;
    local.xz = across * position.x * width + bendDir * curve * amount * h * 0.92;
    local.y = t * h * (1.0 - 0.38 * curve * amount);
    vec3 world = vec3(base.x, ground - 0.04, base.y) + local;
    vec3 face = normalize(vec3(-across.y, 0.0, across.x));
    vNormalW = normalize(face + vec3(across.x, 0.0, across.y) * position.x * 1.6 + vec3(bendDir.x, 0.9 + amount, bendDir.y) * 0.45);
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
    vec3 V = normalize(cameraPosition - vWorld);
    float variation = fract(vSeed * 13.7);
    float dry = smoothstep(0.35, 0.95, snoise(vWorld.xz * 0.02) * 0.5 + 0.5);
    vec3 tip = mix(uGrassTip, uGrassTip * vec3(1.2, 1.1, 0.7), dry * 0.4 + variation * 0.1);
    vec3 albedo = mix(mix(uGrassRoot, tip, uSoftRoot * 0.55), tip, smoothstep(0.0, 0.95, vT));
    albedo *= 0.82 + variation * 0.34;
    float ao = mix(mix(0.32, 0.82, uSoftRoot), 1.0, smoothstep(0.0, 0.75, vT));
    float shade = treeShadow(vWorld.xz);
    float diffuse = max(dot(N, uSunDir), 0.0) * 0.6 + 0.4;
    float back = pow(max(dot(V, -uSunDir), 0.0), 3.0) * smoothstep(0.2, 1.0, vT);
    vec3 color = albedo * (uAmbient + uSunColor * diffuse * shade) * ao;
    color += albedo * uSunColor * back * 1.4 * shade;
    color += albedo * vGust * 0.22 * vT * (1.0 - uNight * 0.8);
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;
