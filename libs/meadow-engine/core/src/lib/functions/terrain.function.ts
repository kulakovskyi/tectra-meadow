import { DRY_FLOOR, DRY_SOFTNESS, HILL, LAKE, PATH } from '../data/layout.data';
import { lerp, smoothstep } from './easing.function';
import { fbm2 } from './noise.function';

export function terrainHeight(x: number, z: number): number {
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
  return h;
}

export function isUnderWater(x: number, z: number): boolean {
  return terrainHeight(x, z) < LAKE.level + 0.15;
}

export function pathDistance(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < PATH.length - 1; i++) {
    const [ax, az] = PATH[i];
    const [bx, bz] = PATH[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
