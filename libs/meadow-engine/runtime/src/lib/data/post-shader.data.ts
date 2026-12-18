import * as THREE from 'three';

export const SANITIZE_SHADER = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = vec4(clamp(c.rgb, 0.0, 32.0), c.a);
    }
  `,
};

export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.022 },
    uWarmth: { value: 0.0 },
    uFilter: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uWarmth;
    uniform float uFilter;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 d = vUv - 0.5;
      vec3 color = texture2D(tDiffuse, vUv).rgb;
      color *= 1.0 - uVignette * smoothstep(0.15, 0.85, dot(d, d) * 2.2);
      color *= vec3(1.0 + uWarmth * 0.06, 1.0 + uWarmth * 0.02, 1.0 - uWarmth * 0.05);
      float luma = dot(color, vec3(0.299, 0.587, 0.114));
      color = mix(vec3(luma), color, 1.08);
      if (uFilter > 0.5 && uFilter < 1.5) {
        color = pow(color * vec3(1.06, 1.0, 0.88) * 0.9 + vec3(0.06, 0.05, 0.04), vec3(1.08));
      } else if (uFilter > 1.5 && uFilter < 2.5) {
        color = mix(color, vec3(dot(color, vec3(0.333))) + vec3(0.07, 0.02, 0.08), 0.22) * 0.88 + 0.09;
      } else if (uFilter > 2.5) {
        float tone = dot(color, vec3(0.299, 0.587, 0.114));
        color = vec3(smoothstep(0.03, 0.97, tone));
      }
      color += (hash(vUv * vec2(1733.0, 977.0) + fract(uTime * 3.1)) - 0.5) * uGrain;
      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

export const GODRAYS_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uSun: { value: new THREE.Vector2(0.5, 0.5) },
    uStrength: { value: 0 },
    uTint: { value: new THREE.Color(1, 0.9, 0.75) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uSun;
    uniform float uStrength;
    uniform vec3 uTint;
    varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      if (uStrength <= 0.001) {
        gl_FragColor = base;
        return;
      }
      vec2 step = (vUv - uSun) / 36.0;
      vec2 coord = vUv;
      float decay = 1.0;
      float light = 0.0;
      for (int i = 0; i < 36; i++) {
        coord -= step;
        vec3 texel = texture2D(tDiffuse, clamp(coord, 0.0, 1.0)).rgb;
        light += max(dot(texel, vec3(0.299, 0.587, 0.114)) - 0.75, 0.0) * decay;
        decay *= 0.955;
      }
      float falloff = 1.0 - smoothstep(0.0, 0.9, length(vUv - uSun));
      gl_FragColor = vec4(base.rgb + uTint * light * uStrength * 0.032 * falloff, base.a);
    }
  `,
};
