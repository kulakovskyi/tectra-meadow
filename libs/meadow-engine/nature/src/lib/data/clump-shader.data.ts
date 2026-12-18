import { SIMPLEX_GLSL, WIND_GLSL } from '@meadow-engine/core';
import { HEIGHT_GLSL, LIGHT_GLSL } from './grass-shader.data';

export const CLUMP_VERTEX = `
  attribute vec3 aOffset;
  attribute vec4 aParams;
  attribute float aPart;
  uniform vec3 uCamera;
  uniform float uTile;
  uniform float uFadeStart;
  uniform float uHeight;
  uniform float uWaterLevel;
  uniform float uSnow;
  varying vec2 vUv;
  varying float vH;
  varying float vPart;
  varying float vSeed;
  varying float vVariant;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${WIND_GLSL}
  ${HEIGHT_GLSL}
  #include <fog_pars_vertex>
  void main() {
    vec2 root = uCamera.xz + mod(aOffset.xz - uCamera.xz + uTile * 0.5, uTile) - uTile * 0.5;
    float ground = sampleHeight(root);
    float d = length(root - uCamera.xz);
    float fade = 1.0 - smoothstep(uFadeStart, uTile * 0.5, d);
    fade *= smoothstep(uWaterLevel + 0.05, uWaterLevel + 0.5, ground) * obstacleMask(root);
    float s = aParams.x * fade;
    float c = cos(aParams.y);
    float sn = sin(aParams.y);
    vec3 p = vec3(position.x * c - position.z * sn, position.y, position.x * sn + position.z * c);
    vec3 n = vec3(normal.x * c - normal.z * sn, normal.y, normal.x * sn + normal.z * c);
    float hn = clamp(position.y / uHeight, 0.0, 1.0);
    float gust;
    vec2 bend = windField(root, aParams.z, gust);
    float amount = min(length(bend), 1.3);
    vec2 lean = bend / max(length(bend), 0.0001) * amount;
    float k = hn * hn;
    vec3 local = p * s;
    local.y *= 1.0 - uSnow * 0.6;
    local.xz += lean * k * uHeight * s * 0.55;
    local.y -= amount * k * uHeight * s * 0.16;
    vec3 world = vec3(root.x, ground - 0.03, root.y) + local;
    vUv = uv;
    vH = hn;
    vPart = aPart;
    vSeed = aParams.z;
    vVariant = aParams.w;
    vGust = gust * amount;
    vNormalW = normalize(n + vec3(lean.x * 0.4, 0.5, lean.y * 0.4));
    vWorld = world;
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const CLUMP_LIGHT = `
  vec3 clumpLight(vec3 albedo, vec3 glow, float t) {
    vec3 N = normalize(vNormalW);
    if (!gl_FrontFacing) N = -N;
    N = normalize(N + vec3(0.0, 0.45, 0.0));
    vec3 V = normalize(cameraPosition - vWorld);
    float shade = treeShadow(vWorld.xz) * cloudShadow(vWorld.xz);
    float diffuse = max(dot(N, uSunDir), 0.0) * 0.5 + 0.5;
    float back = pow(max(dot(V, -uSunDir), 0.0), 3.0) * smoothstep(0.2, 1.0, t);
    float ao = mix(0.58, 1.0, smoothstep(0.0, 0.65, t));
    vec3 color = albedo * (uAmbient + uSunColor * diffuse * shade) * ao;
    color += glow * uSunColor * back * 1.1 * shade;
    float through = max(dot(-N, uSunDir), 0.0) * 0.3 + pow(max(dot(V, -uSunDir), 0.0), 2.0) * 0.3;
    color += glow * uSunColor * through * t * shade * (1.0 - uNight);
    vec3 H = normalize(uSunDir + V);
    color += uSunColor * pow(max(dot(N, H), 0.0), 28.0) * (0.14 + uRain * 0.45) * t * shade * (1.0 - uNight);
    vec3 snow = vec3(0.9, 0.93, 1.0) * (uAmbient * 1.2 + uSunColor * diffuse * shade * 0.9);
    return mix(color * (1.0 - uRain * 0.16), snow, uSnow * smoothstep(0.2, 0.9, t) * 0.8);
  }
`;

export const CLUMP_GRASS_FRAGMENT = `
  varying vec2 vUv;
  varying float vH;
  varying float vPart;
  varying float vSeed;
  varying float vVariant;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${LIGHT_GLSL}
  ${CLUMP_LIGHT}
  #include <fog_pars_fragment>
  void main() {
    float variation = fract(vSeed * 13.7);
    vec3 tip = uGrassTip * meadowTint(vWorld.xz) * (0.9 + variation * 0.2);
    tip = mix(tip, tip * vec3(1.14, 1.06, 0.72), smoothstep(0.8, 0.96, variation) * 0.7);
    vec3 albedo = mix(mix(uGrassRoot, tip, 0.42), tip, smoothstep(0.0, 0.85, vH));
    vec3 color = clumpLight(albedo, tip, vH);
    color += albedo * vGust * 0.22 * vH * vH * (1.0 - uNight * 0.8);
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;

export const CLUMP_FLOWER_FRAGMENT = `
  uniform sampler2D uLeaves;
  uniform sampler2D uPetals;
  uniform vec4 uSource;
  uniform vec4 uCells[5];
  varying vec2 vUv;
  varying float vH;
  varying float vPart;
  varying float vSeed;
  varying float vVariant;
  varying float vGust;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  ${LIGHT_GLSL}
  ${CLUMP_LIGHT}
  #include <fog_pars_fragment>
  void main() {
    vec4 tex;
    if (vPart < 0.5) {
      tex = texture2D(uLeaves, vUv);
    } else {
      vec4 cell = uCells[int(vVariant + 0.5)];
      vec2 local = (vUv - uSource.xy) / (uSource.zw - uSource.xy);
      tex = texture2D(uPetals, mix(cell.xy, cell.zw, clamp(local, 0.0, 1.0)));
    }
    if (tex.a < 0.5) discard;
    vec3 albedo = tex.rgb;
    if (vPart < 0.5) albedo = mix(albedo, albedo * uGrassTip / max(dot(uGrassTip, vec3(0.333)), 0.05) * 0.5, 0.35);
    vec3 color = clumpLight(albedo, albedo, max(vH, vPart * 0.8));
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;
