import * as THREE from 'three';
import { createRng, HILL, LAKE, pick, range, Rng, terrainHeight } from '@meadow-engine/core';
import { createBlossomTexture, createLeafTexture } from '../functions/canvas-texture.function';
import {
  GROVE_BLOBS,
  GROVE_BLOSSOM_COLOR,
  GROVE_CANOPY_CENTER,
  GROVE_LEAVES_PER_TREE,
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
    const blossoming = spots.map(() => this.rng() < GROVE_BLOSSOM_SHARE);
    const blossomTrees = blossoming.filter(Boolean).length;
    const leaves = this.foliage(createLeafTexture(), (spots.length - blossomTrees) * GROVE_LEAVES_PER_TREE);
    const blossoms = this.foliage(createBlossomTexture(), blossomTrees * GROVE_LEAVES_PER_TREE);
    const matrix = new THREE.Matrix4();
    const local = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const color = new THREE.Color();
    const cardColor = new THREE.Color();
    const direction = new THREE.Vector3();
    const point = new THREE.Vector3();
    const outward = new THREE.Vector3();
    const euler = new THREE.Euler();
    const cursor = { leaves: 0, blossoms: 0 };
    spots.forEach((spot, index) => {
      rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.rng() * Math.PI * 2);
      const scale = range(this.rng, 0.75, 1.5);
      matrix.compose(spot, rotation, new THREE.Vector3(scale * range(this.rng, 0.85, 1.15), scale, scale * range(this.rng, 0.85, 1.15)));
      trunks.setMatrixAt(index, matrix);
      canopies.setMatrixAt(index, matrix);
      const blossom = blossoming[index];
      color.set(blossom ? GROVE_BLOSSOM_COLOR : pick(this.rng, GROVE_CANOPY_COLORS));
      canopies.setColorAt(index, color.clone().multiplyScalar(0.9));
      const target = blossom ? blossoms : leaves;
      const key = blossom ? 'blossoms' : 'leaves';
      const center = new THREE.Vector3(0, GROVE_CANOPY_CENTER, 0).applyMatrix4(matrix);
      for (let l = 0; l < GROVE_LEAVES_PER_TREE; l++) {
        const [bx, by, bz, radius] = GROVE_BLOBS[Math.floor(this.rng() * GROVE_BLOBS.length)];
        direction.set(range(this.rng, -1, 1), range(this.rng, -0.45, 1), range(this.rng, -1, 1)).normalize();
        point.set(bx, GROVE_CANOPY_CENTER + by, bz).addScaledVector(direction, radius * range(this.rng, 0.88, 1.05));
        euler.set(range(this.rng, -1.4, 1.4), this.rng() * Math.PI * 2, range(this.rng, -1.4, 1.4));
        local.compose(point, new THREE.Quaternion().setFromEuler(euler), new THREE.Vector3().setScalar(range(this.rng, 0.42, 0.66)));
        const world = matrix.clone().multiply(local);
        target.mesh.setMatrixAt(cursor[key], world);
        outward
          .setFromMatrixPosition(world)
          .sub(center)
          .normalize()
          .add(new THREE.Vector3(0, 0.3, 0))
          .normalize();
        target.outward.set([outward.x, outward.y, outward.z], cursor[key] * 3);
        cardColor.copy(color).multiplyScalar(range(this.rng, 0.92, 1.18));
        target.mesh.setColorAt(cursor[key], cardColor);
        cursor[key]++;
      }
    });
    trunks.receiveShadow = true;
    canopies.receiveShadow = true;
    this.group.add(trunks, canopies, leaves.mesh, blossoms.mesh);
  }

  private foliage(map: THREE.Texture, count: number): { mesh: THREE.InstancedMesh; outward: Float32Array } {
    const geometry = new THREE.PlaneGeometry(1, 1);
    const outward = new Float32Array(Math.max(count, 1) * 3);
    geometry.setAttribute('aOutward', new THREE.InstancedBufferAttribute(outward, 3));
    const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.5 });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aOutward;')
        .replace(
          '#include <defaultnormal_vertex>',
          '#include <defaultnormal_vertex>\ntransformedNormal = normalize(normalMatrix * aOutward);',
        );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
      );
    };
    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(count, 1));
    mesh.count = count;
    mesh.receiveShadow = true;
    return { mesh, outward };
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
    const geometry = new THREE.CylinderGeometry(0.16, 0.32, 3.4, 10, 1);
    geometry.translate(0, 1.7, 0);
    return geometry;
  }

  private canopyGeometry(): THREE.BufferGeometry {
    const center = new THREE.Vector3(0, GROVE_CANOPY_CENTER, 0);
    const geometries: THREE.BufferGeometry[] = [];
    for (const [x, y, z, radius] of GROVE_BLOBS) {
      const blob = new THREE.IcosahedronGeometry(radius * 0.96, 2);
      const position = blob.attributes['position'] as THREE.BufferAttribute;
      const normals = new Float32Array(position.count * 3);
      const vertex = new THREE.Vector3();
      const normal = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        vertex.fromBufferAttribute(position, i);
        const bump = 1 + 0.07 * Math.sin(vertex.x * 2.1 + vertex.z * 1.3) * Math.cos(vertex.y * 2.4 - vertex.x * 0.7);
        vertex
          .multiplyScalar(bump)
          .add(new THREE.Vector3(x, y, z))
          .add(center);
        position.setXYZ(i, vertex.x, vertex.y, vertex.z);
        normal
          .copy(vertex)
          .sub(center)
          .normalize()
          .add(new THREE.Vector3(0, 0.25, 0))
          .normalize();
        normals.set([normal.x, normal.y, normal.z], i * 3);
      }
      blob.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      blob.deleteAttribute('uv');
      geometries.push(blob);
    }
    return this.merge(geometries);
  }

  private merge(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const positions: number[] = [];
    const normals: number[] = [];
    for (const geometry of geometries) {
      positions.push(...(geometry.attributes['position'].array as Float32Array));
      normals.push(...(geometry.attributes['normal'].array as Float32Array));
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return merged;
  }
}
