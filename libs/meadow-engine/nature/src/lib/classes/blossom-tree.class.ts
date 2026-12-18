import * as THREE from 'three';
import { createRng, pick, range, Rng, terrainHeight, TREE } from '@meadow-engine/core';
import {
  BARK_RADIAL,
  BLOSSOM_COLORS,
  CLUSTER_RADIUS,
  FOLIAGE_COLORS,
  FOLIAGE_SHARE,
  LEAF_REACH,
  SPRIG_LENGTH,
  SPRIGS_PER_TWIG,
  TRUNK_HEIGHT,
  TRUNK_RADIUS,
} from '../data/tree.data';
import { BARK_SWAY_PARS, BARK_SWAY_VERTEX, LEAF_FRAGMENT, LEAF_VERTEX } from '../data/tree-shader.data';
import { createBarkTexture, createBlossomTexture, createLeafTexture } from '../functions/canvas-texture.function';
import { SharedUniforms, Twig } from '../types/nature.interface';

/** The blossoming tree on the hill: procedural branches ending in sprigs, blossoms and leaves grown on those sprigs, one shared sway for wood and foliage. */
export class BlossomTree {
  readonly group = new THREE.Group();
  readonly clusters: THREE.Sphere[] = [];
  readonly canopyCenter = new THREE.Vector3();
  readonly canopyRadius: number;
  private readonly rng: Rng = createRng(2024);
  private readonly tubes: THREE.BufferGeometry[] = [];
  private readonly twigs: Twig[] = [];
  private readonly baseY: number;

