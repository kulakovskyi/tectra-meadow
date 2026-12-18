import { ForestKind } from '../types/nature.interface';
export const GROVE_COUNT = 18;
export const GROVE_TREES: [number, number] = [4, 12];
export const GROVE_SPREAD: [number, number] = [6, 22];
export const GROVE_DISTANCE: [number, number] = [85, 320];
export const LONE_TREES = 34;
export const FOREST_SCALES = {
  common: [0.9, 1.35],
  twisted: [0.5, 0.7],
  pines: [0.9, 1.4],
  bushes: [0.8, 1.3],
  ferns: [0.7, 1.1],
  ground: [0.35, 0.6],
  mushrooms: [0.5, 0.9],
  rocks: [0.6, 1.6],
  pebbles: [0.25, 0.6],
  pathStones: [0.7, 1.0],
  bridge: [1, 1],
} as const;
export const FOREST_SWAY = { trees: 0.012, bushes: 0.03, ferns: 0.05, ground: 0.05 };
export const PATH_STONE_STEP = 0.8;
export const BLOSSOM_TINT = '#ffc9d6';
export const BLOSSOM_COUNT = 9000;
export const BLOSSOM_CELLS = [2, 0, 2];
export const BLOSSOM_REACH = 0.7;
export const BLOSSOM_SIZE: [number, number] = [0.28, 0.46];
export const MAIN_TREE_WIDEN = 1.45;
export const MAIN_TREE_HEIGHT = 10.5;
export const BARK_TINT = '#b98c6c';
export const BRIDGE_THICKNESS = 1.35;

export const FOREST_UPRIGHT: ForestKind[] = ['common', 'twisted', 'pines'];
