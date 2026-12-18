import { SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';
import { HEIGHT_GLSL } from './grass-shader.data';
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
    for (int i = 0; i < 6; i++) {
      vec4 g = uGusts[i];
      float age = uTime - g.z;
      if (g.w <= 0.0 || age < 0.0 || age > 5.0) continue;
      float d = length(p - g.xy);
      ripple += sin(d * 3.0 - age * 9.0) * exp(-pow((d - age * 4.5) / 1.6, 2.0)) * exp(-age * 0.6) * g.w;
    }
    vec3 normal = normalize(vec3((h0 - hx) * 0.55 + ripple * 0.08, 1.0, (h0 - hz) * 0.55 + ripple * 0.08));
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
    float alpha = smoothstep(-0.05, 0.3, depth);
    gl_FragColor = vec4(col, alpha);
    #include <fog_fragment>
  }
`;
