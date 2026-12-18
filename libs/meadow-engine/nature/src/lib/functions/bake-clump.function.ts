import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { CLUMP_PART_LEAVES, CLUMP_PART_PETALS } from '../data/clump.data';
import { BakedClump } from '../types/nature.interface';

/** Flattens a loaded plant model into one float geometry with a part attribute, its textures and the atlas rectangle of its petals. */
export function bakeClump(gltf: GLTF): BakedClump {
  gltf.scene.updateMatrixWorld(true);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const parts: number[] = [];
  const indices: number[] = [];
  const petalRect = new THREE.Vector4(1, 1, 0, 0);
  const point = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();
  let leaves: THREE.Texture | null = null;
  let petals: THREE.Texture | null = null;
  let height = 0;
  gltf.scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    const part = material.name === 'Flowers' ? CLUMP_PART_PETALS : CLUMP_PART_LEAVES;
    if (part === CLUMP_PART_PETALS) petals = material.map;
    else leaves = material.map;
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    const geometry = mesh.geometry;
    const position = geometry.attributes['position'];
    const normal = geometry.attributes['normal'];
    const uv = geometry.attributes['uv'];
    const offset = positions.length / 3;
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      positions.push(point.x, point.y, point.z);
      height = Math.max(height, point.y);
      direction.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize();
      normals.push(direction.x, direction.y, direction.z);
      const u = uv ? uv.getX(i) : 0;
      const v = uv ? uv.getY(i) : 0;
      uvs.push(u, v);
      parts.push(part);
      if (part === CLUMP_PART_PETALS)
        petalRect.set(Math.min(petalRect.x, u), Math.min(petalRect.y, v), Math.max(petalRect.z, u), Math.max(petalRect.w, v));
    }
    const index = geometry.index;
    if (index) for (let i = 0; i < index.count; i++) indices.push(index.getX(i) + offset);
    else for (let i = 0; i < position.count; i++) indices.push(i + offset);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('aPart', new THREE.Float32BufferAttribute(parts, 1));
  geometry.setIndex(indices);
  return { geometry, height, leaves, petals, petalRect };
}
