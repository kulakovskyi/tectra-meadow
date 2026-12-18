import * as THREE from 'three';
import { createRng, pick, range, Rng, terrainHeight } from '@meadow-engine/core';
import { PETAL_COLORS } from '../data/fauna.data';
import { createPetalTexture } from '../functions/canvas-texture.function';
import { createSpriteMaterial } from '../functions/sprite-material.function';
import { FaunaFrame, Petal, SharedUniforms } from '../types/nature.interface';

/** Petals that drift off the blossoming tree, ride the wind, tumble and settle on the grass. */
export class FallingPetals {
  readonly mesh: THREE.InstancedMesh;
  private readonly petals: Petal[] = [];
  private readonly rng: Rng = createRng(5);
  private readonly dummy = new THREE.Object3D();

  constructor(
    uniforms: SharedUniforms,
    count: number,
    private readonly source: THREE.Sphere[],
  ) {
    const geometry = new THREE.PlaneGeometry(0.16, 0.16);
    geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    this.mesh = new THREE.InstancedMesh(geometry, createSpriteMaterial(uniforms, createPetalTexture(), 0, 0, 0.15), count);
    this.mesh.frustumCulled = false;
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const petal = this.spawn({
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        spin: new THREE.Vector3(),
        rotation: new THREE.Euler(),
        landed: 0,
        life: 0,
      });
      petal.position.y -= this.rng() * 6;
      this.petals.push(petal);
      this.mesh.setColorAt(i, color.set(pick(this.rng, PETAL_COLORS)));
    }
  }

  burst(origin: THREE.Vector3, amount: number): void {
    let released = 0;
    for (const petal of this.petals) {
      if (released >= amount) break;
      if (petal.landed > 0 || this.rng() < 0.5) {
        this.spawn(petal);
        petal.velocity.add(
          new THREE.Vector3(origin.x - petal.position.x, 0, origin.z - petal.position.z)
            .normalize()
            .multiplyScalar(-range(this.rng, 1.5, 4)),
        );
        released++;
      }
    }
  }

  update(frame: FaunaFrame): void {
    const wind = new THREE.Vector3(frame.windDir.x, 0, frame.windDir.y).multiplyScalar(frame.windStrength * 2.6);
    this.petals.forEach((petal, index) => {
      if (petal.landed > 0) {
        petal.landed -= frame.dt;
        if (petal.landed <= 0) this.spawn(petal);
      } else {
        const flutter = Math.sin(frame.time * 2.4 + index) * 0.6;
        petal.velocity.x += (wind.x + flutter * 0.4 - petal.velocity.x) * frame.dt * 1.2;
        petal.velocity.z += (wind.z + Math.cos(frame.time * 1.9 + index) * 0.4 - petal.velocity.z) * frame.dt * 1.2;
        petal.velocity.y += (-0.55 + Math.sin(frame.time * 3 + index * 1.7) * 0.35 - petal.velocity.y) * frame.dt * 2;
        for (const gust of frame.gusts) {
          const dx = petal.position.x - gust.x;
          const dz = petal.position.z - gust.z;
          const d = Math.hypot(dx, dz) + 0.001;
          const ring = Math.exp(-Math.pow((d - gust.age * 11) / 3, 2)) * gust.strength * Math.exp(-gust.age);
          petal.velocity.x += (dx / d) * ring * 6 * frame.dt;
          petal.velocity.z += (dz / d) * ring * 6 * frame.dt;
          petal.velocity.y += ring * 5 * frame.dt;
        }
        petal.position.addScaledVector(petal.velocity, frame.dt);
        petal.rotation.x += petal.spin.x * frame.dt;
        petal.rotation.y += petal.spin.y * frame.dt;
        petal.rotation.z += petal.spin.z * frame.dt;
        const ground = terrainHeight(petal.position.x, petal.position.z) + 0.35;
        if (petal.position.y < ground) {
          petal.position.y = ground;
          petal.landed = range(this.rng, 2, 6);
        }
        petal.life -= frame.dt;
        if (petal.life <= 0) this.spawn(petal);
      }
      this.dummy.position.copy(petal.position);
      this.dummy.rotation.copy(petal.rotation);
      this.dummy.scale.setScalar(petal.landed > 0 ? Math.min(1, petal.landed) : 1);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(index, this.dummy.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  private spawn(petal: Petal): Petal {
    const cluster = this.source[Math.floor(this.rng() * this.source.length)];
    const direction = new THREE.Vector3(range(this.rng, -1, 1), range(this.rng, -0.8, 0.4), range(this.rng, -1, 1)).normalize();
    petal.position.copy(cluster.center).addScaledVector(direction, cluster.radius * range(this.rng, 0.6, 1));
    petal.velocity.set(range(this.rng, -0.3, 0.3), range(this.rng, -0.3, 0), range(this.rng, -0.3, 0.3));
    petal.spin.set(range(this.rng, -4, 4), range(this.rng, -3, 3), range(this.rng, -4, 4));
    petal.rotation.set(this.rng() * 6, this.rng() * 6, this.rng() * 6);
    petal.landed = 0;
    petal.life = range(this.rng, 14, 26);
    return petal;
  }
}
