import * as THREE from 'three';
import { createRng, HILL, LAKE, pick, range, Rng, terrainHeight } from '@meadow-engine/core';
import {
  GROVE_BLOSSOM_COLOR,
  GROVE_BLOSSOM_SHARE,
  GROVE_CANOPY_COLORS,
  GROVE_COUNT,
  GROVE_DISTANCE,
  GROVE_SPREAD,
  GROVE_TREES,
  LONE_TREES,
} from '../data/tree.data';

/** Groves and lone trees on the plains around the hill: round, softly lit canopies that give the meadow depth and scale. */
export class Grove {
  readonly group = new THREE.Group();
  private readonly rng: Rng = createRng(611);

  constructor() {
    const spots = this.spots();
    const trunks = new THREE.InstancedMesh(
      this.trunkGeometry(),
      new THREE.MeshStandardMaterial({ color: '#5a4334', roughness: 0.95 }),
      spots.length,
    );
    const canopies = new THREE.InstancedMesh(
      this.canopyGeometry(),
      new THREE.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.4 }),
      spots.length,
    );
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const color = new THREE.Color();
    spots.forEach((spot, index) => {
      rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.rng() * Math.PI * 2);
      const scale = range(this.rng, 0.75, 1.5);
      matrix.compose(spot, rotation, new THREE.Vector3(scale * range(this.rng, 0.85, 1.15), scale, scale * range(this.rng, 0.85, 1.15)));
      trunks.setMatrixAt(index, matrix);
      canopies.setMatrixAt(index, matrix);
      color.set(this.rng() < GROVE_BLOSSOM_SHARE ? GROVE_BLOSSOM_COLOR : pick(this.rng, GROVE_CANOPY_COLORS));
      canopies.setColorAt(index, color);
    });
    trunks.receiveShadow = true;
    canopies.receiveShadow = true;
    this.group.add(trunks, canopies);
  }

  private spots(): THREE.Vector3[] {
    const spots: THREE.Vector3[] = [];
    const place = (x: number, z: number) => {
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.radius + 14) return;
      spots.push(new THREE.Vector3(x, terrainHeight(x, z) - 0.3, z));
    };
    for (let g = 0; g < GROVE_COUNT; g++) {
      const angle = this.rng() * Math.PI * 2;
      const distance = range(this.rng, GROVE_DISTANCE[0], GROVE_DISTANCE[1]);
      const cx = HILL.x + Math.cos(angle) * distance;
      const cz = HILL.z + Math.sin(angle) * distance;
      const spread = range(this.rng, GROVE_SPREAD[0], GROVE_SPREAD[1]);
      const trees = Math.round(range(this.rng, GROVE_TREES[0], GROVE_TREES[1]));
      for (let t = 0; t < trees; t++) {
        const a = this.rng() * Math.PI * 2;
        const r = spread * Math.sqrt(this.rng());
        place(cx + Math.cos(a) * r, cz + Math.sin(a) * r);
      }
    }
    for (let i = 0; i < LONE_TREES; i++) {
      const angle = this.rng() * Math.PI * 2;
      const distance = range(this.rng, GROVE_DISTANCE[0], GROVE_DISTANCE[1] + 60);
      place(HILL.x + Math.cos(angle) * distance, HILL.z + Math.sin(angle) * distance);
    }
    return spots;
  }

  private trunkGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.CylinderGeometry(0.16, 0.32, 3.4, 7, 1);
    geometry.translate(0, 1.7, 0);
    return geometry;
  }

  private canopyGeometry(): THREE.BufferGeometry {
    const center = new THREE.Vector3(0, 4.6, 0);
    const blobs: [number, number, number, number][] = [
      [0, 0, 0, 2.3],
      [1.3, -0.4, 0.4, 1.6],
      [-1.2, -0.3, -0.5, 1.7],
      [0.2, 0.9, -0.9, 1.5],
      [-0.4, -0.6, 1.2, 1.4],
    ];
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    let offset = 0;
    for (const [x, y, z, radius] of blobs) {
      const blob = new THREE.IcosahedronGeometry(radius, 2);
      blob.translate(center.x + x, center.y + y, center.z + z);
      const position = blob.attributes['position'] as THREE.BufferAttribute;
      const normal = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        const point = new THREE.Vector3().fromBufferAttribute(position, i);
        const jitter = 1 + (this.rng() - 0.5) * 0.08;
        point.sub(center).multiplyScalar(jitter).add(center);
        positions.push(point.x, point.y, point.z);
        normal
          .copy(point)
          .sub(center)
          .normalize()
          .add(new THREE.Vector3(0, 0.25, 0))
          .normalize();
        normals.push(normal.x, normal.y, normal.z);
      }
      const index = blob.index;
      if (index) for (let i = 0; i < index.count; i++) indices.push(index.getX(i) + offset);
      else for (let i = 0; i < position.count; i++) indices.push(i + offset);
      offset += position.count;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setIndex(indices);
    return geometry;
  }
}
