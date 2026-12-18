import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { terrainHeight } from '@meadow-engine/core';
import { PLANTED_HEIGHT, PLANTED_LIMIT } from '../data/interaction.data';
import { ModelPool } from './model-pool.class';

/** Flowers you plant yourself: ready-made flower models that grow out of the grass where you click. */
export class Planter {
  readonly group: THREE.Group;
  private readonly pool: ModelPool;
  private readonly planted: { x: number; z: number; age: number; turn: number; size: number }[] = [];

  constructor(gltf: GLTF) {
    this.pool = new ModelPool(gltf, PLANTED_LIMIT);
    this.group = this.pool.group;
  }

  plant(x: number, z: number, grown = false): void {
    if (this.planted.length >= PLANTED_LIMIT) this.planted.shift();
    this.planted.push({ x, z, age: grown ? 10 : 0, turn: Math.random() * Math.PI * 2, size: 0.85 + Math.random() * 0.35 });
    this.pool.count = this.planted.length;
  }

  update(dt: number): void {
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    this.planted.forEach((flower, index) => {
      flower.age += dt;
      const grow = Math.min(1, flower.age / 1.6);
      const eased = 1 - Math.pow(1 - grow, 3) + Math.sin(grow * Math.PI) * 0.12;
      const scale = (PLANTED_HEIGHT / this.pool.height) * flower.size * Math.max(eased, 0.0001);
      rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), flower.turn);
      matrix.compose(
        new THREE.Vector3(flower.x, terrainHeight(flower.x, flower.z) - 0.02, flower.z),
        rotation,
        new THREE.Vector3(scale, scale, scale),
      );
      this.pool.place(index, matrix);
    });
  }
}
