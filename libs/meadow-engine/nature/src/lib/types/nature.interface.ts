import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';

export interface WindUniforms {
  uTime: THREE.IUniform<number>;
  uWindDir: THREE.IUniform<THREE.Vector2>;
  uWindStrength: THREE.IUniform<number>;
  uPushers: THREE.IUniform<THREE.Vector4[]>;
  uGusts: THREE.IUniform<THREE.Vector4[]>;
  uObstacles: THREE.IUniform<THREE.Vector4[]>;
  uRain: THREE.IUniform<number>;
  uMist: THREE.IUniform<number>;
}

export interface LightUniforms {
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uAmbient: THREE.IUniform<THREE.Color>;
  uZenith: THREE.IUniform<THREE.Color>;
  uHorizon: THREE.IUniform<THREE.Color>;
  uNight: THREE.IUniform<number>;
  uGrassRoot: THREE.IUniform<THREE.Color>;
  uGrassTip: THREE.IUniform<THREE.Color>;
  uTreeShadow: THREE.IUniform<THREE.Vector4>;
  uSeasonTint: THREE.IUniform<THREE.Color>;
  uSnow: THREE.IUniform<number>;
}

export interface SharedUniforms extends WindUniforms, LightUniforms {}

export interface GrassLayerOptions {
  count: number;
  tile: number;
  fadeStart: number;
  fadeInner: number;
  height: [number, number];
  width: [number, number];
  softRoot?: number;
  flatten?: number;
  taper?: number;
  tuft?: number;
  segments?: number;
}

export interface NatureContext {
  uniforms: SharedUniforms;
  heightMap: THREE.DataTexture;
  camera: THREE.Camera;
}

export interface FaunaFrame {
  time: number;
  dt: number;
  windDir: THREE.Vector2;
  windStrength: number;
  night: number;
  pointer: THREE.Vector3 | null;
  focus: THREE.Vector3;
  gusts: { x: number; z: number; age: number; strength: number }[];
}

export interface Petal {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  rotation: THREE.Euler;
  landed: number;
  life: number;
}

export interface Flyer {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  home: THREE.Vector3;
  phase: number;
  speed: number;
}

/** A ready-made plant model flattened into one geometry: `aPart` is 0 for leaves and 1 for petals. */
export interface BakedClump {
  geometry: THREE.BufferGeometry;
  height: number;
  leaves: THREE.Texture | null;
  petals: THREE.Texture | null;
  petalRect: THREE.Vector4;
}

/** How a field of instanced plant models is scattered around the camera. */
export interface ClumpOptions {
  count: number;
  tile: number;
  fadeStart: number;
  scale: [number, number];
  flowers?: boolean;
}

/** Loaded ready-made models the forest is planted from, grouped by kind. */
export interface ForestModels {
  common: GLTF[];
  twisted: GLTF[];
  pines: GLTF[];
  bushes: GLTF[];
  ferns: GLTF[];
  ground: GLTF[];
  mushrooms: GLTF[];
  rocks: GLTF[];
  pebbles: GLTF[];
  pathStones: GLTF[];
  bridge: GLTF[];
}

/** One kind of ready-made forest model. */
export type ForestKind = keyof ForestModels;

/** Live colour controls of one foliage material: a tint and how much of it replaces the painted colours. */
export interface FoliageTint {
  material: THREE.MeshStandardMaterial;
  tint: THREE.IUniform<THREE.Color>;
  mix: THREE.IUniform<number>;
}

/** Geometry and material of a flying creature, made from a ready-made model. */
export interface FlyerShape {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

/** Look and motion of a particle emitter. */
export interface EmitterOptions {
  pool: number;
  size: number;
  color: string;
  opacity: number;
  additive: boolean;
  rise: number;
  spread: number;
  drift: number;
  life: number;
}

/** Ready-made props for the cottage, the campfire, the picnic and the sky. */
export interface PropModels {
  cabin: GLTF;
  campfire: GLTF;
  firerocks: GLTF;
  lamp: GLTF;
  basket: GLTF;
  table: GLTF;
  balloon: GLTF;
  paperlantern: GLTF;
  owl: GLTF;
  fish: GLTF;
}
