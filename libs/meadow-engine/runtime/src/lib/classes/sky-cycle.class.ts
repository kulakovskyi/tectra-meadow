import * as THREE from 'three';
import { lerp, smoothstep } from '@meadow-engine/core';
import { SharedUniforms } from '@meadow-engine/nature';
import { PHASES, SKY_KEYS } from '../data/sky-keys.data';

/** Turns the hour into sky, sun, ambient and grass colours, the light direction, fog and an environment map. */
export class SkyCycle {
  readonly sun = new THREE.DirectionalLight(0xffffff, 2.5);
  readonly hemi = new THREE.HemisphereLight(0xffffff, 0x334422, 0.7);
  readonly fog = new THREE.FogExp2(0xcfe6ff, 0.0045);
  night = 0;
  elevation = 0;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly envScene = new THREE.Scene();
  private readonly envSky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private lastEnvHour = -10;
  private lastEnvRain = 0;
  private readonly overcast = new THREE.Color();
  private readonly mistColor = new THREE.Color();
  private readonly moonDir = new THREE.Vector3(-0.4, 0.55, -0.73).normalize();
  private readonly colors = {
    zenith: new THREE.Color(),
    horizon: new THREE.Color(),
    sun: new THREE.Color(),
    ambient: new THREE.Color(),
    root: new THREE.Color(),
    tip: new THREE.Color(),
  };

  constructor(
    renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly uniforms: SharedUniforms,
  ) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envSky = new THREE.Mesh(
      new THREE.SphereGeometry(10, 32, 16),
      new THREE.ShaderMaterial({
        uniforms: { uTop: { value: new THREE.Color() }, uBottom: { value: new THREE.Color() }, uGround: { value: new THREE.Color() } },
        vertexShader:
          'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uGround; varying vec3 vDir; void main() { float h = vDir.y; vec3 c = h > 0.0 ? mix(uBottom, uTop, pow(h, 0.6)) : mix(uBottom, uGround, smoothstep(0.0, -0.3, h)); gl_FragColor = vec4(c, 1.0); }',
        side: THREE.BackSide,
      }),
    );
    this.envScene.add(this.envSky);
    this.sun.castShadow = true;
    const shadow = this.sun.shadow.camera;
    shadow.left = -48;
    shadow.right = 48;
    shadow.top = 48;
    shadow.bottom = -48;
    shadow.near = 1;
    shadow.far = 260;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.05;
    scene.add(this.sun, this.sun.target, this.hemi);
    scene.fog = this.fog;
  }

  phase(hour: number): string {
    return PHASES.find(([until]) => hour < until)?.[1] ?? 'Night';
  }

  update(hour: number, focus: THREE.Vector3, rain = 0, mist = 0): void {
    const h = ((hour % 24) + 24) % 24;
    let index = 0;
    while (index < SKY_KEYS.length - 2 && SKY_KEYS[index + 1].hour <= h) index++;
    const a = SKY_KEYS[index];
    const b = SKY_KEYS[index + 1];
    const t = smoothstep(0, 1, (h - a.hour) / (b.hour - a.hour));
    const mix = (target: THREE.Color, from: string, to: string) => target.set(from).lerp(new THREE.Color(to), t);
    mix(this.colors.zenith, a.zenith, b.zenith);
    mix(this.colors.horizon, a.horizon, b.horizon);
    mix(this.colors.sun, a.sun, b.sun);
    mix(this.colors.ambient, a.ambient, b.ambient);
    mix(this.colors.root, a.grassRoot, b.grassRoot);
    mix(this.colors.tip, a.grassTip, b.grassTip);

    const overcast = this.overcast.setRGB(0.56, 0.6, 0.66).multiplyScalar(lerp(1, 0.22, smoothstep(0, 1, this.night)));
    this.colors.zenith.lerp(overcast, rain * 0.75);
    this.colors.horizon.lerp(overcast.clone().multiplyScalar(1.12), rain * 0.7);
    this.colors.sun.lerp(overcast, rain * 0.45);
    this.colors.ambient.lerp(overcast, rain * 0.4);

    this.elevation = Math.sin((Math.PI * (h - 6)) / 12) * 62;
    this.night = smoothstep(1.5, -9, this.elevation);
    const e = THREE.MathUtils.degToRad(Math.max(this.elevation, -12));
    const theta = (Math.PI * (h - 6)) / 12;
    const sunDir = new THREE.Vector3(
      Math.cos(theta) * 0.85 * Math.cos(e),
      Math.sin(e),
      -(0.55 + 0.45 * Math.sin(theta)) * Math.cos(e),
    ).normalize();
    const lightDir = this.elevation > -3 ? sunDir.clone().setY(Math.max(sunDir.y, 0.06)).normalize() : this.moonDir;

    const u = this.uniforms;
    u.uZenith.value.copy(this.colors.zenith);
    u.uHorizon.value.copy(this.colors.horizon);
    u.uSunColor.value.copy(this.colors.sun).multiplyScalar(lerp(1.15, 0.35, this.night) * (1 - rain * 0.55));
    u.uAmbient.value.copy(this.colors.ambient).multiplyScalar(lerp(0.55, 0.62, this.night));
    u.uGrassRoot.value.copy(this.colors.root);
    u.uGrassTip.value.copy(this.colors.tip);
    u.uNight.value = this.night;
    u.uSunDir.value.copy(this.elevation > -3 ? sunDir : this.moonDir);

    this.sun.color.copy(this.elevation > -3 ? this.colors.sun : new THREE.Color('#8fa3e0'));
    this.sun.intensity = (this.elevation > -3 ? lerp(0.6, 2.8, smoothstep(-3, 14, this.elevation)) : 0.35 * this.night) * (1 - rain * 0.65);
    this.sun.position.copy(focus).addScaledVector(lightDir, 140);
    this.sun.target.position.copy(focus);
    this.hemi.color.copy(this.colors.zenith).lerp(this.colors.horizon, 0.3);
    this.hemi.groundColor.copy(this.colors.root).multiplyScalar(1.4);
    this.hemi.intensity = lerp(1.05, 0.45, this.night);
    this.fog.color
      .copy(this.colors.horizon)
      .lerp(this.colors.zenith, 0.15)
      .lerp(this.mistColor.copy(this.colors.horizon).lerp(this.colors.ambient, 0.3).multiplyScalar(1.15), mist * 0.6);
    this.fog.density = lerp(0.0024, 0.0042, this.night) + rain * 0.004 + mist * 0.016;

    if (Math.abs(h - this.lastEnvHour) > 0.35 || Math.abs(rain - this.lastEnvRain) > 0.1) {
      this.lastEnvHour = h;
      this.lastEnvRain = rain;
      const env = this.envSky.material.uniforms;
      (env['uTop'].value as THREE.Color).copy(this.colors.zenith);
      (env['uBottom'].value as THREE.Color).copy(this.colors.horizon).lerp(this.colors.sun, 0.25);
      (env['uGround'].value as THREE.Color).copy(this.colors.root).multiplyScalar(1.6);
      const next = this.pmrem.fromScene(this.envScene, 0, 0.1, 50);
      this.scene.environment = next.texture;
      this.envTarget?.dispose();
      this.envTarget = next;
    }
  }

  dispose(): void {
    this.envTarget?.dispose();
    this.pmrem.dispose();
  }
}
