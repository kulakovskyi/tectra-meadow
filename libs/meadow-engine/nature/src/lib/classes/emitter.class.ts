import * as THREE from 'three';
import { createGlowTexture } from '../functions/canvas-texture.function';
import { EmitterOptions } from '../types/nature.interface';

/** Soft particles that rise, spread and drift with the wind: chimney smoke, campfire sparks, floating embers. */
export class Emitter {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly velocity: THREE.Vector3[] = [];
  private readonly life: Float32Array;
  private next = 0;
  private carry = 0;

  constructor(private readonly options: EmitterOptions) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(options.pool * 3).fill(-9999), 3));
    this.points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        map: createGlowTexture(),
        size: options.size,
        color: options.color,
        transparent: true,
        opacity: options.opacity,
        depthWrite: false,
        blending: options.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    );
    this.points.frustumCulled = false;
    this.life = new Float32Array(options.pool);
    for (let i = 0; i < options.pool; i++) this.velocity.push(new THREE.Vector3());
  }

  update(dt: number, origin: THREE.Vector3, rate: number, wind: THREE.Vector2, strength: number): void {
    const position = this.points.geometry.attributes['position'] as THREE.BufferAttribute;
    this.carry += rate * dt;
    while (this.carry >= 1) {
      this.carry -= 1;
      const i = this.next;
      this.next = (this.next + 1) % this.options.pool;
      position.setXYZ(
        i,
        origin.x + (Math.random() - 0.5) * this.options.spread,
        origin.y,
        origin.z + (Math.random() - 0.5) * this.options.spread,
      );
      this.velocity[i].set(
        (Math.random() - 0.5) * this.options.spread,
        this.options.rise * (0.7 + Math.random() * 0.6),
        (Math.random() - 0.5) * this.options.spread,
      );
      this.life[i] = this.options.life * (0.6 + Math.random() * 0.4);
    }
    for (let i = 0; i < this.options.pool; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const v = this.velocity[i];
      v.x += wind.x * strength * this.options.drift * dt;
      v.z += wind.y * strength * this.options.drift * dt;
      position.setXYZ(i, position.getX(i) + v.x * dt, position.getY(i) + v.y * dt, position.getZ(i) + v.z * dt);
      if (this.life[i] <= 0) position.setXYZ(i, -9999, -9999, -9999);
    }
    position.needsUpdate = true;
  }
}
