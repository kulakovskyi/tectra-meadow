import * as THREE from 'three';
import { SEED_POOL } from '../data/interaction.data';
import { createGlowTexture } from '../functions/canvas-texture.function';

/** Dandelion seeds and wish sparkles: soft points that drift up and away on the wind. */
export class Seeds {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly velocity: THREE.Vector3[] = [];
  private readonly life = new Float32Array(SEED_POOL);
  private next = 0;

  constructor() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEED_POOL * 3).fill(-9999), 3));
    this.points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        map: createGlowTexture(),
        size: 0.16,
        transparent: true,
        depthWrite: false,
        color: '#fffdf4',
        opacity: 0.9,
      }),
    );
    this.points.frustumCulled = false;
    for (let i = 0; i < SEED_POOL; i++) this.velocity.push(new THREE.Vector3());
  }

  emit(origin: THREE.Vector3, count: number): void {
    const position = this.points.geometry.attributes['position'] as THREE.BufferAttribute;
    for (let n = 0; n < count; n++) {
      const i = this.next;
      this.next = (this.next + 1) % SEED_POOL;
      position.setXYZ(i, origin.x + (Math.random() - 0.5) * 0.2, origin.y + Math.random() * 0.15, origin.z + (Math.random() - 0.5) * 0.2);
      this.velocity[i].set((Math.random() - 0.5) * 1.2, 0.4 + Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
      this.life[i] = 6 + Math.random() * 5;
    }
    position.needsUpdate = true;
  }

  update(dt: number, wind: THREE.Vector2, strength: number, time: number): void {
    const position = this.points.geometry.attributes['position'] as THREE.BufferAttribute;
    let alive = false;
    for (let i = 0; i < SEED_POOL; i++) {
      if (this.life[i] <= 0) continue;
      alive = true;
      this.life[i] -= dt;
      const v = this.velocity[i];
      v.x += (wind.x * strength * 2.2 - v.x) * dt * 0.6 + Math.sin(time * 2 + i) * dt * 0.3;
      v.z += (wind.y * strength * 2.2 - v.z) * dt * 0.6 + Math.cos(time * 1.7 + i) * dt * 0.3;
      v.y += (0.25 - v.y) * dt * 0.5;
      position.setXYZ(i, position.getX(i) + v.x * dt, position.getY(i) + v.y * dt, position.getZ(i) + v.z * dt);
      if (this.life[i] <= 0) position.setXYZ(i, -9999, -9999, -9999);
    }
    if (alive) position.needsUpdate = true;
  }
}
