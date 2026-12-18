import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { floatGeometry } from '../functions/float-geometry.function';

/** A fixed-size pool of copies of a ready-made model, one instanced mesh per part, with per-copy scale that can grow, shrink or hide. */
export class ModelPool {
  readonly group = new THREE.Group();
  readonly parts: { mesh: THREE.InstancedMesh; translucent: boolean }[] = [];
  readonly height: number;

  constructor(gltf: GLTF, capacity: number) {
    const meshes: THREE.Mesh[] = [];
    gltf.scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
    });
    this.height = Math.max(...meshes.map((mesh) => new THREE.Box3().setFromObject(mesh).max.y), 0.01);
    for (const mesh of meshes) {
      const material = (mesh.material as THREE.MeshStandardMaterial).clone();
      material.vertexColors = false;
      material.side = THREE.DoubleSide;
      const instanced = new THREE.InstancedMesh(floatGeometry(mesh), material, capacity);
      instanced.count = 0;
      instanced.frustumCulled = false;
      instanced.receiveShadow = true;
      this.parts.push({ mesh: instanced, translucent: material.transparent || material.opacity < 1 });
      this.group.add(instanced);
    }
  }

  set count(value: number) {
    for (const { mesh } of this.parts) mesh.count = value;
  }

  place(index: number, matrix: THREE.Matrix4, onlyTranslucent = false, skipTranslucent = false): void {
    for (const { mesh, translucent } of this.parts) {
      if ((onlyTranslucent && !translucent) || (skipTranslucent && translucent)) continue;
      mesh.setMatrixAt(index, matrix);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
