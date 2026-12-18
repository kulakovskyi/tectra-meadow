export const RAIN_VERTEX = `
  attribute vec4 aDrop;
  attribute float aEnd;
  uniform vec3 uCamera;
  uniform float uTime;
  uniform float uRain;
  uniform vec2 uWindDir;
  uniform float uWindStrength;
  uniform float uBox;
  uniform float uHeight;
  uniform float uSnowfall;
  varying float vAlpha;
  varying float vSnow;
  void main() {
    vec2 xz = uCamera.xz + mod(aDrop.xy - uCamera.xz + uBox * 0.5, uBox) - uBox * 0.5;
    float y = uCamera.y + uHeight * 0.45 - mod(aDrop.z * uHeight + uTime * aDrop.w * mix(1.0, 0.09, uSnowfall), uHeight);
    xz += vec2(sin(uTime * 1.3 + aDrop.z * 40.0), cos(uTime * 1.1 + aDrop.z * 23.0)) * 0.5 * uSnowfall;
    vec3 fall = normalize(vec3(-uWindDir.x * uWindStrength * 0.35, -1.0, -uWindDir.y * uWindStrength * 0.35));
    vec3 world = vec3(xz.x, y, xz.y) - fall * mix(0.85, 0.07, uSnowfall) * aEnd;
    vSnow = uSnowfall;
    float distance = length(world - uCamera);
    vAlpha = uRain * mix(0.22 + 0.34 * aEnd, 0.85, uSnowfall) * (1.0 - smoothstep(uBox * 0.3, uBox * 0.5, distance));
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

export const RAIN_FRAGMENT = `
  varying float vAlpha;
  varying float vSnow;
  void main() {
    gl_FragColor = vec4(mix(vec3(0.78, 0.82, 0.9), vec3(1.0), vSnow), vAlpha);
  }
`;

export const RAINBOW_VERTEX = `
  varying vec2 vLocal;
  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const RAINBOW_FRAGMENT = `
  uniform float uRainbow;
  uniform float uInner;
  varying vec2 vLocal;
  void main() {
    float band = (length(vLocal) - uInner) / (1.0 - uInner);
    float hue = mix(0.78, 0.0, band);
    vec3 color = clamp(abs(fract(hue + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    float edge = smoothstep(0.0, 0.18, band) * smoothstep(1.0, 0.8, band);
    float ends = smoothstep(0.0, 0.35, vLocal.y);
    gl_FragColor = vec4(color, uRainbow * 0.32 * edge * ends);
  }
`;
