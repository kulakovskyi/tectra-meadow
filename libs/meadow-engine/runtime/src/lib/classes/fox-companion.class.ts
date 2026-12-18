import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { createRng, damp, dampAngle, FOX_ROAM, isUnderWater, OBSTACLES, range, Rng, terrainHeight } from '@meadow-engine/core';

/** The fox: wanders between spots, stops to look around, bolts from gusts and follows you on walks. */
export class FoxCompanion {
  readonly root = new THREE.Group();
  readonly position = new THREE.Vector3(3, 0, -4);
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private current = '';
  private readonly target = new THREE.Vector3();
  private heading = 0;
  private speed = 0;
  private pause = 2;
  private panic = 0;
  private readonly rng: Rng = createRng(8);

  constructor(gltf: GLTF) {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const height = box.max.y - box.min.y || 1;
    model.scale.setScalar(0.62 / height);
    model.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        object.castShadow = true;
        object.frustumCulled = false;
      }
    });
    this.root.add(model);
    this.mixer = new THREE.AnimationMixer(model);
    for (const clip of gltf.animations) this.actions.set(clip.name.toLowerCase(), this.mixer.clipAction(clip));
    this.position.y = terrainHeight(this.position.x, this.position.z);
    this.target.copy(this.position);
    this.play('survey');
  }

  startle(from: THREE.Vector3): void {
    if (from.distanceTo(this.position) > 12) return;
    const away = this.position.clone().sub(from).setY(0).normalize();
    this.target.copy(this.position).addScaledVector(away, range(this.rng, 12, 18));
    this.clampTarget();
    this.panic = 3;
    this.pause = 0;
  }

  update(dt: number, follow: THREE.Vector3 | null): void {
    this.panic = Math.max(0, this.panic - dt);
    if (follow) {
      const offset = this.position.clone().sub(follow).setY(0);
      const distance = offset.length();
      if (distance > 2.6) this.target.copy(follow).addScaledVector(offset.normalize(), 2.2);
      this.pause = 0;
    } else if (this.pause > 0) {
      this.pause -= dt;
      if (this.pause <= 0) this.pickTarget();
    }
    const toTarget = this.target.clone().sub(this.position).setY(0);
    const distance = toTarget.length();
    let desired = 0;
    if (distance > 0.4) {
      desired = this.panic > 0 || (follow && distance > 7) ? 5.2 : 1.25;
    } else if (!follow && this.pause <= 0) {
      this.pause = range(this.rng, 2.5, 6);
    }
    this.speed = damp(this.speed, desired, 4, dt);
    if (this.speed > 0.05 && distance > 0.01) {
      this.heading = dampAngle(this.heading, Math.atan2(toTarget.x, toTarget.z), 6, dt);
      this.position.x += Math.sin(this.heading) * this.speed * dt;
      this.position.z += Math.cos(this.heading) * this.speed * dt;
    }
    this.position.y = terrainHeight(this.position.x, this.position.z);
    this.root.position.copy(this.position);
    this.root.rotation.y = this.heading;
    this.play(this.speed > 3 ? 'run' : this.speed > 0.25 ? 'walk' : 'survey');
    const walk = this.actions.get('walk');
    if (walk) walk.timeScale = Math.max(0.6, this.speed / 1.1);
    this.mixer.update(dt);
  }

  private pickTarget(): void {
    for (let attempt = 0; attempt < 12; attempt++) {
      const angle = this.rng() * Math.PI * 2;
      const radius = Math.sqrt(this.rng()) * FOX_ROAM.radius;
      this.target.set(FOX_ROAM.x + Math.cos(angle) * radius, 0, FOX_ROAM.z + Math.sin(angle) * radius);
      if (this.isFree(this.target)) return;
    }
    this.target.copy(this.position);
  }

  private clampTarget(): void {
    for (let i = 0; i < 10 && !this.isFree(this.target); i++) this.target.lerp(this.position, 0.3);
  }

  private isFree(point: THREE.Vector3): boolean {
    if (isUnderWater(point.x, point.z)) return false;
    return OBSTACLES.every((o) => Math.hypot(point.x - o.x, point.z - o.z) > o.radius + 0.6);
  }

  private play(name: string): void {
    if (name === this.current) return;
    const next = this.actions.get(name);
    if (!next) return;
    const previous = this.actions.get(this.current);
    next.reset().fadeIn(0.35).play();
    previous?.fadeOut(0.35);
    this.current = name;
  }
}
