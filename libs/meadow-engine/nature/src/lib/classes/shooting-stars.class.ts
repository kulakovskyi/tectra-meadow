import * as THREE from 'three';
import { STAR_LENGTH, STAR_SECONDS } from '../data/interaction.data';

/** Shooting stars: bright streaks across the night sky, now and then or where you click. */
export class ShootingStars {
  readonly group = new THREE.Group();
  private readonly stars: {
    line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
    from: THREE.Vector3;
    dir: THREE.Vector3;
    age: number;
  }[] = [];
  private wait = 6;

  constructor() {
    for (let i = 0; i < 4; i++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0, depthWrite: false, fog: false }),
      );
      line.frustumCulled = false;
      line.visible = false;
      this.group.add(line);
      this.stars.push({ line, from: new THREE.Vector3(), dir: new THREE.Vector3(), age: STAR_SECONDS });
    }
  }

  launch(camera: THREE.Camera, towards?: THREE.Vector3): void {
    const star = this.stars.find((candidate) => candidate.age >= STAR_SECONDS);
    if (!star) return;
    const view =
      towards?.clone().normalize() ?? new THREE.Vector3(Math.random() - 0.5, 0.45 + Math.random() * 0.3, Math.random() - 0.5).normalize();
    view.y = Math.max(view.y, 0.25);
    star.from.copy(camera.position).addScaledVector(view.normalize(), 600);
    star.dir.set(Math.random() - 0.5, -0.35, Math.random() - 0.5).normalize();
    star.age = 0;
    star.line.visible = true;
  }

  update(dt: number, night: number, camera: THREE.Camera): void {
    this.wait -= dt;
    if (night > 0.6 && this.wait <= 0) {
      this.launch(camera);
      this.wait = 5 + Math.random() * 9;
    }
    for (const star of this.stars) {
      if (star.age >= STAR_SECONDS) continue;
      star.age += dt;
      const t = star.age / STAR_SECONDS;
      const head = star.from.clone().addScaledVector(star.dir, t * 260);
      const tail = head.clone().addScaledVector(star.dir, -STAR_LENGTH * Math.sin(Math.min(1, t * 2) * Math.PI * 0.5));
      star.line.geometry.setFromPoints([tail, head]);
      star.line.material.opacity = Math.sin(Math.PI * t) * night;
      if (star.age >= STAR_SECONDS) star.line.visible = false;
    }
  }
}
