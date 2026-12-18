import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  BRIDGE,
  STREAM_HALF_WIDTH,
  streamDistance,
  createRng,
  HILL,
  LAKE,
  LOGS,
  BOULDERS,
  PATH,
  PATH_HALF_WIDTH,
  pathDistance,
  pick,
  range,
  Rng,
  groundHeight,
  TREE,
} from '@meadow-engine/core';
import {
  FOREST_SCALES,
  FOREST_SWAY,
  GROVE_COUNT,
  GROVE_DISTANCE,
  GROVE_SPREAD,
  GROVE_TREES,
  LONE_TREES,
  PATH_STONE_STEP,
  BRIDGE_THICKNESS,
  FOREST_UPRIGHT,
} from '../data/tree.data';
import { FoliageTint, ForestKind as Kind, ForestModels, SharedUniforms } from '../types/nature.interface';
import { KitScatter } from './kit-scatter.class';
import { groundTurn } from '../functions/model-shape.function';

/** Groves of ready-made trees with bushes, ferns, mushrooms, rocks and a stone path, planted around the hill and drawn with instancing. */
export class Forest {
  readonly group = new THREE.Group();
  readonly foliage: (FoliageTint & { kind: Kind })[] = [];
  private readonly rng: Rng = createRng(917);
  private readonly placements = new Map<GLTF, THREE.Matrix4[]>();

  constructor(
    private readonly models: ForestModels,
    uniforms: SharedUniforms,
  ) {
    this.plantGroves();
    this.plantMeadowEdges();
    this.layPath();
    this.buildBridge();
    for (const [gltf, transforms] of this.placements) {
      const kind = (Object.keys(models) as Kind[]).find((key) => models[key].includes(gltf)) ?? 'rocks';
      const sway =
        kind === 'common' || kind === 'twisted' || kind === 'pines'
          ? FOREST_SWAY.trees
          : kind === 'bushes'
            ? FOREST_SWAY.bushes
            : kind === 'ferns'
              ? FOREST_SWAY.ferns
              : kind === 'ground'
                ? FOREST_SWAY.ground
                : 0;
      const scatter = new KitScatter(gltf, transforms, uniforms, sway);
      for (const tint of scatter.foliage) this.foliage.push({ ...tint, kind });
      this.group.add(scatter.group);
    }
  }

  private plantGroves(): void {
    const tree = (x: number, z: number) => {
      const far = Math.hypot(x - HILL.x, z - HILL.z) > 210;
      const roll = this.rng();
      const kind: Kind = far ? (roll < 0.55 ? 'pines' : 'common') : roll < 0.12 ? 'twisted' : roll < 0.25 ? 'pines' : 'common';
      this.put(kind, x, z, 0.3, 6);
    };
    for (let g = 0; g < GROVE_COUNT; g++) {
      const angle = this.rng() * Math.PI * 2;
      const distance = range(this.rng, GROVE_DISTANCE[0], GROVE_DISTANCE[1]);
      const cx = HILL.x + Math.cos(angle) * distance;
      const cz = HILL.z + Math.sin(angle) * distance;
      const spread = range(this.rng, GROVE_SPREAD[0], GROVE_SPREAD[1]);
      const trees = Math.round(range(this.rng, GROVE_TREES[0], GROVE_TREES[1]));
      for (let t = 0; t < trees; t++) {
        const [x, z] = this.around(cx, cz, spread);
        tree(x, z);
      }
      for (let b = 0, n = Math.round(range(this.rng, 2, 5)); b < n; b++) this.put('bushes', ...this.around(cx, cz, spread * 1.15), 0.1, 3);
      for (let f = 0, n = Math.round(range(this.rng, 4, 8)); f < n; f++) this.put('ferns', ...this.around(cx, cz, spread * 1.25), 0.05, 2);
      for (let m = 0, n = Math.round(range(this.rng, 0, 3)); m < n; m++)
        this.put('mushrooms', ...this.around(cx, cz, spread * 0.8), 0.02, 1);
    }
    for (let i = 0; i < LONE_TREES; i++) {
      const angle = this.rng() * Math.PI * 2;
      const distance = range(this.rng, GROVE_DISTANCE[0], GROVE_DISTANCE[1] + 60);
      tree(HILL.x + Math.cos(angle) * distance, HILL.z + Math.sin(angle) * distance);
    }
  }

