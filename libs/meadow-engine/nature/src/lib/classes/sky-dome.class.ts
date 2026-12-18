import * as THREE from 'three';
import { SKY_FRAGMENT, SKY_VERTEX } from '../data/sky-shader.data';
import { SharedUniforms } from '../types/nature.interface';

/** Sky sphere with a time-of-day gradient, sun disc, drifting clouds, stars and the moon. */
export class SkyDome {
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  readonly cloudCover = { value: 0.55 };
  readonly moonDir = { value: new THREE.Vector3(-0.4, 0.55, -0.73).normalize() };

  constructor(uniforms: SharedUniforms) {
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1500, 48, 24),
      new THREE.ShaderMaterial({
        uniforms: {
          uZenith: uniforms.uZenith,
          uHorizon: uniforms.uHorizon,
          uSunDir: uniforms.uSunDir,
          uSunColor: uniforms.uSunColor,
          uNight: uniforms.uNight,
          uTime: uniforms.uTime,
          uWindDir: uniforms.uWindDir,
          uCloudCover: this.cloudCover,
          uMoonDir: this.moonDir,
        },
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  follow(camera: THREE.Camera): void {
    this.mesh.position.copy(camera.position);
  }
}
