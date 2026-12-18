export const BLOSSOM_COLORS = ['#ffb3c8', '#ffc6d6', '#ff9cb9', '#ffe1ea', '#f7a3c6', '#ffd0dc'];
export const FOLIAGE_COLORS = ['#7fae4a', '#94bd55', '#6a9a3f'];
export const FOLIAGE_SHARE = 0.24;
export const TRUNK_HEIGHT = 6.2;
export const TRUNK_RADIUS = 0.82;
export const CLUSTER_RADIUS: [number, number] = [1.5, 2.1];
export const SPRIGS_PER_TWIG = 5;
export const SPRIG_LENGTH: [number, number] = [1.1, 2.1];
export const LEAF_REACH = 0.9;
export const BARK_RADIAL = 16;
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
} as const;
export const FOREST_SWAY = { trees: 0.012, bushes: 0.03, ferns: 0.05, ground: 0.05 };
export const PATH_STONE_STEP = 0.8;
