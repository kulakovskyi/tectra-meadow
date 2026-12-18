import * as THREE from 'three';
import { terrainHeight } from '@meadow-engine/core';
import { createGlowTexture } from '../functions/canvas-texture.function';
import { FOOTPRINT_LIFE, FOOTPRINT_LIMIT, FOOTPRINT_SIZE, FOOTPRINT_STRIDE } from '../data/props.data';

/** Prints pressed into the snow behind you while you walk in winter; they shrink away slowly. */
export class Footprints {
  readonly mesh: THREE.InstancedMesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly prints: { position: THREE.Vector3; turn: THREE.Quaternion; born: number }[] = [];
  private readonly last = new THREE.Vector3(Infinity, 0, 0);
  private next = 0;
  private left = false;
  private readonly matrix = new THREE.Matrix4();
  private readonly scale = new THREE.Vector3();

  constructor() {
    const geometry = new THREE.PlaneGeometry(FOOTPRINT_SIZE * 0.55, FOOTPRINT_SIZE).rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      map: createGlowTexture(),
      color: '#56698a',
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    this.mesh = new THREE.InstancedMesh(geometry, material, FOOTPRINT_LIMIT);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.renderOrder = 1;
  }

  step(position: THREE.Vector3, heading: number, time: number, snow: number): void {
    if (snow < 0.4) {
      this.last.set(Infinity, 0, 0);
      return;
    }
    if (Number.isFinite(this.last.x) && this.last.distanceTo(position) < FOOTPRINT_STRIDE) return;
    this.last.copy(position);
    this.left = !this.left;
    const offset = this.left ? 0.16 : -0.16;
    const x = position.x + Math.cos(heading) * offset;
    const z = position.z - Math.sin(heading) * offset;
    this.prints[this.next] = {
      position: new THREE.Vector3(x, terrainHeight(x, z) + 0.16, z),
      turn: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading),
      born: time,
    };
    this.next = (this.next + 1) % FOOTPRINT_LIMIT;
    this.mesh.count = this.prints.length;
  }

  update(time: number, snow: number): void {
    const shown = THREE.MathUtils.clamp((snow - 0.3) * 2, 0, 1);
    this.prints.forEach((print, i) => {
      const fade = Math.max(0, 1 - (time - print.born) / FOOTPRINT_LIFE) * shown;
      this.matrix.compose(print.position, print.turn, this.scale.setScalar(Math.max(fade, 0.0001)));
      this.mesh.setMatrixAt(i, this.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
