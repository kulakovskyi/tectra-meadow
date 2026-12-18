export const KIT_SWAY_PARS = `
  uniform float uTime;
  uniform vec2 uWindDir;
  uniform float uWindStrength;
  uniform float uKitHeight;
  uniform float uKitSway;
`;

export const KIT_SWAY_VERTEX = `
  #ifdef USE_INSTANCING
    vec3 kitBase = instanceMatrix[3].xyz;
  #else
    vec3 kitBase = vec3(0.0);
  #endif
  float kitReach = clamp(position.y / uKitHeight, 0.0, 1.0);
  float kitWave = sin(uTime * 1.2 + kitBase.x * 0.21 + kitBase.z * 0.17) * 0.5 + 0.5;
  float kitFlutter = sin(uTime * 3.1 + position.x * 1.7 + position.z * 1.3 + kitBase.x) * 0.25;
  transformed.xz += uWindDir * uWindStrength * kitReach * kitReach * (0.6 + 0.4 * kitWave + kitFlutter) * uKitSway * uKitHeight;
`;

export const FLAP_PARS = `
  uniform float uTime;
  uniform float uFlapSpeed;
  uniform float uFlapAngle;
  uniform float uFlapBody;
`;

export const FLAP_VERTEX = `
  #ifdef USE_INSTANCING
    float flapPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
  #else
    float flapPhase = 0.0;
  #endif
  float flapSide = sign(transformed.x);
  float flapWeight = smoothstep(uFlapBody, uFlapBody * 3.0, abs(transformed.x));
  float flapAngle = (sin(uTime * uFlapSpeed + flapPhase) * 0.5 + 0.25) * uFlapAngle * flapWeight * flapSide;
  float flapCos = cos(flapAngle);
  float flapSin = sin(flapAngle);
  transformed.xy = vec2(transformed.x * flapCos - transformed.y * flapSin, transformed.x * flapSin + transformed.y * flapCos);
`;

export const KIT_SNOW_VERTEX_PARS = `
  varying float vKitUp;
`;

export const KIT_SNOW_VERTEX = `
  #ifdef USE_INSTANCING
    vKitUp = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal).y;
  #else
    vKitUp = normalize(mat3(modelMatrix) * objectNormal).y;
  #endif
`;

export const KIT_SNOW_FRAGMENT_PARS = `
  uniform float uSnow;
  varying float vKitUp;
`;

export const KIT_SNOW_FRAGMENT = `
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.94, 0.98), uSnow * smoothstep(0.25, 0.7, vKitUp) * 0.9);
`;
