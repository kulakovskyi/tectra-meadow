import * as THREE from 'three';
import { terrainHeight } from '@meadow-engine/core';

export function raycastTerrain(ray: THREE.Ray, maxDistance = 400): THREE.Vector3 | null {
  const point = new THREE.Vector3();
  let previous = 0;
  let step = 0.5;
  for (let distance = 0.5; distance < maxDistance; distance += step) {
    ray.at(distance, point);
    if (point.y < terrainHeight(point.x, point.z)) {
      let low = previous;
      let high = distance;
      for (let i = 0; i < 12; i++) {
        const mid = (low + high) / 2;
        ray.at(mid, point);
        if (point.y < terrainHeight(point.x, point.z)) high = mid;
        else low = mid;
      }
      ray.at(high, point);
      point.y = terrainHeight(point.x, point.z);
      return point;
    }
    previous = distance;
    step = Math.min(4, step * 1.08);
  }
  return null;
}
