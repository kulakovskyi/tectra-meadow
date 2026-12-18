import * as THREE from 'three';
import { SPRITE_FRAGMENT, SPRITE_VERTEX } from '../data/fauna-shader.data';
import { SharedUniforms } from '../types/nature.interface';

export function createSpriteMaterial(
  uniforms: SharedUniforms,
  map: THREE.Texture,
  flap: number,
  flapSpeed: number,
  emissive = 0,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...THREE.UniformsLib.fog,
      uTime: uniforms.uTime,
      uSunColor: uniforms.uSunColor,
      uAmbient: uniforms.uAmbient,
      uMap: { value: map },
      uFlap: { value: flap },
      uFlapSpeed: { value: flapSpeed },
      uEmissive: { value: emissive },
    },
    vertexShader: SPRITE_VERTEX,
    fragmentShader: SPRITE_FRAGMENT,
    side: THREE.DoubleSide,
    fog: true,
  });
}
