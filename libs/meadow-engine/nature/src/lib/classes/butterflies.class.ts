import * as THREE from 'three';
import { createRng, damp, pick, range, Rng, terrainHeight } from '@meadow-engine/core';
import { BUTTERFLY_COLORS } from '../data/fauna.data';
import { createWingTexture } from '../functions/canvas-texture.function';
import { createSpriteMaterial } from '../functions/sprite-material.function';
import { FaunaFrame, Flyer, SharedUniforms } from '../types/nature.interface';

/** Butterflies that wander over the flowers and follow the cursor when it is near. */
export class Butterflies {
  readonly mesh: THREE.InstancedMesh;
  private readonly flyers: Flyer[] = [];
  private readonly rng: Rng = createRng(31);
  private readonly dummy = new THREE.Object3D();
  private visibility = 1;

  constructor(uniforms: SharedUniforms, count: number, center: THREE.Vector3, spread: number) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0, 0, -0.5, 1, 0, -0.5, 1, 0, 0.5, 0, 0, 0.5, 0, 0, -0.5, -1, 0, -0.5, -1, 0, 0.5, 0, 0, 0.5], 3),
    );
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0], 2));
    geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) phases[i] = this.rng();
    geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    this.mesh = new THREE.InstancedMesh(geometry, createSpriteMaterial(uniforms, createWingTexture(), 1.15, 18, 0.1), count);
    this.mesh.frustumCulled = false;
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const home = new THREE.Vector3(center.x + range(this.rng, -spread, spread), 0, center.z + range(this.rng, -spread, spread));
      home.y = terrainHeight(home.x, home.z) + range(this.rng, 0.7, 1.8);
      this.flyers.push({ position: home.clone(), velocity: new THREE.Vector3(), home, phase: phases[i], speed: range(this.rng, 1.2, 2.2) });
      this.mesh.setColorAt(i, color.set(pick(this.rng, BUTTERFLY_COLORS)));
    }
  }

  update(frame: FaunaFrame): void {
    this.visibility = damp(this.visibility, frame.night > 0.6 ? 0 : 1, 1.5, frame.dt);
    this.flyers.forEach((flyer, index) => {
      const t = frame.time * 0.35 + flyer.phase * 20;
      const wander = new THREE.Vector3(
        Math.sin(t * 1.3) + Math.sin(t * 0.7 + 2),
        Math.sin(t * 2.1) * 0.4,
        Math.cos(t * 1.1) + Math.cos(t * 0.5 + 1),
      );
      let target = flyer.home.clone().addScaledVector(wander, 3.2);
      if (frame.pointer && frame.pointer.distanceTo(flyer.position) < 16) {
        const orbit = new THREE.Vector3(Math.cos(t * 3 + index), 0.9 + Math.sin(t * 2) * 0.4, Math.sin(t * 3 + index)).multiplyScalar(1.4);
        target = frame.pointer.clone().add(orbit);
      }
      const ground = terrainHeight(flyer.position.x, flyer.position.z);
      target.y = Math.max(target.y, ground + 0.45);
      const desired = target.sub(flyer.position).clampLength(0, flyer.speed);
      flyer.velocity.lerp(desired, 1 - Math.exp(-2.2 * frame.dt));
      flyer.velocity.x += frame.windDir.x * frame.windStrength * 0.4 * frame.dt;
      flyer.velocity.z += frame.windDir.y * frame.windStrength * 0.4 * frame.dt;
      flyer.position.addScaledVector(flyer.velocity, frame.dt);
      flyer.position.y += Math.sin(frame.time * 9 + index) * 0.004;
      this.dummy.position.copy(flyer.position);
      this.dummy.rotation.set(0, Math.atan2(flyer.velocity.x, flyer.velocity.z), 0);
      this.dummy.scale.setScalar(0.17 * this.visibility);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(index, this.dummy.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = this.visibility > 0.02;
  }
}
