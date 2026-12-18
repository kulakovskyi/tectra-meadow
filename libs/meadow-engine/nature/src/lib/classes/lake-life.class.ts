import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  BALLOON_HEIGHT,
  FISH_COUNT,
  FISH_HUES,
  FISH_LENGTH,
  FISH_RING,
  FISH_SPACING,
  GOLDEN_ANGLE,
  HUE_TURN_GLSL,
  LANTERN_HEIGHT,
  LANTERN_LIMIT,
  OWL_HEIGHT,
} from '../data/props.data';
import { createRng, groundHeight, HILL, LAKE, range, wrapAngle } from '@meadow-engine/core';
import { posedBounds, sizedModel } from '../functions/model-shape.function';
import { createGlowTexture } from '../functions/canvas-texture.function';

/** Fish (a ready-made animated model) that circle under the lake surface and gather where you drop food. */
export class FishSchool {
  readonly group = new THREE.Group();
  private readonly fish: {
    root: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    angle: number;
    radius: number;
    speed: number;
    depth: number;
    position: THREE.Vector3;
    heading: number;
    lift: number;
  }[] = [];
  private food: { point: THREE.Vector3; left: number } | null = null;

  constructor(gltf: GLTF) {
    const rng = createRng(71);
    const swim = gltf.animations.find((clip) => clip.name.endsWith('Swimming_Normal')) ?? gltf.animations[0];
    for (let i = 0; i < FISH_COUNT; i++) {
      const root = new THREE.Group();
      const model = sizedModel(gltf, FISH_LENGTH * range(rng, 0.8, 1.3), true);
      const turn = FISH_HUES[i % FISH_HUES.length];
      model.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = (mesh.material as THREE.MeshStandardMaterial).clone();
        material.onBeforeCompile = (shader) => {
          shader.uniforms['uHueTurn'] = { value: turn };
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>\n${HUE_TURN_GLSL}`)
            .replace(
              '#include <map_fragment>',
              '#include <map_fragment>\n  diffuseColor.rgb = hueTurn(diffuseColor.rgb, uHueTurn) * 1.35;',
            );
        };
        material.customProgramCacheKey = () => `fish-hue-${turn}`;
        mesh.material = material;
      });
      root.add(model);
      const mixer = new THREE.AnimationMixer(root);
      if (swim) mixer.clipAction(swim).play();
      mixer.update(rng() * 3);
      const fish = {
        root,
        mixer,
        angle: rng() * Math.PI * 2,
        radius: range(rng, 4, LAKE.radius * 0.6),
        speed: range(rng, 0.12, 0.24) * (rng() < 0.5 ? -1 : 1),
        depth: range(rng, 0.3, 0.6),
        position: new THREE.Vector3(),
        heading: 0,
        lift: 0,
      };
      this.fish.push(fish);
      this.group.add(root);
    }
  }

  feed(point: THREE.Vector3): void {
    this.food = { point: point.clone(), left: 7 };
  }

  update(dt: number, time: number): void {
    if (this.food) this.food.left -= dt;
    if (this.food && this.food.left <= 0) this.food = null;
    this.fish.forEach((fish, index) => {
      let target: THREE.Vector3;
      if (this.food && fish.position.distanceTo(this.food.point) < 45) {
        const slot = index * GOLDEN_ANGLE + time * 0.35 * (index % 2 ? 1 : -1);
        const ring = FISH_RING[index % FISH_RING.length];
        target = this.food.point.clone().add(new THREE.Vector3(Math.cos(slot) * ring, 0, Math.sin(slot) * ring));
      } else {
        fish.angle += fish.speed * dt;
        target = new THREE.Vector3(LAKE.x + Math.cos(fish.angle) * fish.radius, 0, LAKE.z + Math.sin(fish.angle) * fish.radius);
      }
      if (fish.position.lengthSq() === 0) fish.position.copy(target);
      const step = target.clone().sub(fish.position).setY(0);
      for (const other of this.fish) {
        if (other === fish) continue;
        const apart = fish.position.clone().sub(other.position).setY(0);
        const distance = apart.length();
        if (distance > 0.001 && distance < FISH_SPACING) step.addScaledVector(apart.normalize(), (FISH_SPACING - distance) * 3);
      }
      const pace = this.food ? 2.2 : 0.9;
      if (step.length() > 0.05) {
        fish.heading = THREE.MathUtils.lerp(
          fish.heading,
          fish.heading + wrapAngle(Math.atan2(step.x, step.z) - fish.heading),
          Math.min(1, dt * 5),
        );
        fish.position.addScaledVector(step.normalize(), Math.min(pace * dt, step.length()));
      }
      const floor = groundHeight(fish.position.x, fish.position.z);
      const feeding = this.food !== null && fish.position.distanceTo(this.food.point) < 3;
      fish.lift = THREE.MathUtils.damp(fish.lift, feeding ? fish.depth - 0.04 : 0, 2.5, dt);
      fish.root.position.set(fish.position.x, Math.max(LAKE.level - fish.depth + fish.lift, floor + 0.2), fish.position.z);
      fish.root.rotation.y = fish.heading;
      fish.mixer.update(dt * (this.food ? 2 : 1));
    });
  }
}

/** A hot-air balloon (ready-made model) drifting slowly far above the meadow by day. */
export class Balloon {
  readonly root = new THREE.Group();

  constructor(gltf: GLTF) {
    this.root.add(sizedModel(gltf, BALLOON_HEIGHT));
  }

  update(time: number, night: number): void {
    const angle = time * 0.008 + 1.2;
    this.root.position.set(HILL.x + Math.cos(angle) * 190, 70 + Math.sin(time * 0.05) * 6, HILL.z + Math.sin(angle) * 160);
    this.root.visible = night < 0.7;
  }
}

/** A barn owl (ready-made model) perched on the cabin roof, there only at night. */
export class Owl {
  readonly root = new THREE.Group();

  constructor(gltf: GLTF, perch: THREE.Vector3) {
    this.root.add(sizedModel(gltf, OWL_HEIGHT));
    const box = posedBounds(this.root);
    this.root.position.copy(perch).setY(perch.y - box.min.y);
    this.root.rotation.y = 0.4;
  }

  update(time: number, night: number): void {
    const shown = THREE.MathUtils.clamp((night - 0.55) * 4, 0, 1);
    this.root.scale.setScalar(Math.max(shown, 0.0001));
    this.root.visible = shown > 0.01;
    this.root.rotation.y = 0.4 + Math.sin(time * 0.35) * 0.6 * Math.max(0, Math.sin(time * 0.11));
  }
}

/** Paper lanterns (a ready-made model) released into the night sky; they glow, sway and drift up with the wind. */
export class SkyLanterns {
  readonly group = new THREE.Group();
  private readonly lanterns: { root: THREE.Object3D; light: THREE.Sprite; age: number; velocity: THREE.Vector3; sway: number }[] = [];
  private readonly glowTexture = createGlowTexture();

  constructor(private readonly gltf: GLTF) {}

  release(origin: THREE.Vector3): void {
    if (this.lanterns.length >= LANTERN_LIMIT) {
      const old = this.lanterns.shift();
      if (old) this.group.remove(old.root);
    }
    const root = new THREE.Group();
    const model = sizedModel(this.gltf, LANTERN_HEIGHT);
    model.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        const material = (mesh.material as THREE.MeshStandardMaterial).clone();
        material.emissive.set('#ff7a3a');
        material.emissiveIntensity = 1.4;
        mesh.material = material;
      }
    });
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: '#ffb36b',
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    glow.scale.setScalar(LANTERN_HEIGHT * 2.4);
    root.add(model, glow);
    root.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3));
    this.group.add(root);
    this.lanterns.push({
      root,
      light: glow,
      age: 0,
      velocity: new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.75 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3),
      sway: Math.random() * 10,
    });
  }

  update(dt: number, wind: THREE.Vector2, strength: number): void {
    for (const lantern of [...this.lanterns]) {
      lantern.age += dt;
      lantern.velocity.x += wind.x * strength * 0.25 * dt;
      lantern.velocity.z += wind.y * strength * 0.25 * dt;
      lantern.root.position.addScaledVector(lantern.velocity, dt);
      lantern.root.rotation.z = Math.sin(lantern.age * 1.3 + lantern.sway) * 0.12;
      lantern.light.material.opacity = 0.32 + Math.sin(lantern.age * 5 + lantern.sway) * 0.1;
      if (lantern.age > 70) {
        this.group.remove(lantern.root);
        this.lanterns.splice(this.lanterns.indexOf(lantern), 1);
      }
    }
  }
}
