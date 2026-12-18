import { SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';
import { HEIGHT_GLSL, LIGHT_GLSL } from './grass-shader.data';

export const FLOWER_VERTEX = `
  attribute vec3 aOffset;
  attribute vec4 aParams;
  attribute vec3 aColor;
  attribute float aPart;
  uniform vec3 uCamera;
  uniform float uTile;
  uniform float uWaterLevel;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vPart;
  varying vec3 vWorld;
  varying float vFacing;
  ${SIMPLEX_GLSL}
  ${WIND_GLSL}
  ${HEIGHT_GLSL}
  #include <fog_pars_vertex>
  vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }
  vec3 stemPoint(float t, float h, vec2 lean) {
    float curve = t * t;
    return vec3(lean.x * curve, h * t * (1.0 - 0.28 * length(lean) / max(h, 0.001) * curve), lean.y * curve);
  }
  void main() {
    vec2 base = uCamera.xz + mod(aOffset.xz - uCamera.xz + uTile * 0.5, uTile) - uTile * 0.5;
    float ground = sampleHeight(base);
    float d = length(base - uCamera.xz);
    float fade = (1.0 - smoothstep(uTile * 0.32, uTile * 0.5, d)) * smoothstep(uWaterLevel + 0.2, uWaterLevel + 0.7, ground) * obstacleMask(base);
    float h = aParams.x * fade;
    float gust;
    vec2 bend = windField(base, aParams.w, gust);
    float amount = min(length(bend), 1.2);
    vec2 lean = bend / max(length(bend), 0.0001) * amount * h * 0.32;
    vec3 local;
    if (aPart < 0.5) {
      local = stemPoint(position.y, h, lean) + vec3(position.x, 0.0, position.z) * (0.016 - 0.005 * position.y) * fade;
    } else {
      float size = aParams.y * fade;
      float c = cos(aParams.z);
      float s = sin(aParams.z);
      vec3 head = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c) * size;
      vec2 nod = vec2(cos(aParams.z * 1.7), sin(aParams.z * 1.7)) * (0.12 + 0.4 * aParams.w) + bend * 0.22;
      float tilt = min(length(nod), 0.85);
      if (tilt > 0.0001) head = rotateAxis(head, normalize(vec3(nod.y, 0.0, -nod.x)), -tilt);
      local = stemPoint(1.0, h, lean) + head;
    }
    vec3 world = vec3(base.x, ground - 0.03, base.y) + local;
    vUv = uv;
    vColor = aColor;
    vPart = aPart;
    vWorld = world;
    vFacing = smoothstep(-0.2, 0.9, normalize(uCamera - world).y);
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const FLOWER_FRAGMENT = `
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vPart;
  varying vec3 vWorld;
  varying float vFacing;
  ${SIMPLEX_GLSL}
  ${LIGHT_GLSL}
  #include <fog_pars_fragment>
  void main() {
    vec3 albedo;
    vec3 green = mix(uGrassRoot, uGrassTip, 0.45);
    if (vPart < 0.5) {
      albedo = mix(green * 0.85, green * 1.15, vUv.y);
    } else if (vPart < 1.5) {
      float v = vUv.y;
      float halfWidth = 0.5 * pow(sin(3.14159 * clamp(v * 0.92 + 0.06, 0.0, 1.0)), 0.65);
      if (abs(vUv.x - 0.5) > halfWidth) discard;
      float vein = 1.0 - 0.12 * smoothstep(0.06, 0.0, abs(vUv.x - 0.5));
      albedo = vColor * (0.72 + 0.28 * smoothstep(0.0, 0.8, v)) * vein;
      if (!gl_FrontFacing) albedo *= 0.8;
    } else if (vPart < 2.5) {
      albedo = mix(vec3(0.95, 0.62, 0.12), vec3(1.0, 0.84, 0.3), vUv.y);
    } else {
      albedo = green * 0.9;
    }
    float shade = treeShadow(vWorld.xz) * cloudShadow(vWorld.xz);
    float lift = vPart < 0.5 || vPart > 2.5 ? 0.75 : 0.8 + 0.25 * vFacing;
    vec3 color = albedo * (uAmbient + uSunColor * 0.75 * shade * lift);
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;
