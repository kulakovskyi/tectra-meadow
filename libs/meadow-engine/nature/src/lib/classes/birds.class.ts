import * as THREE from 'three';
import { createRng, damp, range, Rng } from '@meadow-engine/core';
import { FaunaFrame, FlyerShape } from '../types/nature.interface';

/** A loose flock of ready-made gulls with a shader wing beat, gliding in wide circles high above the meadow during the day. */
export class Birds {
  readonly mesh: THREE.InstancedMesh;
  private readonly offsets: THREE.Vector3[] = [];
  private readonly rng: Rng = createRng(12);
  private readonly dummy = new THREE.Object3D();
  private visibility = 1;

  constructor(shape: FlyerShape, count: number) {
    this.mesh = new THREE.InstancedMesh(shape.geometry, shape.material, count);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < count; i++) {
      this.offsets.push(new THREE.Vector3(range(this.rng, -9, 9), range(this.rng, -3, 3), range(this.rng, -9, 9)));
    }
  }

  update(frame: FaunaFrame): void {
    this.visibility = damp(this.visibility, frame.night > 0.5 ? 0 : 1, 1, frame.dt);
    const angle = frame.time * 0.045;
    const center = new THREE.Vector3(Math.cos(angle) * 120, 58, Math.sin(angle) * 120 - 60);
    const heading = angle + Math.PI / 2;
    this.offsets.forEach((offset, i) => {
      const wobble = Math.sin(frame.time * 0.6 + i) * 1.5;
      this.dummy.position.set(center.x + offset.x + wobble, center.y + offset.y + Math.sin(frame.time + i) * 0.8, center.z + offset.z);
      this.dummy.rotation.set(0, -heading + Math.PI / 2, Math.sin(frame.time * 0.8 + i) * 0.15);
      this.dummy.scale.setScalar(1.1 * this.visibility);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = this.visibility > 0.02;
  }
}
