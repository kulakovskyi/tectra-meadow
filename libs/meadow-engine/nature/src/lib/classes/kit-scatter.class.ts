import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { KIT_SWAY_PARS, KIT_SWAY_VERTEX } from '../data/kit-shader.data';
import { floatGeometry } from '../functions/float-geometry.function';
import { SharedUniforms } from '../types/nature.interface';

/** Copies of one ready-made model drawn with instancing: one instanced mesh per part of the model, its own materials, an optional gentle sway. */
export class KitScatter {
  readonly group = new THREE.Group();
  readonly materials: THREE.MeshStandardMaterial[] = [];

  constructor(gltf: GLTF, transforms: THREE.Matrix4[], uniforms: SharedUniforms, sway = 0, castShadow = false) {
    if (transforms.length === 0) return;
    const meshes: THREE.Mesh[] = [];
    gltf.scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
    });
    const height = Math.max(...meshes.map((mesh) => new THREE.Box3().setFromObject(mesh).max.y), 0.5);
    for (const mesh of meshes) {
      const material = (mesh.material as THREE.MeshStandardMaterial).clone();
      material.vertexColors = false;
      material.envMapIntensity = 0.6;
      if (sway > 0) {
        material.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, {
            uTime: uniforms.uTime,
            uWindDir: uniforms.uWindDir,
            uWindStrength: uniforms.uWindStrength,
            uKitHeight: { value: height },
            uKitSway: { value: sway },
          });
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', `#include <common>\n${KIT_SWAY_PARS}`)
            .replace('#include <begin_vertex>', `#include <begin_vertex>\n${KIT_SWAY_VERTEX}`);
        };
      }
      this.materials.push(material);
      const instanced = new THREE.InstancedMesh(floatGeometry(mesh), material, transforms.length);
      transforms.forEach((matrix, index) => instanced.setMatrixAt(index, matrix));
      instanced.instanceMatrix.needsUpdate = true;
      instanced.computeBoundingSphere();
      instanced.castShadow = castShadow;
      instanced.receiveShadow = true;
      this.group.add(instanced);
    }
  }
}
