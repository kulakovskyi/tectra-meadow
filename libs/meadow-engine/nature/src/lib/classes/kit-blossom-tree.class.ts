import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { createRng, terrainHeight, TREE } from '@meadow-engine/core';
import { BLOSSOM_TINT, MAIN_TREE_HEIGHT, MAIN_TREE_SWAY, MAIN_TREE_WIDEN } from '../data/tree.data';
import { FoliageTint, SharedUniforms } from '../types/nature.interface';
import { KitScatter } from './kit-scatter.class';

/** The blossoming tree on the hill: a ready-made tree with its foliage tinted to cherry blossom, and the canopy shape petals and shadows are taken from. */
export class KitBlossomTree {
  readonly group = new THREE.Group();
  readonly clusters: THREE.Sphere[] = [];
  readonly canopyCenter = new THREE.Vector3();
  readonly canopyRadius: number;
  readonly foliage: FoliageTint[];

  constructor(gltf: GLTF, uniforms: SharedUniforms) {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const scale = MAIN_TREE_HEIGHT / (box.max.y - box.min.y || 1);
    const base = new THREE.Vector3(TREE.x, terrainHeight(TREE.x, TREE.z) - 0.3, TREE.z);
    const matrix = new THREE.Matrix4().compose(
      base,
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 2.4),
      new THREE.Vector3(scale * MAIN_TREE_WIDEN, scale, scale * MAIN_TREE_WIDEN),
    );
    const scatter = new KitScatter(gltf, [matrix], uniforms, MAIN_TREE_SWAY, true);
    this.foliage = scatter.foliage;
    for (const tint of this.foliage) {
      tint.tint.value.set(BLOSSOM_TINT);
      tint.mix.value = 0.95;
      tint.material.emissive.set('#3a1620');
    }
    this.group.add(scatter.group);

    const leafPoints: THREE.Vector3[] = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !/leaves/i.test((mesh.material as THREE.Material).name)) return;
      const position = mesh.geometry.attributes['position'];
      for (let i = 0; i < position.count; i += Math.max(1, Math.floor(position.count / 400))) {
        leafPoints.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(matrix));
      }
    });
    const canopy = new THREE.Box3().setFromPoints(leafPoints.length ? leafPoints : [base.clone().setY(base.y + MAIN_TREE_HEIGHT * 0.7)]);
    canopy.getCenter(this.canopyCenter);
    const size = canopy.getSize(new THREE.Vector3());
    this.canopyRadius = Math.max(size.x, size.z) / 2;
    const rng = createRng(4);
    for (let i = 0; i < 24 && leafPoints.length; i++)
      this.clusters.push(new THREE.Sphere(leafPoints[Math.floor(rng() * leafPoints.length)], 1.4));
  }
}
