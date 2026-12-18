import {
  BRIDGE,
  DRY_FLOOR,
  DRY_SOFTNESS,
  HEIGHTMAP_SEGMENTS,
  HILL,
  HOMESTEAD,
  LAKE,
  PATH,
  STREAM,
  STREAM_HALF_WIDTH,
  WORLD_SIZE,
} from '../data/layout.data';
import { lerp, smoothstep } from './easing.function';
import { fbm2 } from './noise.function';

let homeLevel: number | null = null;

export function terrainHeight(x: number, z: number): number {
  const h = naturalHeight(x, z);
  const toHome = Math.hypot(x - HOMESTEAD.x, z - HOMESTEAD.z);
  if (toHome > HOMESTEAD.pad * 1.8) return h;
  homeLevel ??= naturalHeight(HOMESTEAD.x, HOMESTEAD.z);
  return lerp(h, homeLevel, smoothstep(HOMESTEAD.pad * 1.8, HOMESTEAD.pad, toHome));
}

function naturalHeight(x: number, z: number): number {
  let h = fbm2(x * 0.011, z * 0.011, 4) * 4.2 + fbm2(x * 0.05 + 17, z * 0.05 - 9, 2) * 0.5;
  const toHill = Math.hypot(x - HILL.x, z - HILL.z);
  const spread = HILL.radius * 0.46;
  h += HILL.height * Math.exp(-(toHill * toHill) / (2 * spread * spread));
  const ring = Math.hypot(x, z);
  h += smoothstep(180, 470, ring) * 34 * (0.6 + 0.4 * fbm2(x * 0.004, z * 0.004, 2));
  h = DRY_FLOOR + DRY_SOFTNESS * Math.log1p(Math.exp((h - DRY_FLOOR) / DRY_SOFTNESS));
  const toLake = Math.hypot(x - LAKE.x, z - LAKE.z);
  const bowl = LAKE.bottom + Math.pow(toLake / LAKE.radius, 2) * 3.4;
  h = lerp(h, Math.min(h, bowl), smoothstep(LAKE.radius * 1.7, LAKE.radius * 0.55, toLake));
  const toStream = streamDistance(x, z);
  const bed = LAKE.level - 0.85 + Math.pow(toStream / STREAM_HALF_WIDTH, 2) * 0.55;
  h = lerp(h, Math.min(h, bed), 1 - smoothstep(STREAM_HALF_WIDTH * 0.9, STREAM_HALF_WIDTH * 2.1, toStream));
  return h;
}

/** The height of the ground as it is drawn: the terrain sampled on the heightmap grid and blended between the four nearest points, like the ground mesh and the grass shaders. Place things with this so they sit on the visible ground. */
export function groundHeight(x: number, z: number): number {
  const cell = WORLD_SIZE / HEIGHTMAP_SEGMENTS;
  const gx = (x + WORLD_SIZE / 2) / cell;
  const gz = (z + WORLD_SIZE / 2) / cell;
  const ix = Math.floor(gx);
  const iz = Math.floor(gz);
  const fx = gx - ix;
  const fz = gz - iz;
  const x0 = ix * cell - WORLD_SIZE / 2;
  const z0 = iz * cell - WORLD_SIZE / 2;
  const a = terrainHeight(x0, z0);
  const b = terrainHeight(x0 + cell, z0);
  const c = terrainHeight(x0, z0 + cell);
  const d = terrainHeight(x0 + cell, z0 + cell);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fz);
}

/** The up direction of the drawn ground at a point, as [x, y, z]. */
export function groundNormal(x: number, z: number): [number, number, number] {
  const step = WORLD_SIZE / HEIGHTMAP_SEGMENTS;
  const dx = groundHeight(x + step, z) - groundHeight(x - step, z);
  const dz = groundHeight(x, z + step) - groundHeight(x, z - step);
  const length = Math.hypot(dx, 2 * step, dz);
  return [-dx / length, (2 * step) / length, -dz / length];
}

export function isUnderWater(x: number, z: number): boolean {
  return terrainHeight(x, z) < LAKE.level + 0.15;
}

export function polylineDistance(points: [number, number][], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

export function pathDistance(x: number, z: number): number {
  return polylineDistance(PATH, x, z);
}

export function streamDistance(x: number, z: number): number {
  return polylineDistance(STREAM, x, z);
}

export function bridgeDeck(x: number, z: number): number | null {
  const along = (x - BRIDGE.x) * Math.cos(BRIDGE.angle) + (z - BRIDGE.z) * Math.sin(BRIDGE.angle);
  const across = -(x - BRIDGE.x) * Math.sin(BRIDGE.angle) + (z - BRIDGE.z) * Math.cos(BRIDGE.angle);
  if (Math.abs(along) > BRIDGE.length / 2 || Math.abs(across) > 1.4) return null;
  const ends = Math.max(bridgeEndHeight(1), bridgeEndHeight(-1));
  return ends + BRIDGE.arch * (1 - Math.pow((2 * along) / BRIDGE.length, 2));
}

function bridgeEndHeight(side: number): number {
  return terrainHeight(
    BRIDGE.x + Math.cos(BRIDGE.angle) * (BRIDGE.length / 2) * side,
    BRIDGE.z + Math.sin(BRIDGE.angle) * (BRIDGE.length / 2) * side,
  );
}
