import { SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';

export const TREE_SWAY_GLSL = `
  vec3 treeSway(vec3 p, float baseY) {
    float reach = clamp((p.y - baseY) / 11.0, 0.0, 1.0);
    reach *= reach;
    float gust;
    vec2 bend = windField(p.xz, 0.5, gust);
    float wave = 0.7 + 0.3 * sin(uTime * 1.1 + p.x * 0.12 + p.z * 0.07);
    vec2 push = bend * wave * 0.34 * reach;
    return vec3(push.x, -0.12 * length(push), push.y);
  }
`;

export const BARK_SWAY_PARS = `
  ${SIMPLEX_GLSL}
  ${WIND_GLSL}
  uniform float uBaseY;
  ${TREE_SWAY_GLSL}
`;

export const BARK_SWAY_VERTEX = `
  vec3 swayWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  transformed += treeSway(swayWorld, uBaseY);
`;

export const LEAF_VERTEX = `
  attribute vec3 aOffset;
  attribute vec3 aSphere;
  attribute vec3 aColor;
  attribute vec4 aRot;
  uniform float uBaseY;
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vSphere;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${WIND_GLSL}
  ${TREE_SWAY_GLSL}
  #include <fog_pars_vertex>
  mat3 rotation(float yaw, float pitch, float roll) {
    float cy = cos(yaw); float sy = sin(yaw);
    float cp = cos(pitch); float sp = sin(pitch);
    float cr = cos(roll); float sr = sin(roll);
    mat3 y = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
    mat3 x = mat3(1.0, 0.0, 0.0, 0.0, cp, sp, 0.0, -sp, cp);
    mat3 z = mat3(cr, sr, 0.0, -sr, cr, 0.0, 0.0, 0.0, 1.0);
    return y * x * z;
  }
  void main() {
    float gust;
    windField(aOffset.xz, aRot.w, gust);
    float flutter = sin(uTime * (3.0 + aRot.w * 4.0) + aRot.w * 60.0) * (0.12 + 0.35 * gust * uWindStrength);
    vec3 local = rotation(aRot.x, aRot.y + flutter, flutter * 0.6) * (position * aRot.z);
    vec3 world = aOffset + treeSway(aOffset, uBaseY) + local;
    vUv = uv;
    vColor = aColor;
    vSphere = aSphere;
    vWorld = world;
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const LEAF_FRAGMENT = `
  uniform sampler2D uMap;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbient;
  uniform float uNight;
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vSphere;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.5) discard;
    vec3 N = normalize(vSphere);
    vec3 V = normalize(cameraPosition - vWorld);
    float wrap = max(dot(N, uSunDir) * 0.55 + 0.45, 0.0);
    float back = pow(max(dot(V, -uSunDir), 0.0), 4.0);
    float sky = 0.6 + 0.4 * (N.y * 0.5 + 0.5);
    vec3 albedo = vColor * tex.rgb;
    vec3 color = albedo * (uAmbient * 1.15 * sky + uSunColor * wrap * 0.95);
    color += albedo * uSunColor * back * 0.9;
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;
