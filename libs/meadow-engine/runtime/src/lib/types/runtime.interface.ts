import { QualityLevel } from '@meadow-engine/core';

export interface QualityPreset {
  level: QualityLevel;
  pixelRatio: number;
  nearGrass: number;
  midGrass: number;
  flowers: number;
  leaves: number;
  shadowMap: number;
  samples: number;
}

export interface OrbitState {
  azimuth: number;
  elevation: number;
  distance: number;
}

export interface FoxClips {
  idle: string;
  walk: string;
  run: string;
}
