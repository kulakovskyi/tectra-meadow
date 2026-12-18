import * as THREE from 'three';

/** The camera position of an orbit (azimuth, elevation, distance) around a target. */
export function orbitPosition(target: THREE.Vector3, orbit: { azimuth: number; elevation: number; distance: number }): THREE.Vector3 {
  return new THREE.Vector3(
    Math.sin(orbit.azimuth) * Math.cos(orbit.elevation),
    Math.sin(orbit.elevation),
    Math.cos(orbit.azimuth) * Math.cos(orbit.elevation),
  )
    .multiplyScalar(orbit.distance)
    .add(target);
}
