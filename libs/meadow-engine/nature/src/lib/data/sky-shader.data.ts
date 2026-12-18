import { SIMPLEX_GLSL } from '@meadow-engine/core';

export const SKY_FUNCTION_GLSL = `
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uNight;
  vec3 skyGradient(vec3 dir) {
    float h = dir.y;
    vec3 col = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.62, h), 0.65));
    col = mix(col, uHorizon * 0.55, smoothstep(0.0, -0.25, h));
    float sd = max(dot(dir, uSunDir), 0.0);
    col += uSunColor * (pow(sd, 6.0) * 0.28 + pow(sd, 48.0) * 0.6) * (1.0 - uNight);
    return col;
  }
`;

export const SKY_VERTEX = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 world = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
    gl_Position.z = gl_Position.w;
  }
`;

export const SKY_FRAGMENT = `
  uniform float uTime;
  uniform vec2 uWindDir;
  uniform float uCloudCover;
  uniform vec3 uMoonDir;
  varying vec3 vDir;
  ${SIMPLEX_GLSL}
  ${SKY_FUNCTION_GLSL}
  void main() {
    vec3 dir = normalize(vDir);
    vec3 col = skyGradient(dir);
    float sd = max(dot(dir, uSunDir), 0.0);
    float disc = smoothstep(0.9993, 0.9997, sd);
    col += uSunColor * disc * 6.0 * (1.0 - uNight);
    if (uNight > 0.01) {
      vec3 cell = floor(dir * 320.0);
      float star = hash12(cell.xy + cell.z * 13.1);
      float twinkle = 0.6 + 0.4 * sin(uTime * (2.0 + star * 5.0) + star * 60.0);
      col += vec3(0.9, 0.95, 1.0) * step(0.9965, star) * twinkle * uNight * smoothstep(0.0, 0.25, dir.y) * 1.6;
      float md = max(dot(dir, uMoonDir), 0.0);
      col += vec3(0.92, 0.95, 1.0) * (smoothstep(0.9990, 0.9994, md) * 2.4 + pow(md, 60.0) * 0.25) * uNight;
    }
    if (dir.y > 0.0) {
      vec2 uv = dir.xz / (dir.y + 0.12);
      vec2 drift = uWindDir * uTime * 0.012;
      float n = fbm(uv * 0.9 + drift);
      float detail = fbm(uv * 2.6 + drift * 1.7 + 4.0);
      float density = smoothstep(0.08, 0.62, n + detail * 0.25 + uCloudCover - 0.5);
      float light = smoothstep(-0.35, 0.55, n - fbm(uv * 0.9 + drift + uSunDir.xz * 0.18) + 0.25);
      vec3 shadowCol = mix(uHorizon * 0.78, uZenith * 0.9, 0.35) * (1.0 - uNight * 0.6);
      vec3 litCol = mix(vec3(1.0), uSunColor * 1.15 + uHorizon * 0.25, 0.45) * (1.0 - uNight * 0.85);
      vec3 cloud = mix(shadowCol, litCol, light);
      cloud += uSunColor * pow(sd, 10.0) * (1.0 - density) * 0.9 * (1.0 - uNight);
      col = mix(col, cloud, density * smoothstep(0.0, 0.18, dir.y) * 0.92);
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;