  private plantMeadowEdges(): void {
    const ring = (count: number, from: number, to: number, kind: Kind, sink: number, clearance: number) => {
      for (let i = 0; i < count; i++) {
        const angle = this.rng() * Math.PI * 2;
        const distance = range(this.rng, from, to);
        this.put(kind, HILL.x + Math.cos(angle) * distance, HILL.z + Math.sin(angle) * distance, sink, clearance);
      }
    };
    ring(30, 30, 110, 'bushes', 0.1, 3);
    ring(26, 30, 250, 'rocks', 0.2, 2);
    ring(110, 10, 95, 'pebbles', 0.05, 1);
    ring(160, 8, 75, 'ground', 0.02, 1);
    for (const spot of [...LOGS, ...BOULDERS]) {
      for (let i = 0; i < 3; i++) this.put('ferns', ...this.around(spot.x, spot.z, 3.5 * spot.scale), 0.05, 0);
      if (LOGS.includes(spot)) for (let i = 0; i < 6; i++) this.put('mushrooms', ...this.around(spot.x, spot.z, 2.2 * spot.scale), 0.02, 0);
    }
    for (let i = 0; i < 30; i++) {
      const angle = this.rng() * Math.PI * 2;
      const distance = LAKE.radius + range(this.rng, 0.5, 4);
      this.put('pebbles', LAKE.x + Math.cos(angle) * distance, LAKE.z + Math.sin(angle) * distance, 0.05, -1, true);
    }
  }

  private layPath(): void {
    for (let i = 0; i < PATH.length - 1; i++) {
      const [ax, az] = PATH[i];
      const [bx, bz] = PATH[i + 1];
      const length = Math.hypot(bx - ax, bz - az);
      const steps = Math.floor(length / PATH_STONE_STEP);
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const side = range(this.rng, -0.35, 0.35) * PATH_HALF_WIDTH;
        const x = ax + (bx - ax) * t + ((bz - az) / length) * side;
        const z = az + (bz - az) * t - ((bx - ax) / length) * side;
        if (Math.hypot(x - BRIDGE.x, z - BRIDGE.z) > BRIDGE.length / 2 - 0.2 && streamDistance(x, z) > STREAM_HALF_WIDTH * 1.3)
          this.add('pathStones', x, z, 0.07, true);
      }
    }
  }

  private buildBridge(): void {
    const model = this.models.bridge[0];
    if (!model) return;
    const box = new THREE.Box3().setFromObject(model.scene);
    const scale = BRIDGE.length / (box.max.x - box.min.x || 1);
    const ends = Math.max(
      groundHeight(BRIDGE.x + Math.cos(BRIDGE.angle) * BRIDGE.length * 0.5, BRIDGE.z + Math.sin(BRIDGE.angle) * BRIDGE.length * 0.5),
      groundHeight(BRIDGE.x - Math.cos(BRIDGE.angle) * BRIDGE.length * 0.5, BRIDGE.z - Math.sin(BRIDGE.angle) * BRIDGE.length * 0.5),
    );
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(BRIDGE.x, ends - box.min.y * BRIDGE_THICKNESS - 0.62, BRIDGE.z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -BRIDGE.angle),
      new THREE.Vector3(scale, BRIDGE_THICKNESS, BRIDGE_THICKNESS),
    );
    this.placements.set(model, [matrix]);
  }

  private around(cx: number, cz: number, spread: number): [number, number] {
    const angle = this.rng() * Math.PI * 2;
    const radius = spread * Math.sqrt(this.rng());
    return [cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius];
  }

  private put(kind: Kind, x: number, z: number, sink: number, clearance: number, lie = false): void {
    if (clearance >= 0) {
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.radius + 3 + clearance) return;
      if (pathDistance(x, z) < PATH_HALF_WIDTH + clearance) return;
      if (streamDistance(x, z) < STREAM_HALF_WIDTH * 1.8 + clearance) return;
      if (Math.hypot(x - TREE.x, z - TREE.z) < 6 + clearance) return;
    }
    this.add(kind, x, z, sink, lie);
  }

  private add(kind: Kind, x: number, z: number, sink: number, lie = false): void {
    const options = this.models[kind];
    if (options.length === 0) return;
    const gltf = pick(this.rng, options);
    const [low, high] = FOREST_SCALES[kind];
    const scale = range(this.rng, low, high);
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, groundHeight(x, z) - sink * scale, z),
      groundTurn(x, z, this.rng() * Math.PI * 2, lie ? 1 : FOREST_UPRIGHT.includes(kind) ? 0 : 0.6),
      new THREE.Vector3(scale, scale, scale),
    );
    const list = this.placements.get(gltf) ?? [];
    list.push(matrix);
    this.placements.set(gltf, list);
  }
}
