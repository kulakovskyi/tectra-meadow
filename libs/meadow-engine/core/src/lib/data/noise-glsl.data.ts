import { OBSTACLE_SLOTS, PATH, PATH_HALF_WIDTH } from './layout.data';

export const PATH_GLSL = `
  float pathDistance(vec2 p) {
    vec2 points[${PATH.length}] = vec2[${PATH.length}](${PATH.map(([x, z]) => `vec2(${x.toFixed(1)}, ${z.toFixed(1)})`).join(', ')});
    float best = 1e5;
    for (int i = 0; i < ${PATH.length - 1}; i++) {
      vec2 a = points[i];
      vec2 ab = points[i + 1] - a;
      float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
      best = min(best, length(p - a - ab * t));
    }
    return best;
  }
`;

export const SIMPLEX_GLSL = `
  vec3 mdwPermute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = mdwPermute(mdwPermute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * snoise(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;

export const WIND_GLSL = `
  uniform float uTime;
  uniform vec2 uWindDir;
  uniform float uWindStrength;
  uniform vec4 uPushers[4];
  uniform vec4 uGusts[6];
  uniform vec4 uObstacles[${OBSTACLE_SLOTS}];
  uniform float uRain;

  vec2 windField(vec2 world, float seed, out float gustOut) {
    float travel = snoise(world * 0.028 - uWindDir * uTime * 0.55);
    float detail = snoise(world * 0.11 - uWindDir * uTime * 1.3);
    float gust = smoothstep(-0.2, 0.9, travel) * 0.85 + detail * 0.15;
    float flutter = sin(uTime * (2.2 + seed * 1.6) + seed * 40.0 + world.x * 0.35) * 0.12;
    gustOut = gust;
    vec2 bend = uWindDir * (uWindStrength * (0.18 + gust * 0.95) + flutter * uWindStrength);
    for (int i = 0; i < 4; i++) {
      vec4 p = uPushers[i];
      vec2 away = world - p.xy;
      float d = length(away);
      float push = p.w * (1.0 - smoothstep(0.0, p.z, d));
      bend += normalize(away + vec2(0.0001)) * push * 1.4;
    }
    for (int i = 0; i < 6; i++) {
      vec4 g = uGusts[i];
      float age = uTime - g.z;
      if (g.w <= 0.0 || age < 0.0 || age > 5.0) continue;
      vec2 away = world - g.xy;
      float d = length(away);
      float radius = age * 11.0;
      float ring = exp(-pow((d - radius) / 2.2, 2.0)) * g.w * exp(-age * 0.7);
      bend += normalize(away + vec2(0.0001)) * ring * 1.6;
    }
    return bend;
  }

  ${PATH_GLSL}

  float obstacleMask(vec2 world) {
    float mask = smoothstep(${(PATH_HALF_WIDTH * 0.7).toFixed(2)}, ${(PATH_HALF_WIDTH * 1.35).toFixed(2)}, pathDistance(world));
    for (int i = 0; i < ${OBSTACLE_SLOTS}; i++) {
      vec4 o = uObstacles[i];
      if (o.z <= 0.0) continue;
      mask *= smoothstep(o.z * 0.75, o.z * 1.15, length(world - o.xy));
    }
    return mask;
  }
`;
