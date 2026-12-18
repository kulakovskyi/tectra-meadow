import * as THREE from 'three';
import { createRng, LAKE, pick, range } from '@meadow-engine/core';
import { FLOWER_COLORS, PETAL_ROWS, PETAL_WIDTH, PETALS, STEM_SEGMENTS, STEM_SIDES } from '../data/flower.data';
import { FLOWER_FRAGMENT, FLOWER_VERTEX } from '../data/flower-shader.data';
import { NatureContext } from '../types/nature.interface';

/** Wildflowers scattered through the near grass tile, swaying with the same wind as the blades. */
export class FlowerField {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly cameraUniform = new THREE.Vector3();

  constructor(context: NatureContext, count: number, tile: number) {
    const base = this.flowerGeometry();
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = base.index;
    for (const name of ['position', 'uv', 'aPart']) geometry.setAttribute(name, base.attributes[name]);
    const rng = createRng(77);
    const offsets = new Float32Array(count * 3);
    const params = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const clusterX = range(rng, -tile / 2, tile / 2);
      const clusterZ = range(rng, -tile / 2, tile / 2);
      offsets.set([clusterX, 0, clusterZ], i * 3);
      params.set([range(rng, 0.45, 1.05), range(rng, 0.2, 0.34), rng() * Math.PI * 2, rng()], i * 4);
      color.set(pick(rng, FLOWER_COLORS));
      colors.set([color.r, color.g, color.b], i * 3);
    }
    geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
    geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geometry.instanceCount = count;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...THREE.UniformsLib.fog,
        ...context.uniforms,
        uHeightMap: { value: context.heightMap },
        uCamera: { value: this.cameraUniform },
        uTile: { value: tile },
        uWaterLevel: { value: LAKE.level },
      },
      vertexShader: FLOWER_VERTEX,
      fragmentShader: FLOWER_FRAGMENT,
      side: THREE.DoubleSide,
      fog: true,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
  }

  update(camera: THREE.Camera): void {
    this.cameraUniform.copy(camera.position);
  }

  private flowerGeometry(): THREE.BufferGeometry {
    const positions: number[] = [];
    const uvs: number[] = [];
    const parts: number[] = [];
    const indices: number[] = [];
    const vertex = (x: number, y: number, z: number, u: number, v: number, part: number): number => {
      positions.push(x, y, z);
      uvs.push(u, v);
      parts.push(part);
      return positions.length / 3 - 1;
    };
    const rings: number[][] = [];
    for (let i = 0; i <= STEM_SEGMENTS; i++) {
      const t = i / STEM_SEGMENTS;
      const ring: number[] = [];
      for (let k = 0; k < STEM_SIDES; k++) {
        const angle = (k / STEM_SIDES) * Math.PI * 2;
        ring.push(vertex(Math.cos(angle), t, Math.sin(angle), k / STEM_SIDES, t, 0));
      }
      rings.push(ring);
    }
    for (let i = 0; i < STEM_SEGMENTS; i++) {
      for (let k = 0; k < STEM_SIDES; k++) {
        const next = (k + 1) % STEM_SIDES;
        indices.push(rings[i][k], rings[i + 1][k], rings[i][next], rings[i][next], rings[i + 1][k], rings[i + 1][next]);
      }
    }
    for (let k = 0; k < PETALS; k++) {
      const angle = (k / PETALS) * Math.PI * 2;
      const ax = Math.cos(angle);
      const az = Math.sin(angle);
      const rows: number[][] = [];
      for (const radius of PETAL_ROWS) {
        const v = (radius - PETAL_ROWS[0]) / (PETAL_ROWS[PETAL_ROWS.length - 1] - PETAL_ROWS[0]);
        const width = PETAL_WIDTH * 0.5;
        const y = 0.12 * radius + 0.55 * radius * radius;
        rows.push([
          vertex(ax * radius - az * width, y, az * radius + ax * width, 0, v, 1),
          vertex(ax * radius + az * width, y, az * radius - ax * width, 1, v, 1),
        ]);
      }
      for (let i = 0; i < rows.length - 1; i++)
        indices.push(rows[i][0], rows[i][1], rows[i + 1][1], rows[i][0], rows[i + 1][1], rows[i + 1][0]);
    }
    const sepalTip = vertex(0, -0.12, 0, 0.5, 0, 3);
    const sepal: number[] = [];
    for (let k = 0; k < 5; k++) {
      const angle = (k / 5) * Math.PI * 2;
      sepal.push(vertex(Math.cos(angle) * 0.15, 0.02, Math.sin(angle) * 0.15, 0.5, 1, 3));
    }
    for (let k = 0; k < 5; k++) indices.push(sepalTip, sepal[(k + 1) % 5], sepal[k]);
    const top = vertex(0, 0.09, 0, 0.5, 1, 2);
    const ring: number[] = [];
    for (let k = 0; k < 7; k++) {
      const angle = (k / 7) * Math.PI * 2;
      ring.push(vertex(Math.cos(angle) * 0.13, 0.025, Math.sin(angle) * 0.13, 0.5, 0, 2));
    }
    for (let k = 0; k < 7; k++) indices.push(top, ring[k], ring[(k + 1) % 7]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setAttribute('aPart', new THREE.Float32BufferAttribute(parts, 1));
    geometry.setIndex(indices);
    return geometry;
  }
}
