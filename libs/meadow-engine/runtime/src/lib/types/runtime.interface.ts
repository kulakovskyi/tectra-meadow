import { QualityLevel } from '@meadow-engine/core';

export interface QualityPreset {
  level: QualityLevel;
  pixelRatio: number;
  nearGrass: number;
  midGrass: number;
  flowers: number;
  clumps: number;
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

/** A ready-made plant model scattered around the camera: grass tufts by count, flowers by share of the preset's flowers. */
export interface KitPlant {
  url: string;
  scale: [number, number];
  count?: number;
  share?: number;
}
