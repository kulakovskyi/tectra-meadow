import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { createRng, range, terrainHeight, TREE } from '@meadow-engine/core';
import { FLOWER_CELLS } from '../data/clump.data';
import { FOLIAGE_TINT_FRAGMENT, FOLIAGE_TINT_PARS } from '../data/foliage-shader.data';
import {
  BARK_TINT,
  BLOSSOM_CELLS,
  BLOSSOM_COUNT,
  BLOSSOM_REACH,
  BLOSSOM_SIZE,
  BLOSSOM_TINT,
  MAIN_TREE_HEIGHT,
  MAIN_TREE_WIDEN,
} from '../data/tree.data';
import { SharedUniforms } from '../types/nature.interface';
import { KitScatter } from './kit-scatter.class';

/** The cherry tree on the hill: a ready-made bare tree from the kit, its branches covered in blossoms cut from the kit's painted flower atlas. */
export class KitBlossomTree {
  readonly group = new THREE.Group();
  readonly clusters: THREE.Sphere[] = [];
  readonly canopyCenter = new THREE.Vector3();
  readonly canopyRadius: number;
  readonly crown = new THREE.Group();
  readonly crownTint = { value: new THREE.Color(BLOSSOM_TINT) };
  readonly crownMix = { value: 0.55 };

  constructor(gltf: GLTF, atlas: THREE.Texture | null, uniforms: SharedUniforms) {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const scale = MAIN_TREE_HEIGHT / (box.max.y - box.min.y || 1);
    const base = new THREE.Vector3(TREE.x, terrainHeight(TREE.x, TREE.z) - 0.3, TREE.z);
    const matrix = new THREE.Matrix4().compose(
      base,
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 2.4),
      new THREE.Vector3(scale * MAIN_TREE_WIDEN, scale, scale * MAIN_TREE_WIDEN),
    );
    const bark = new KitScatter(gltf, [matrix], uniforms, 0, true, true);
    for (const tint of bark.foliage) {
      tint.tint.value.set(BARK_TINT);
      tint.mix.value = 1;
    }
    this.group.add(bark.group);

    const branches: THREE.Vector3[] = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const position = mesh.geometry.attributes['position'];
      for (let i = 0; i < position.count; i++) {
        const point = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(matrix);
        if (point.y - base.y > MAIN_TREE_HEIGHT * 0.4) branches.push(point);
      }
    });
    const crown = new THREE.Box3().setFromPoints(branches);
    crown.getCenter(this.canopyCenter);
    const size = crown.getSize(new THREE.Vector3());
    this.canopyRadius = Math.max(size.x, size.z) / 2 + BLOSSOM_REACH;
    const rng = createRng(4);
    for (let i = 0; i < 24 && branches.length; i++)
      this.clusters.push(new THREE.Sphere(branches[Math.floor(rng() * branches.length)], 1.4));
    this.group.add(this.crown);
    if (atlas && branches.length)
      for (const cell of BLOSSOM_CELLS)
        this.crown.add(this.blossoms(atlas, FLOWER_CELLS[cell], branches, Math.round(BLOSSOM_COUNT / BLOSSOM_CELLS.length), rng));
  }

  private blossoms(
    atlas: THREE.Texture,
    cell: [number, number, number, number],
    branches: THREE.Vector3[],
    count: number,
    rng: () => number,
  ): THREE.InstancedMesh {
    const map = atlas.clone();
    map.offset.set(cell[0], cell[1]);
    map.repeat.set(cell[2] - cell[0], cell[3] - cell[1]);
    map.needsUpdate = true;
    const geometry = new THREE.PlaneGeometry(1, 1);
    const outward = new Float32Array(count * 3);
    geometry.setAttribute('aOutward', new THREE.InstancedBufferAttribute(outward, 3));
    const material = new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.8,
      emissive: new THREE.Color('#2a1218'),
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uFoliageTint: this.crownTint, uFoliageMix: this.crownMix });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aOutward;')
        .replace(
          '#include <defaultnormal_vertex>',
          '#include <defaultnormal_vertex>\ntransformedNormal = normalize(normalMatrix * aOutward);',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${FOLIAGE_TINT_PARS}`)
        .replace('#include <map_fragment>', FOLIAGE_TINT_FRAGMENT)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    };
    material.customProgramCacheKey = () => 'blossom-card';
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    const position = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const card = new THREE.Matrix4();
    const tone = new THREE.Color();
    for (let i = 0; i < count; i++) {
      direction.set(range(rng, -1, 1), range(rng, -0.35, 1), range(rng, -1, 1)).normalize();
      position.copy(branches[Math.floor(rng() * branches.length)]).addScaledVector(direction, BLOSSOM_REACH * Math.pow(rng(), 0.8));
      const size = range(rng, BLOSSOM_SIZE[0], BLOSSOM_SIZE[1]);
      card.compose(
        position,
        new THREE.Quaternion().setFromEuler(new THREE.Euler(range(rng, -1.5, 1.5), rng() * Math.PI * 2, range(rng, -1.5, 1.5))),
        new THREE.Vector3(size, size, size),
      );
      mesh.setMatrixAt(i, card);
      const out = position
        .clone()
        .sub(this.canopyCenter)
        .normalize()
        .add(new THREE.Vector3(0, 0.35, 0))
        .normalize();
      outward.set([out.x, out.y, out.z], i * 3);
      mesh.setColorAt(i, tone.setHSL(0.96, 0.5, range(rng, 0.82, 0.97)));
    }
    mesh.receiveShadow = true;
    return mesh;
  }
}
