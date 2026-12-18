import * as THREE from 'three';
import { createRng, damp, range, Rng, terrainHeight } from '@meadow-engine/core';
import { FIREFLY_FRAGMENT, FIREFLY_VERTEX } from '../data/fauna-shader.data';
import { FaunaFrame, SharedUniforms } from '../types/nature.interface';

/** Fireflies that come out at night, drift over the grass and gather around the cursor. */
export class Fireflies {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly homes: THREE.Vector3[] = [];
  private readonly positions: Float32Array;
  private readonly rng: Rng = createRng(91);
  private readonly opacity = { value: 0 };

  constructor(
    uniforms: SharedUniforms,
    count: number,
    private readonly spread: number,
  ) {
    this.positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.homes.push(new THREE.Vector3(range(this.rng, -spread, spread), range(this.rng, 0.3, 2.6), range(this.rng, -spread, spread)));
      phases[i] = this.rng();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    this.points = new THREE.Points(
      geometry,
      new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uSize: { value: 3.4 }, uOpacity: this.opacity },
        vertexShader: FIREFLY_VERTEX,
        fragmentShader: FIREFLY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.points.frustumCulled = false;
  }

  update(frame: FaunaFrame): void {
    this.opacity.value = damp(this.opacity.value, frame.night > 0.45 ? 1 : 0, 1.2, frame.dt);
    this.points.visible = this.opacity.value > 0.01;
    if (!this.points.visible) return;
    const cx = Math.round(frame.focus.x / (this.spread * 2)) * this.spread * 2;
    const cz = Math.round(frame.focus.z / (this.spread * 2)) * this.spread * 2;
    this.homes.forEach((home, i) => {
      const t = frame.time * 0.25 + i;
      let x = cx + home.x + Math.sin(t * 1.3) * 1.6 + Math.sin(t * 0.37) * 3;
      let z = cz + home.z + Math.cos(t * 1.1) * 1.6 + Math.cos(t * 0.29) * 3;
      let y = terrainHeight(x, z) + home.y + Math.sin(t * 2.2) * 0.35;
      if (frame.pointer) {
        const dx = frame.pointer.x - x;
        const dz = frame.pointer.z - z;
        const d = Math.hypot(dx, dz);
        if (d < 9) {
          const pull = (1 - d / 9) * 0.75;
          const angle = t * 2 + i;
          x += dx * pull + Math.cos(angle) * 1.2 * pull;
          z += dz * pull + Math.sin(angle) * 1.2 * pull;
          y = y * (1 - pull) + (frame.pointer.y + 1.2) * pull;
        }
      }
      this.positions.set([x, y, z], i * 3);
    });
    this.points.geometry.attributes['position'].needsUpdate = true;
  }
}