  constructor(
    private readonly uniforms: SharedUniforms,
    leafCount: number,
  ) {
    const ground = terrainHeight(TREE.x, TREE.z);
    this.baseY = ground;
    const base = new THREE.Vector3(TREE.x, ground - 0.4, TREE.z);
    this.branch(base, new THREE.Vector3(0.08, 1, -0.05).normalize(), TRUNK_HEIGHT, TRUNK_RADIUS, 3);
    this.group.add(this.bark());

    const box = new THREE.Box3();
    for (const cluster of this.clusters) box.expandByPoint(cluster.center);
    box.getCenter(this.canopyCenter);
    this.canopyRadius = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + CLUSTER_RADIUS[1];

    const foliage = Math.round(leafCount * FOLIAGE_SHARE);
    this.group.add(this.foliage(leafCount - foliage, false), this.foliage(foliage, true));

    const proxy = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    for (const cluster of this.clusters) {
      const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(cluster.radius * 0.8, 1), proxy);
      sphere.position.copy(cluster.center);
      sphere.castShadow = true;
      this.group.add(sphere);
    }
  }

  private branch(start: THREE.Vector3, direction: THREE.Vector3, length: number, radius: number, depth: number): void {
    const points = [start.clone()];
    const segments = 4;
    let current = start.clone();
    const dir = direction.clone();
    for (let i = 1; i <= segments; i++) {
      dir.add(new THREE.Vector3(range(this.rng, -0.12, 0.12), range(this.rng, -0.04, 0.08), range(this.rng, -0.12, 0.12))).normalize();
      current = current.clone().addScaledVector(dir, length / segments);
      points.push(current);
    }
    const curve = new THREE.CatmullRomCurve3(points);
    this.tubes.push(this.taperedTube(curve, radius, radius * 0.58, depth === 3 ? BARK_RADIAL : depth === 2 ? 10 : 7, depth === 3));
    if (depth === 0) {
      this.sprigs(curve, radius * 0.58, dir);
      this.clusters.push(new THREE.Sphere(curve.getPointAt(0.8), range(this.rng, CLUSTER_RADIUS[0], CLUSTER_RADIUS[1])));
      return;
    }
    const children = depth === 3 ? 4 : depth === 2 ? 3 : 3;
    for (let i = 0; i < children; i++) {
      const at = curve.getPointAt(range(this.rng, depth === 3 ? 0.72 : 0.5, 0.98));
      const azimuth = (i / children) * Math.PI * 2 + range(this.rng, -0.4, 0.4);
      const spread = depth === 3 ? range(this.rng, 0.75, 1.05) : range(this.rng, 0.45, 0.9);
      const outward = new THREE.Vector3(Math.cos(azimuth), 0, Math.sin(azimuth));
      const childDir = direction.clone().multiplyScalar(Math.cos(spread)).addScaledVector(outward, Math.sin(spread)).normalize();
      childDir.y = Math.max(childDir.y, depth === 1 ? 0.05 : 0.25);
      this.branch(at, childDir.normalize(), length * range(this.rng, 0.6, 0.72), radius * 0.58, depth - 1);
    }
  }

  private sprigs(curve: THREE.Curve<THREE.Vector3>, radius: number, tipDirection: THREE.Vector3): void {
    this.twigs.push({ curve, from: 0.35 });
    for (let i = 0; i < SPRIGS_PER_TWIG; i++) {
      const start = curve.getPointAt(range(this.rng, 0.35, 0.95));
      const direction = tipDirection
        .clone()
        .add(new THREE.Vector3(range(this.rng, -1, 1), range(this.rng, -0.35, 0.7), range(this.rng, -1, 1)))
        .normalize();
      const length = range(this.rng, SPRIG_LENGTH[0], SPRIG_LENGTH[1]);
      const middle = start
        .clone()
        .addScaledVector(direction, length * 0.5)
        .add(new THREE.Vector3(0, -length * 0.08, 0));
      const end = start.clone().addScaledVector(direction, length);
      const sprig = new THREE.CatmullRomCurve3([start, middle, end]);
      this.tubes.push(this.taperedTube(sprig, Math.min(radius, 0.05), 0.012, 4, false));
      this.twigs.push({ curve: sprig, from: 0.15 });
    }
  }

  private bark(): THREE.Mesh {
    const material = new THREE.MeshStandardMaterial({
      map: createBarkTexture(),
      color: '#c4ad96',
      roughness: 0.9,
      envMapIntensity: 1.3,
      emissive: '#2b2019',
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, { uBaseY: { value: this.baseY } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${BARK_SWAY_PARS}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${BARK_SWAY_VERTEX}`);
    };
    const mesh = new THREE.Mesh(this.merge(this.tubes), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private taperedTube(curve: THREE.Curve<THREE.Vector3>, from: number, to: number, radial: number, flare: boolean): THREE.BufferGeometry {
    const lengthSegments = radial > 6 ? 12 : 5;
    const frames = curve.computeFrenetFrames(lengthSegments, false);
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= lengthSegments; i++) {
      const t = i / lengthSegments;
      const point = curve.getPointAt(t);
      const radius = (from + (to - from) * t) * (flare ? 1 + 0.45 * Math.pow(1 - t, 6) : 1);
      for (let j = 0; j <= radial; j++) {
        const angle = (j / radial) * Math.PI * 2;
        const normal = frames.normals[i]
          .clone()
          .multiplyScalar(Math.cos(angle))
          .addScaledVector(frames.binormals[i], Math.sin(angle))
          .normalize();
        positions.push(point.x + normal.x * radius, point.y + normal.y * radius, point.z + normal.z * radius);
        normals.push(normal.x, normal.y, normal.z);
        uvs.push((j / radial) * 2, t * 3);
      }
    }
    for (let i = 0; i < lengthSegments; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * (radial + 1) + j;
        const b = a + radial + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
  }

  private merge(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let offset = 0;
    for (const geometry of geometries) {
      positions.push(...(geometry.attributes['position'].array as Float32Array));
      normals.push(...(geometry.attributes['normal'].array as Float32Array));
      uvs.push(...(geometry.attributes['uv'].array as Float32Array));
      for (const index of geometry.index?.array ?? []) indices.push(index + offset);
      offset += geometry.attributes['position'].count;
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    merged.setIndex(indices);
    return merged;
  }

  private foliage(count: number, leaves: boolean): THREE.Mesh {
    const quad = new THREE.PlaneGeometry(1, 1);
    if (leaves) quad.translate(0, 0.5, 0);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = quad.index;
    geometry.setAttribute('position', quad.attributes['position']);
    geometry.setAttribute('uv', quad.attributes['uv']);
    const offsets = new Float32Array(count * 3);
    const spheres = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const rotations = new Float32Array(count * 4);
    const color = new THREE.Color();
    const scatter = new THREE.Vector3();
    const twigPoint = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const twig = this.twigs[Math.floor(this.rng() * this.twigs.length)];
      const t = twig.from + (1 - twig.from) * Math.pow(this.rng(), 0.7);
      twig.curve.getPointAt(t, twigPoint);
      twig.curve.getTangentAt(t, tangent);
      scatter.set(range(this.rng, -1, 1), range(this.rng, -0.4, 1), range(this.rng, -1, 1)).normalize();
      const reach = (leaves ? 0.6 : 1) * LEAF_REACH * Math.pow(this.rng(), 1.4);
      const point = twigPoint.clone().addScaledVector(scatter, reach);
      offsets.set([point.x, point.y, point.z], i * 3);
      const outward = point.clone().sub(this.canopyCenter).normalize();
      const normal = outward
        .multiplyScalar(0.65)
        .addScaledVector(scatter, 0.45)
        .add(new THREE.Vector3(0, 0.25, 0))
        .normalize();
      spheres.set([normal.x, normal.y, normal.z], i * 3);
      color.set(pick(this.rng, leaves ? FOLIAGE_COLORS : BLOSSOM_COLORS));
      const depth = THREE.MathUtils.clamp(point.distanceTo(this.canopyCenter) / this.canopyRadius, 0, 1);
      const inner = 0.62 + 0.38 * depth;
      colors.set([color.r * inner, color.g * inner, color.b * inner], i * 3);
      const yaw = Math.atan2(scatter.x + tangent.x, scatter.z + tangent.z) + range(this.rng, -0.6, 0.6);
      const pitch = leaves ? range(this.rng, 0.5, 1.4) : range(this.rng, -1.3, 1.3);
      const size = leaves ? range(this.rng, 0.36, 0.5) : range(this.rng, 0.46, 0.72);
      rotations.set([yaw, pitch, size, this.rng()], i * 4);
    }
    geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute('aSphere', new THREE.InstancedBufferAttribute(spheres, 3));
    geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geometry.setAttribute('aRot', new THREE.InstancedBufferAttribute(rotations, 4));
    geometry.instanceCount = count;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...THREE.UniformsLib.fog,
        ...this.uniforms,
        uMap: { value: leaves ? createLeafTexture() : createBlossomTexture() },
        uBaseY: { value: this.baseY },
      },
      vertexShader: LEAF_VERTEX,
      fragmentShader: LEAF_FRAGMENT,
      side: THREE.DoubleSide,
      fog: true,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  }
}
