import * as THREE from 'three';
import { createRng, range } from '@meadow-engine/core';
import { RAIN_BOX, RAIN_HEIGHT } from '../data/weather.data';
import { RAIN_FRAGMENT, RAIN_VERTEX } from '../data/weather-shader.data';
import { SharedUniforms } from '../types/nature.interface';

/** Rain streaks (or slow snowflakes in winter) that fall around the camera, slanted by the wind and faded in by the rain amount. */
export class Rain {
  readonly mesh: THREE.LineSegments<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly cameraUniform = new THREE.Vector3();
  private readonly snowfall = { value: 0 };

  constructor(uniforms: SharedUniforms, count: number) {
    const rng = createRng(73);
    const drops = new Float32Array(count * 2 * 4);
    const ends = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const drop = [range(rng, -RAIN_BOX / 2, RAIN_BOX / 2), range(rng, -RAIN_BOX / 2, RAIN_BOX / 2), rng(), range(rng, 14, 20)];
      drops.set(drop, i * 8);
      drops.set(drop, i * 8 + 4);
      ends[i * 2 + 1] = 1;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 2 * 3), 3));
    geometry.setAttribute('aDrop', new THREE.BufferAttribute(drops, 4));
    geometry.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uCamera: { value: this.cameraUniform },
        uTime: uniforms.uTime,
        uRain: uniforms.uRain,
        uWindDir: uniforms.uWindDir,
        uWindStrength: uniforms.uWindStrength,
        uBox: { value: RAIN_BOX },
        uHeight: { value: RAIN_HEIGHT },
        uSnowfall: this.snowfall,
      },
      vertexShader: RAIN_VERTEX,
      fragmentShader: RAIN_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new THREE.LineSegments(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  update(camera: THREE.Camera, rain: number, snowfall: number): void {
    this.cameraUniform.copy(camera.position);
    this.snowfall.value = snowfall;
    this.mesh.visible = rain > 0.01;
  }
}
