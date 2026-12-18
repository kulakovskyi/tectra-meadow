import { QualityLevel } from '@meadow-engine/core';
import { EmitterOptions, ForestModels, PropModels } from '@meadow-engine/nature';
import { AnimalSpec, CinemaShot, KitPlant, QualityPreset } from '../types/runtime.interface';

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
  bridge: kit('bridge'),
};
const GRAZE = ['Eating', 'Eating', 'Idle', 'Idle_Headlow', 'Idle_2'];
export const ANIMALS: AnimalSpec[] = [
  {
    url: 'models/animals/fox.glb',
    height: 0.62,
    roam: { x: 0, z: -6, radius: 40 },
    walkSpeed: 1.25,
    runSpeed: 5.2,
    follows: true,
    shy: 0,
    rests: ['Idle', 'Idle_2', 'Idle_2_HeadLow', 'Eating'],
  },
  {
    url: 'models/animals/deer.glb',
    height: 1.35,
    roam: { x: -44, z: -14, radius: 22 },
    walkSpeed: 1.1,
    runSpeed: 7,
    follows: false,
    shy: 9,
    rests: GRAZE,
  },
  {
    url: 'models/animals/deer.glb',
    height: 1.3,
    roam: { x: -44, z: -14, radius: 22 },
    walkSpeed: 1.1,
    runSpeed: 7,
    follows: false,
    shy: 9,
    rests: GRAZE,
  },
  {
    url: 'models/animals/stag.glb',
    height: 2.1,
    roam: { x: -40, z: -20, radius: 24 },
    walkSpeed: 1.2,
    runSpeed: 7.5,
    follows: false,
    shy: 11,
    rests: GRAZE,
  },
  {
    url: 'models/animals/horse.glb',
    height: 1.75,
    roam: { x: 34, z: -52, radius: 26 },
    walkSpeed: 1.3,
    runSpeed: 8,
    follows: false,
    shy: 6,
    rests: GRAZE,
  },
  {
    url: 'models/animals/horse-white.glb',
    height: 1.7,
    roam: { x: 34, z: -52, radius: 26 },
    walkSpeed: 1.3,
    runSpeed: 8,
    follows: false,
    shy: 6,
    rests: GRAZE,
  },
  {
    url: 'models/animals/donkey.glb',
    height: 1.3,
    roam: { x: -30, z: 34, radius: 18 },
    walkSpeed: 1,
    runSpeed: 5,
    follows: false,
    shy: 4,
    rests: GRAZE,
  },
  {
    url: 'models/animals/alpaca.glb',
    height: 1.8,
    roam: { x: -30, z: 34, radius: 18 },
    walkSpeed: 1,
    runSpeed: 5,
    follows: false,
    shy: 5,
    rests: GRAZE,
  },
];
export const MAIN_TREE_URL = 'models/kit/deadtree-4.glb';
export const PETAL_URL = 'models/kit/petal-1.glb';
export const PETAL_SCALE = 0.32;
export const PETAL_TINT = '#ffd2d0';
export const BUTTERFLY_URL = 'models/creatures/butterfly.glb';
export const GULL_URL = 'models/creatures/gull.glb';
export const RAINBOW_SECONDS = 40;
export const DANDELION_URL = 'models/creatures/dandelion.glb';
export const PLANTED_FLOWER_URL = 'models/kit/flower-3.glb';
export const LONG_PRESS_MS = 550;
const prop = (name: string) => `models/props/${name}.glb`;
export const PROP_MODELS: Record<keyof PropModels, string> = {
  cabin: prop('cabin'),
  campfire: prop('campfire'),
  firerocks: prop('firerocks'),
  lamp: prop('lamp'),
  basket: prop('basket'),
  table: prop('table'),
  balloon: prop('balloon'),
  paperlantern: prop('paperlantern'),
  owl: prop('owl'),
  fish: prop('fish'),
};
export const SMOKE: EmitterOptions = {
  pool: 110,
  size: 2.2,
  color: '#cfcac4',
  opacity: 0.16,
  additive: false,
  rise: 0.9,
  spread: 0.35,
  drift: 0.9,
  life: 9,
};
export const SPARKS: EmitterOptions = {
  pool: 120,
  size: 0.07,
  color: '#ffb35a',
  opacity: 0.8,
  additive: true,
  rise: 2.4,
  spread: 0.5,
  drift: 0.6,
  life: 1.6,
};

export const CINEMA_SHOTS: CinemaShot[] = [
  { x: -6, z: -36, lift: 5, from: 0.3, to: 1.1, elevation: 0.16, distance: 26, seconds: 18 },
  { x: 30, z: -24, lift: 2.5, from: 2.2, to: 2.9, elevation: 0.1, distance: 18, seconds: 16 },
  { x: 40, z: 4, lift: 1, from: -1.2, to: -0.4, elevation: 0.2, distance: 34, seconds: 16 },
  { x: 7.7, z: 27.7, lift: 1.5, from: 0.9, to: 1.6, elevation: 0.12, distance: 16, seconds: 14 },
  { x: 0, z: -4, lift: 3, from: -0.6, to: 0.5, elevation: 0.34, distance: 70, seconds: 20 },
];
export const CINEMA_FOLLOW = 0.7;
export const FLIGHT_MIN_SECONDS = 1.8;
export const FLIGHT_MAX_SECONDS = 4.2;
export const FLIGHT_SAMPLES = 24;
export const FLIGHT_CLEARANCE = 1.6;
export const CAMERA_FLOOR = 1.3;
export const CAMERA_FLOOR_SOFTNESS = 0.8;
