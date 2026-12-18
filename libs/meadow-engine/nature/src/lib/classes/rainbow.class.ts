import * as THREE from 'three';
import { RAINBOW_DISTANCE, RAINBOW_INNER } from '../data/weather.data';
import { RAINBOW_FRAGMENT, RAINBOW_VERTEX } from '../data/weather-shader.data';

/** A soft rainbow arc that stands opposite the sun after rain. */
export class Rainbow {
  readonly mesh: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>;
  private readonly strength = { value: 0 };

  constructor() {
    this.mesh = new THREE.Mesh(
      new THREE.RingGeometry(RAINBOW_INNER, 1, 128, 1, 0, Math.PI),
      new THREE.ShaderMaterial({
        uniforms: { uRainbow: this.strength, uInner: { value: RAINBOW_INNER } },
        vertexShader: RAINBOW_VERTEX,
        fragmentShader: RAINBOW_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -5;
    this.mesh.visible = false;
  }

  update(camera: THREE.Camera, sunDir: THREE.Vector3, strength: number): void {
    this.strength.value = strength;
    this.mesh.visible = strength > 0.01;
    if (!this.mesh.visible) return;
    const away = new THREE.Vector3(-sunDir.x, 0, -sunDir.z).normalize();
    this.mesh.position
      .copy(camera.position)
      .addScaledVector(away, RAINBOW_DISTANCE)
      .setY(camera.position.y - RAINBOW_DISTANCE * 0.12);
    this.mesh.scale.setScalar(RAINBOW_DISTANCE * 0.55);
    this.mesh.lookAt(camera.position.x, this.mesh.position.y, camera.position.z);
  }
}
