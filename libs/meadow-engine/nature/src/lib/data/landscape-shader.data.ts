import { PATH_GLSL, PATH_HALF_WIDTH, SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';
import { HEIGHT_GLSL, LIGHT_GLSL } from './grass-shader.data';
import { SKY_FUNCTION_GLSL } from './sky-shader.data';

export const MOUNTAIN_VERTEX = `
  varying float vHeight;
  varying vec3 vWorld;
  void main() {
    vHeight = uv.y;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const MOUNTAIN_FRAGMENT = `
  uniform vec3 uHorizon;
  uniform vec3 uZenith;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uNight;
  uniform float uDepth;
  uniform vec3 uTint;
  uniform vec3 uFogColor;
  varying float vHeight;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  void main() {
    float ridge = snoise(vWorld.xz * 0.02) * 0.5 + 0.5;
    vec3 body = uTint * (0.7 + ridge * 0.3) * (uSunColor * 0.35 + uZenith * 0.35 + 0.15);
    vec3 haze = mix(uHorizon, uZenith, 0.15);
    float mistAmount = mix(0.35, 0.82, uDepth) + (1.0 - vHeight) * 0.3;
    vec3 col = mix(body, haze, clamp(mistAmount, 0.0, 1.0));
    col *= 1.0 - uNight * 0.55;
    col = mix(col, uFogColor, 1.0 - smoothstep(0.05, 0.6, vHeight));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const WATER_VERTEX = `
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const WATER_FRAGMENT = `
  uniform float uLevel;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${WIND_GLSL}
  ${HEIGHT_GLSL}
  ${SKY_FUNCTION_GLSL}
  #include <fog_pars_fragment>
  void main() {
    float ground = sampleHeight(vWorld.xz);
    float depth = uLevel - ground;
    if (depth < -0.05) discard;
    vec2 p = vWorld.xz;
    float e = 0.15;
    float t = uTime * 0.6;
    float h0 = snoise(p * 0.35 + uWindDir * t) * 0.5 + snoise(p * 1.1 - uWindDir * t * 1.4) * 0.25;
    float hx = snoise((p + vec2(e, 0.0)) * 0.35 + uWindDir * t) * 0.5 + snoise((p + vec2(e, 0.0)) * 1.1 - uWindDir * t * 1.4) * 0.25;
    float hz = snoise((p + vec2(0.0, e)) * 0.35 + uWindDir * t) * 0.5 + snoise((p + vec2(0.0, e)) * 1.1 - uWindDir * t * 1.4) * 0.25;
    float ripple = 0.0;
    vec2 dropNormal = vec2(0.0);
    if (uRain > 0.01) {
      for (int layer = 0; layer < 2; layer++) {
        vec2 grid = p * (1.6 + float(layer) * 0.9) + float(layer) * 7.3;
        vec2 cell = floor(grid);
        vec2 local = fract(grid) - 0.5;
        float seed = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        float age = fract(uTime * (0.9 + seed * 0.5) + seed);
        vec2 offset = vec2(fract(seed * 7.1), fract(seed * 3.7)) - 0.5;
        vec2 d = local - offset * 0.5;
        float radius = age * 0.45;
        float ring = sin((length(d) - radius) * 42.0) * smoothstep(0.08, 0.0, abs(length(d) - radius)) * (1.0 - age);
        dropNormal += normalize(d + 0.0001) * ring * uRain * 0.35;
      }
    }
    for (int i = 0; i < 6; i++) {
      vec4 g = uGusts[i];
      float age = uTime - g.z;
      if (g.w <= 0.0 || age < 0.0 || age > 5.0) continue;
      float d = length(p - g.xy);
      ripple += sin(d * 3.0 - age * 9.0) * exp(-pow((d - age * 4.5) / 1.6, 2.0)) * exp(-age * 0.6) * g.w;
    }
    vec3 normal = normalize(vec3((h0 - hx) * 0.55 + ripple * 0.08 + dropNormal.x, 1.0, (h0 - hz) * 0.55 + ripple * 0.08 + dropNormal.y));
    normal = normalize(mix(normal, vec3(0.0, 1.0, 0.0), 0.35 - uWindStrength * 0.15));
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 R = reflect(-V, normal);
    R.y = abs(R.y);
    vec3 reflection = skyGradient(R);
    float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(V, normal), 0.0), 5.0);
    vec3 deep = mix(vec3(0.05, 0.16, 0.18), vec3(0.03, 0.05, 0.09), uNight);
    vec3 shallow = mix(vec3(0.28, 0.42, 0.32), vec3(0.06, 0.09, 0.12), uNight);
    vec3 body = mix(shallow, deep, smoothstep(0.0, 2.4, depth));
    vec3 col = mix(body, reflection, clamp(fresnel * 1.15, 0.0, 1.0));
    vec3 H = normalize(uSunDir + V);
    col += uSunColor * pow(max(dot(normal, H), 0.0), 280.0) * 3.5 * (1.0 - uNight);
    float shore = 1.0 - smoothstep(0.0, 0.22, depth);
    float foam = shore * (0.55 + 0.45 * sin(uTime * 1.6 + snoise(p * 0.8) * 4.0));
    col = mix(col, vec3(0.92, 0.95, 0.9) * (0.6 + 0.4 * (1.0 - uNight)), foam * 0.55);
    float clarity = clamp(fresnel * 1.4 + smoothstep(1.2, 3.6, depth) * 0.45 + foam * 0.5, 0.0, 1.0);
    float alpha = smoothstep(-0.05, 0.3, depth) * mix(0.5, 1.0, clarity);
    gl_FragColor = vec4(col, alpha);
    #include <fog_fragment>
  }
