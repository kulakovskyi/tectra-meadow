import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { createRng, damp, dampAngle, isUnderWater, OBSTACLES, range, Rng, terrainHeight } from '@meadow-engine/core';
import { AnimalSpec } from '../types/runtime.interface';

/** A ready-made animated animal: grazes and rests in its patch, wanders, bolts from gusts and people, reacts when touched, and can follow you on walks. */
export class Animal {
  readonly root = new THREE.Group();
  readonly position = new THREE.Vector3();
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private current = '';
  private rest = '';
  private readonly target = new THREE.Vector3();
  private heading: number;
  private speed = 0;
  private pause: number;
  private panic = 0;
  private reacting = 0;
  private readonly rng: Rng;

  constructor(
    gltf: GLTF,
    readonly spec: AnimalSpec,
    seed: number,
  ) {
    this.rng = createRng(seed);
    const model = cloneSkinned(gltf.scene);
    const box = new THREE.Box3().setFromObject(model);
    model.scale.setScalar(spec.height / (box.max.y - box.min.y || 1));
    model.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        const material = mesh.material as THREE.MeshStandardMaterial;
        if (material.isMeshStandardMaterial) material.envMapIntensity = 0.7;
      }
    });
    this.root.add(model);
    this.mixer = new THREE.AnimationMixer(model);
    for (const clip of gltf.animations) this.actions.set(clip.name, this.mixer.clipAction(clip));
    const reaction = this.actions.get('Idle_HitReact1');
    if (reaction) {
      reaction.setLoop(THREE.LoopOnce, 1);
      reaction.clampWhenFinished = true;
    }
    this.pickTarget();
    this.position.copy(this.target);
    this.heading = this.rng() * Math.PI * 2;
    this.pause = range(this.rng, 0, 6);
    this.rest = this.restClip();
    this.mixer.update(this.rng() * 5);
  }

  get radius(): number {
    return this.spec.height * 0.7;
  }

  startle(from: THREE.Vector3, reach = 12): void {
    if (from.distanceTo(this.position) > reach) return;
    const away = this.position.clone().sub(from).setY(0).normalize();
    this.target.copy(this.position).addScaledVector(away, range(this.rng, 12, 20));
    this.clampTarget();
    this.panic = 3;
    this.pause = 0;
    this.reacting = 0;
  }

  touch(): void {
    if (!this.actions.has('Idle_HitReact1')) return;
    this.reacting = 1.4;
    this.speed = 0;
    this.target.copy(this.position);
    this.current = '';
    this.play('Idle_HitReact1');
  }

  update(dt: number, walker: THREE.Vector3 | null): void {
    this.panic = Math.max(0, this.panic - dt);
    if (this.reacting > 0) {
      this.reacting -= dt;
      this.mixer.update(dt);
      return;
    }
    const follow = this.spec.follows ? walker : null;
    if (walker && !this.spec.follows && this.panic <= 0 && walker.distanceTo(this.position) < this.spec.shy)
      this.startle(walker, this.spec.shy);
    if (follow) {
      const offset = this.position.clone().sub(follow).setY(0);
      if (offset.length() > 2.6) this.target.copy(follow).addScaledVector(offset.normalize(), 2.2);
      this.pause = 0;
    } else if (this.pause > 0) {
      this.pause -= dt;
      if (this.pause <= 0) this.pickTarget();
    }
    const toTarget = this.target.clone().sub(this.position).setY(0);
    const distance = toTarget.length();
    let desired = 0;
    if (distance > 0.4) desired = this.panic > 0 || (follow && distance > 7) ? this.spec.runSpeed : this.spec.walkSpeed;
    else if (!follow && this.pause <= 0) {
      this.pause = range(this.rng, 4, 12);
      this.rest = this.restClip();
    }
    this.speed = damp(this.speed, desired, 4, dt);
    if (this.speed > 0.05 && distance > 0.01) {
      this.heading = dampAngle(this.heading, Math.atan2(toTarget.x, toTarget.z), 5, dt);
      this.position.x += Math.sin(this.heading) * this.speed * dt;
      this.position.z += Math.cos(this.heading) * this.speed * dt;
    }
    this.position.y = terrainHeight(this.position.x, this.position.z);
    this.root.position.copy(this.position);
    this.root.rotation.y = this.heading;
    this.play(this.speed > this.spec.walkSpeed * 1.6 ? 'Gallop' : this.speed > 0.2 ? 'Walk' : this.rest);
    const walk = this.actions.get('Walk');
    if (walk) walk.timeScale = Math.max(0.6, this.speed / this.spec.walkSpeed);
    this.mixer.update(dt);
  }

  private restClip(): string {
    const options = this.spec.rests.filter((name) => this.actions.has(name));
    return options.length ? options[Math.floor(this.rng() * options.length)] : 'Idle';
  }

  private pickTarget(): void {
    const { x, z, radius } = this.spec.roam;
    for (let attempt = 0; attempt < 12; attempt++) {
      const angle = this.rng() * Math.PI * 2;
      const r = Math.sqrt(this.rng()) * radius;
      this.target.set(x + Math.cos(angle) * r, 0, z + Math.sin(angle) * r);
      if (this.isFree(this.target)) return;
    }
    this.target.copy(this.position);
  }

  private clampTarget(): void {
    for (let i = 0; i < 10 && !this.isFree(this.target); i++) this.target.lerp(this.position, 0.3);
  }

  private isFree(point: THREE.Vector3): boolean {
    if (isUnderWater(point.x, point.z)) return false;
    return OBSTACLES.every((o) => Math.hypot(point.x - o.x, point.z - o.z) > o.radius + 0.8);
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
