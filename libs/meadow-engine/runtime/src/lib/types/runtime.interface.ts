import * as THREE from 'three';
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

/** How one ready-made animal behaves: size, where it roams, its pace and whether it follows you on walks. */
export interface AnimalSpec {
  url: string;
  height: number;
  roam: { x: number; z: number; radius: number };
  walkSpeed: number;
  runSpeed: number;
  follows: boolean;
  shy: number;
  rests: string[];
}

/** A ready-made plant model scattered around the camera: grass tufts by count, flowers by share of the preset's flowers. */
export interface KitPlant {
  url: string;
  scale: [number, number];
  count?: number;
  share?: number;
}

/** How the meadow looks in one season: grass tint, snow, the cherry crown, forest foliage, flowers and what falls from the tree. */
export interface SeasonLook {
  grass: [number, number, number];
  snow: number;
  crown: string;
  crownMix: number;
  crownVisible: boolean;
  foliage: string[];
  foliageMix: number;
  flowers: number;
  falling: string | null;
  bare: boolean;
}

/** One camera move of the cinematic tour: where it looks, how it swings around and for how long. */
export interface CinemaShot {
  x: number;
  z: number;
  lift: number;
  from: number;
  to: number;
  elevation: number;
  distance: number;
  seconds: number;
}

/** An eased camera move from where the view is to a new place to look at. */
export interface CameraFlight {
  fromTarget: THREE.Vector3;
  fromPosition: THREE.Vector3;
  toOrbit: { azimuth: number; elevation: number; distance: number };
  lift: number;
  time: number;
  seconds: number;
}
