import * as THREE from 'three';
import { createRng, fbm2 } from '@meadow-engine/core';
import { MOUNTAIN_FRAGMENT, MOUNTAIN_VERTEX } from '../data/landscape-shader.data';
import { SharedUniforms } from '../types/nature.interface';

/** Three rings of distant ridges that fade into the sky haze with distance. */
export class Mountains {
  readonly group = new THREE.Group();

  constructor(uniforms: SharedUniforms, fogColor: THREE.Color) {
    const layers: [number, number, number, string][] = [
      [560, 70, 0.0, '#4d6b52'],
      [720, 120, 0.45, '#56708a'],
      [900, 190, 0.8, '#6f86a8'],
    ];
    layers.forEach(([radius, height, depth, tint], index) => {
      const segments = 320;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      const rng = createRng(index + 3);
      const phase = rng() * 100;
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const ridge = fbm2(Math.cos(angle) * 2.2 + phase, Math.sin(angle) * 2.2 + phase, 5) * 0.5 + 0.5;
        const peak = Math.pow(ridge, 1.6) * height + height * 0.12;
        positions.push(x, -20, z, x, peak, z);
        uvs.push(i / segments, 0, i / segments, 1);
        if (i < segments) {
          const a = i * 2;
          indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geometry.setIndex(indices);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uHorizon: uniforms.uHorizon,
          uZenith: uniforms.uZenith,
          uSunColor: uniforms.uSunColor,
          uSunDir: uniforms.uSunDir,
          uNight: uniforms.uNight,
          uDepth: { value: depth },
          uTint: { value: new THREE.Color(tint) },
          uFogColor: { value: fogColor },
        },
        vertexShader: MOUNTAIN_VERTEX,
        fragmentShader: MOUNTAIN_FRAGMENT,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = -5 + index;
      this.group.add(mesh);
    });
  }
}
