import { QualityLevel } from '@meadow-engine/core';
import { ForestModels } from '@meadow-engine/nature';
import { KitPlant, QualityPreset } from '../types/runtime.interface';

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  high: {
    level: 'high',
    pixelRatio: 1.5,
    nearGrass: 220000,
    midGrass: 110000,
    flowers: 4200,
    clumps: 1,
    leaves: 24000,
    shadowMap: 2048,
    samples: 4,
  },
  medium: {
    level: 'medium',
    pixelRatio: 1.25,
    nearGrass: 130000,
    midGrass: 80000,
    flowers: 2400,
    clumps: 0.55,
    leaves: 16000,
    shadowMap: 1024,
    samples: 4,
  },
  low: {
    level: 'low',
    pixelRatio: 1,
    nearGrass: 70000,
    midGrass: 22000,
    flowers: 1100,
    clumps: 0.3,
    leaves: 9000,
    shadowMap: 0,
    samples: 0,
  },
};

export const NEAR_TILE = 86;
export const MID_TUFT = 5;
export const MID_TILE = 230;
export const START_HOUR = 17.6;
export const DAY_SECONDS = 240;
export const EXPLORE_TARGET = { x: -2, y: 2.4, z: -14 };
export const EXPLORE_ORBIT = { azimuth: 0.18, elevation: 0.12, distance: 34 };
export const INTRO_ORBIT = { azimuth: -0.75, elevation: 0.42, distance: 92 };
export const INTRO_SECONDS = 6.5;
export const EYE_HEIGHT = 1.55;
export const WALK_SPEED = 4.2;
export const WALK_LIMIT = 230;
export const CLUMP_TILE = 60;
export const FLOWER_TILE = 72;
export const KIT_GRASS: KitPlant[] = [
  { url: 'models/kit/grass-common-short.glb', count: 5200, scale: [0.36, 0.5] },
  { url: 'models/kit/grass-common-tall.glb', count: 2200, scale: [0.28, 0.4] },
  { url: 'models/kit/grass-wispy-short.glb', count: 3600, scale: [0.42, 0.6] },
  { url: 'models/kit/grass-wispy-tall.glb', count: 1800, scale: [0.3, 0.42] },
];
export const KIT_FLOWERS: KitPlant[] = [
  { url: 'models/kit/flower-3.glb', share: 0.65, scale: [0.3, 0.46] },
  { url: 'models/kit/flower-4.glb', share: 0.35, scale: [0.26, 0.38] },
];
const kit = (...names: string[]) => names.map((name) => `models/kit/${name}.glb`);
export const FOREST_MODELS: Record<keyof ForestModels, string[]> = {
  common: kit('commontree-1', 'commontree-2', 'commontree-3', 'commontree-4', 'commontree-5'),
  twisted: kit('twistedtree-1', 'twistedtree-3'),
  pines: kit('pine-1', 'pine-2', 'pine-3'),
  bushes: kit('bush-common', 'bush-common-flowers'),
  ferns: kit('fern-1'),
  ground: kit('clover-1', 'plant-1-big'),
  mushrooms: kit('mushroom-common'),
  rocks: kit('rock-medium-1', 'rock-medium-2', 'rock-medium-3'),
  pebbles: kit('pebble-round-1', 'pebble-round-2', 'pebble-round-3'),
  pathStones: kit('rockpath-round-small-1', 'rockpath-round-small-2', 'rockpath-round-small-3'),
};
