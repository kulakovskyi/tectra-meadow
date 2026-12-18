import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { FOLIAGE_TINT_FRAGMENT, FOLIAGE_TINT_PARS } from '../data/foliage-shader.data';
import {
  KIT_SNOW_FRAGMENT,
  KIT_SNOW_FRAGMENT_PARS,
  KIT_SNOW_VERTEX,
  KIT_SNOW_VERTEX_PARS,
  KIT_SWAY_PARS,
  KIT_SWAY_VERTEX,
} from '../data/kit-shader.data';
import { floatGeometry } from '../functions/float-geometry.function';
import { FoliageTint, SharedUniforms } from '../types/nature.interface';

/** Copies of one ready-made model drawn with instancing: one instanced mesh per part of the model, its own materials, an optional gentle sway. */
export class KitScatter {
  readonly group = new THREE.Group();
  readonly materials: THREE.MeshStandardMaterial[] = [];
  readonly foliage: FoliageTint[] = [];

  constructor(gltf: GLTF, transforms: THREE.Matrix4[], uniforms: SharedUniforms, sway = 0, castShadow = false, tintAll = false) {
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
      const leafy = tintAll || /leaves|flowers/i.test(material.name);
      const tint: FoliageTint = { material, tint: { value: new THREE.Color(1, 1, 1) }, mix: { value: 0 } };
      if (leafy) this.foliage.push(tint);
      material.customProgramCacheKey = () => `kit-${leafy}-${sway > 0}`;
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, {
          uTime: uniforms.uTime,
          uWindDir: uniforms.uWindDir,
          uWindStrength: uniforms.uWindStrength,
          uKitHeight: { value: height },
          uKitSway: { value: sway },
        });
        if (sway > 0)
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', `#include <common>\n${KIT_SWAY_PARS}`)
            .replace('#include <begin_vertex>', `#include <begin_vertex>\n${KIT_SWAY_VERTEX}`);
        if (leafy) {
          Object.assign(shader.uniforms, { uFoliageTint: tint.tint, uFoliageMix: tint.mix });
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>\n${FOLIAGE_TINT_PARS}`)
            .replace('#include <map_fragment>', FOLIAGE_TINT_FRAGMENT);
        }
        Object.assign(shader.uniforms, { uSnow: uniforms.uSnow });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${KIT_SNOW_VERTEX_PARS}`)
          .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\n${KIT_SNOW_VERTEX}`);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\n${KIT_SNOW_FRAGMENT_PARS}`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n${KIT_SNOW_FRAGMENT}`);
      };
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
