import { QualityLevel } from '@meadow-engine/core';
import { QualityPreset } from '../types/runtime.interface';

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  high: {
    level: 'high',
    pixelRatio: 1.75,
    nearGrass: 340000,
    midGrass: 110000,
    flowers: 13000,
    leaves: 24000,
    shadowMap: 2048,
    samples: 4,
  },
  medium: {
    level: 'medium',
    pixelRatio: 1.25,
    nearGrass: 190000,
    midGrass: 80000,
    flowers: 7500,
    leaves: 16000,
    shadowMap: 1024,
    samples: 4,
  },
  low: { level: 'low', pixelRatio: 1, nearGrass: 90000, midGrass: 22000, flowers: 3800, leaves: 9000, shadowMap: 0, samples: 0 },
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
