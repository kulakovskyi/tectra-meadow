import { Circle, Placement } from '../types/layout.interface';

export const WORLD_SIZE = 1000;
export const HEIGHTMAP_SEGMENTS = 512;

export const HILL = { x: -6, z: -36, radius: 48, height: 8.5 };
export const TREE: Circle = { x: -6, z: -36, radius: 1.6 };
export const LAKE = { x: 40, z: 4, radius: 26, level: -0.4, bottom: -3.4 };
export const DRY_FLOOR = LAKE.level + 1.2;
export const DRY_SOFTNESS = 1.4;

export const BOULDERS: Placement[] = [
  { x: 22, z: -12, scale: 2.1, rotation: 0.4 },
  { x: 30, z: 26, scale: 1.4, rotation: 2.1 },
  { x: -30, z: -18, scale: 1.7, rotation: 4.2 },
  { x: 8, z: -52, scale: 1.2, rotation: 1.3 },
];

export const PATH: [number, number][] = [
  [12, 40],
  [4, 17],
  [-1, 5],
  [-5, -8],
  [-7, -20],
  [-6, -30],
];
export const PATH_HALF_WIDTH = 0.95;
export const STREAM: [number, number][] = [
  [20, 12],
  [12, 22],
  [6, 30],
  [-4, 37],
  [-20, 42],
  [-46, 48],
  [-90, 62],
  [-140, 72],
];
export const STREAM_HALF_WIDTH = 1.9;
export const BRIDGE = { x: 7.72, z: 27.7, angle: Math.atan2(-23, -8), length: 11.5, arch: 0.85 };

export const LOGS: Placement[] = [{ x: -16, z: 6, scale: 1.6, rotation: 0.9 }];

export const HOMESTEAD = { x: 29, z: -22.5, facing: -2.3, size: 7, pad: 9 };
export const CAMPFIRE = { x: 23.5, z: -17.5, radius: 1.4 };
export const PICNIC = { x: -1.5, z: -29.5, turn: 0.6 };

export const OBSTACLE_SLOTS = 16;

export const OBSTACLES: Circle[] = [
  TREE,
  ...BOULDERS.map((b) => ({ x: b.x, z: b.z, radius: b.scale * 1.15 })),
  ...LOGS.map((l) => ({ x: l.x, z: l.z, radius: l.scale * 1.4 })),
  { x: HOMESTEAD.x, z: HOMESTEAD.z, radius: 4.6 },
  CAMPFIRE,
  { x: PICNIC.x + 0.2, z: PICNIC.z + 0.1, radius: 1.9 },
];

export const FOX_ROAM = { x: 0, z: -6, radius: 40 };
