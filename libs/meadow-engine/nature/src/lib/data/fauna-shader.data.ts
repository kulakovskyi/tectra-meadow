export const SPRITE_VERTEX = `
  attribute float aPhase;
  uniform float uTime;
  uniform float uFlap;
  uniform float uFlapSpeed;
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec3 local = position;
    if (uFlap > 0.0) {
      float angle = sin(uTime * uFlapSpeed + aPhase * 6.2831) * uFlap * sign(position.x);
      local = vec3(position.x * cos(angle), abs(position.x) * sin(angle) + position.y, position.z);
    }
    vec4 world = modelMatrix * instanceMatrix * vec4(local, 1.0);
    vUv = uv;
    vColor = instanceColor;
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const SPRITE_FRAGMENT = `
  uniform sampler2D uMap;
  uniform vec3 uSunColor;
  uniform vec3 uAmbient;
  uniform float uEmissive;
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.5) discard;
    vec3 albedo = tex.rgb * vColor;
    vec3 color = albedo * (uAmbient + uSunColor * 0.8) + albedo * uEmissive;
    gl_FragColor = vec4(color, 1.0);
    #include <fog_fragment>
  }
`;

export const FIREFLY_VERTEX = `
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  varying float vGlow;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vGlow = 0.35 + 0.65 * pow(max(sin(uTime * (1.2 + aPhase) + aPhase * 30.0), 0.0), 3.0);
    gl_PointSize = min(26.0, uSize * vGlow * (120.0 / -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const FIREFLY_FRAGMENT = `
  uniform float uOpacity;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    vec3 color = mix(vec3(0.72, 1.0, 0.32), vec3(1.0, 1.0, 0.78), pow(core, 4.0)) * 1.7;
    gl_FragColor = vec4(color, core * core * uOpacity * vGlow);
  }
`;
