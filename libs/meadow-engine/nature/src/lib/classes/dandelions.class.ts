import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  createRng,
  HILL,
  LAKE,
  PATH_HALF_WIDTH,
  pathDistance,
  range,
  STREAM_HALF_WIDTH,
  streamDistance,
  terrainHeight,
  TREE,
} from '@meadow-engine/core';
import { DANDELION_COUNT, DANDELION_HEIGHT, DANDELION_REGROW, DANDELION_SPREAD } from '../data/interaction.data';
import { ModelPool } from './model-pool.class';

/** Dandelions (a ready-made model) scattered over the meadow; a touch blows their seed heads away, which grow back after a while. */
export class Dandelions {
  readonly group: THREE.Group;
  readonly heads: THREE.Vector3[] = [];
  private readonly pool: ModelPool;
  private readonly matrices: THREE.Matrix4[] = [];
  private readonly regrow: number[] = [];
  private readonly scales: number[] = [];

  constructor(gltf: GLTF) {
    this.pool = new ModelPool(gltf, DANDELION_COUNT);
    this.group = this.pool.group;
    const rng = createRng(404);
    for (let attempt = 0; this.matrices.length < DANDELION_COUNT && attempt < DANDELION_COUNT * 20; attempt++) {
      const angle = rng() * Math.PI * 2;
      const distance = range(rng, DANDELION_SPREAD[0], DANDELION_SPREAD[1]);
      const x = HILL.x + Math.cos(angle) * distance;
      const z = HILL.z + 20 + Math.sin(angle) * distance;
      if (
        Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.radius + 3 ||
        pathDistance(x, z) < PATH_HALF_WIDTH + 1 ||
        Math.hypot(x - TREE.x, z - TREE.z) < 5 ||
        streamDistance(x, z) < STREAM_HALF_WIDTH * 2
      )
        continue;
      const scale = (DANDELION_HEIGHT / this.pool.height) * range(rng, 0.8, 1.2);
      const base = new THREE.Vector3(x, terrainHeight(x, z) - 0.02, z);
      this.matrices.push(
        new THREE.Matrix4().compose(
          base,
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2),
          new THREE.Vector3(scale, scale, scale),
        ),
      );
      this.heads.push(base.clone().setY(base.y + DANDELION_HEIGHT * 0.85));
      this.regrow.push(0);
      this.scales.push(scale);
    }
    this.pool.count = this.matrices.length;
    this.matrices.forEach((matrix, index) => this.pool.place(index, matrix));
  }

  blow(index: number): THREE.Vector3 | null {
    if (this.regrow[index] > 0) return null;
    this.regrow[index] = DANDELION_REGROW;
    this.setHead(index, 0);
    return this.heads[index];
  }

  update(dt: number): void {
    this.regrow.forEach((left, index) => {
      if (left <= 0) return;
      this.regrow[index] = Math.max(0, left - dt);
      const grown = 1 - Math.min(1, this.regrow[index] / 3);
      this.setHead(index, this.regrow[index] > 3 ? 0 : grown);
    });
  }

  private setHead(index: number, amount: number): void {
    const position = new THREE.Vector3();
    const rotation = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    this.matrices[index].decompose(position, rotation, scale);
    this.pool.place(index, new THREE.Matrix4().compose(position, rotation, scale.multiplyScalar(Math.max(amount, 0.0001))), true);
  }
}
