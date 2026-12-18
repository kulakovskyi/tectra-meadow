import * as THREE from 'three';
import { createRng, LAKE, range } from '@meadow-engine/core';
import { FLOWER_CELLS } from '../data/clump.data';
import { CLUMP_FLOWER_FRAGMENT, CLUMP_GRASS_FRAGMENT, CLUMP_VERTEX } from '../data/clump-shader.data';
import { BakedClump, ClumpOptions, NatureContext } from '../types/nature.interface';

/** Instanced ready-made plants (grass tufts or flowers) that travel with the camera in a wrapping tile and sway with the shared wind. */
export class ClumpField {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly cameraUniform = new THREE.Vector3();

  constructor(context: NatureContext, clump: BakedClump, options: ClumpOptions, seed: number) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = clump.geometry.index;
    for (const name of ['position', 'normal', 'uv', 'aPart']) geometry.setAttribute(name, clump.geometry.attributes[name]);
    const rng = createRng(seed);
    const offsets = new Float32Array(options.count * 3);
    const params = new Float32Array(options.count * 4);
    for (let i = 0; i < options.count; i++) {
      offsets.set([range(rng, -options.tile / 2, options.tile / 2), 0, range(rng, -options.tile / 2, options.tile / 2)], i * 3);
      params.set(
        [range(rng, options.scale[0], options.scale[1]), rng() * Math.PI * 2, rng(), Math.floor(rng() * FLOWER_CELLS.length)],
        i * 4,
      );
    }
    geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
    geometry.instanceCount = options.count;
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const uniforms: Record<string, THREE.IUniform> = {
      ...THREE.UniformsLib.fog,
      ...context.uniforms,
      uHeightMap: { value: context.heightMap },
      uCamera: { value: this.cameraUniform },
      uTile: { value: options.tile },
      uFadeStart: { value: options.fadeStart },
      uHeight: { value: clump.height },
      uWaterLevel: { value: LAKE.level },
    };
    if (options.flowers) {
      uniforms['uLeaves'] = { value: clump.leaves };
      uniforms['uPetals'] = { value: clump.petals };
      uniforms['uSource'] = { value: clump.petalRect };
      uniforms['uCells'] = { value: FLOWER_CELLS.map(([a, b, c, d]) => new THREE.Vector4(a, b, c, d)) };
    }
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CLUMP_VERTEX,
      fragmentShader: options.flowers ? CLUMP_FLOWER_FRAGMENT : CLUMP_GRASS_FRAGMENT,
      side: THREE.DoubleSide,
      fog: true,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
  }

  update(camera: THREE.Camera): void {
    this.cameraUniform.copy(camera.position);
  }
}