`;

export const CARPET_VERTEX_PARS = `
  attribute float aGrass;
  varying float vGrass;
  varying vec3 vCarpetWorld;
  varying vec3 vCarpetNormal;
`;

export const CARPET_VERTEX = `
  vGrass = aGrass;
  vCarpetWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vCarpetNormal = normalize(mat3(modelMatrix) * objectNormal);
`;

export const CARPET_FRAGMENT_PARS = `
  ${PATH_GLSL}
  varying float vGrass;
  varying vec3 vCarpetWorld;
  varying vec3 vCarpetNormal;
  ${SIMPLEX_GLSL}
  ${LIGHT_GLSL}
  vec3 grassCarpet(vec3 world, vec3 normal) {
    vec3 tip = uGrassTip * meadowTint(world.xz);
    float streak = snoise(vec2(world.x * 1.7 + world.z * 0.4, world.z * 0.35)) * 0.5 + 0.5;
    float clumps = snoise(world.xz * 0.21) * 0.5 + 0.5;
    float wave = smoothstep(-0.2, 0.9, snoise(world.xz * 0.028 - uWindDir * uTime * 0.55));
    float tone = 0.8 + 0.12 * streak + 0.1 * clumps;
    vec3 albedo = mix(uGrassRoot, tip, 0.66 + 0.12 * clumps) * tone;
    vec3 N = normalize(normal);
    vec3 V = normalize(cameraPosition - world);
    float shade = treeShadow(world.xz) * cloudShadow(world.xz);
    float diffuse = max(dot(N, uSunDir), 0.0) * 0.45 + 0.55;
    float back = pow(max(dot(V, -uSunDir), 0.0), 3.0);
    vec3 color = albedo * (uAmbient + uSunColor * diffuse * shade);
    color += albedo * uSunColor * back * 0.7 * shade;
    color += albedo * wave * 0.12 * min(uWindStrength, 1.3) * (1.0 - uNight * 0.8);
    vec3 snow = vec3(0.9, 0.93, 1.0) * (0.85 + 0.15 * streak) * (uAmbient * 1.25 + uSunColor * diffuse * shade * 0.95);
    return mix(color * (1.0 - uRain * 0.2), snow, uSnow * 0.95);
  }
`;

export const CARPET_FRAGMENT = `
  float onPath = 1.0 - smoothstep(${(PATH_HALF_WIDTH * 0.75).toFixed(2)}, ${(PATH_HALF_WIDTH * 1.6).toFixed(2)}, pathDistance(vCarpetWorld.xz) + snoise(vCarpetWorld.xz * 0.9) * 0.18);
  outgoingLight = mix(outgoingLight, grassCarpet(vCarpetWorld, vCarpetNormal), clamp(vGrass * 1.15, 0.0, 1.0) * (1.0 - onPath));
  vec3 trodden = vec3(0.36, 0.27, 0.16) * (0.85 + 0.15 * snoise(vCarpetWorld.xz * 2.3));
  trodden = mix(trodden, vec3(0.8, 0.83, 0.88), uSnow * 0.85);
  outgoingLight = mix(outgoingLight, trodden * (uAmbient + uSunColor * (max(dot(normalize(vCarpetNormal), uSunDir), 0.0) * 0.5 + 0.5) * treeShadow(vCarpetWorld.xz) * cloudShadow(vCarpetWorld.xz)), onPath);
  #include <opaque_fragment>
`;
