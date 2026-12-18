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
