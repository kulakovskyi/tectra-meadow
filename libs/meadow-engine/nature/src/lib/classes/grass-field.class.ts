import * as THREE from 'three';
import { createRng, LAKE, range } from '@meadow-engine/core';
import { GRASS_FRAGMENT, GRASS_VERTEX, TUFT_RADIUS } from '../data/grass-shader.data';
import { GrassLayerOptions, NatureContext } from '../types/nature.interface';

/** Instanced grass that follows the camera in a wrapping tile, bends with the wind and parts around pushers. */
export class GrassField {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  readonly count: number;
  private readonly cameraUniform = new THREE.Vector3();

  constructor(context: NatureContext, options: GrassLayerOptions, seed: number) {
    this.count = options.count;
    const blade = this.tuftGeometry(options.segments ?? 5, options.tuft ?? 1, seed);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = blade.index;
    geometry.setAttribute('position', blade.attributes['position']);
    geometry.setAttribute('aTuft', blade.attributes['aTuft']);
    const offsets = new Float32Array(options.count * 3);
    const params = new Float32Array(options.count * 4);
    const rng = createRng(seed);
    for (let i = 0; i < options.count; i++) {
      offsets.set([range(rng, -options.tile / 2, options.tile / 2), 0, range(rng, -options.tile / 2, options.tile / 2)], i * 3);
      params.set(
        [range(rng, options.height[0], options.height[1]), range(rng, options.width[0], options.width[1]), rng() * Math.PI * 2, rng()],
        i * 4,
      );
    }
    geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
    geometry.instanceCount = options.count;
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...THREE.UniformsLib.fog,
        ...context.uniforms,
        uHeightMap: { value: context.heightMap },
        uCamera: { value: this.cameraUniform },
        uTile: { value: options.tile },
        uFadeStart: { value: options.fadeStart },
        uFadeInner: { value: options.fadeInner },
        uSoftRoot: { value: options.softRoot ?? 0 },
        uWaterLevel: { value: LAKE.level },
      },
      vertexShader: GRASS_VERTEX,
      fragmentShader: GRASS_FRAGMENT,
      side: THREE.DoubleSide,
      fog: true,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
  }

  update(camera: THREE.Camera): void {
    this.cameraUniform.copy(camera.position);
  }

  private tuftGeometry(segments: number, blades: number, seed: number): THREE.BufferGeometry {
    const positions: number[] = [];
    const tufts: number[] = [];
    const indices: number[] = [];
    const rng = createRng(seed * 31 + 7);
    for (let b = 0; b < blades; b++) {
      const angle = (b / blades) * Math.PI * 2 + range(rng, -0.5, 0.5);
      const radius = blades === 1 ? 0 : range(rng, 0.08, TUFT_RADIUS);
      const tuft = [Math.cos(angle) * radius, Math.sin(angle) * radius, blades === 1 ? 1 : range(rng, 0.65, 1.15), range(rng, -1.2, 1.2)];
      const start = positions.length / 3;
      for (let i = 0; i < segments; i++) {
        const t = i / segments;
        positions.push(-0.5, t, 0, 0.5, t, 0);
        tufts.push(...tuft, ...tuft);
      }
      positions.push(0, 1, 0);
      tufts.push(...tuft);
      for (let i = 0; i < segments - 1; i++) {
        const a = start + i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const last = start + (segments - 1) * 2;
      indices.push(last, last + 1, start + segments * 2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('aTuft', new THREE.Float32BufferAttribute(tufts, 4));
    geometry.setIndex(indices);
    return geometry;
  }
}
