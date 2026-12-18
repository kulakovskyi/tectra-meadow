import * as THREE from 'three';
import { LAKE } from '@meadow-engine/core';
import { WATER_FRAGMENT, WATER_VERTEX } from '../data/landscape-shader.data';
import { NatureContext } from '../types/nature.interface';

/** Water surface (the lake, or the stream along its ribbon) that reflects the sky, ripples in the wind and rings where a gust lands. */
export class Lake {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor(context: NatureContext, surface?: THREE.BufferGeometry) {
    const geometry = surface ?? new THREE.CircleGeometry(LAKE.radius * 1.8, 96).rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        uniforms: {
          ...THREE.UniformsLib.fog,
          ...context.uniforms,
          uHeightMap: { value: context.heightMap },
          uLevel: { value: LAKE.level },
        },
        vertexShader: WATER_VERTEX,
        fragmentShader: WATER_FRAGMENT,
        transparent: true,
        depthWrite: false,
        fog: true,
      }),
    );
    this.mesh.position.set(surface ? 0 : LAKE.x, LAKE.level, surface ? 0 : LAKE.z);
    this.mesh.renderOrder = 2;
  }
}
