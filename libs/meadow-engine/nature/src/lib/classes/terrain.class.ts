import * as THREE from 'three';
import { fbm2, HEIGHTMAP_SEGMENTS, LAKE, smoothstep, terrainHeight, WORLD_SIZE } from '@meadow-engine/core';

/** Ground mesh of the meadow and the height map that grass, flowers and water sample in their shaders. */
export class Terrain {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  readonly heightMap: THREE.DataTexture;
  readonly grassColor = { value: new THREE.Color('#6f9a3c') };

  constructor() {
    const segments = HEIGHTMAP_SEGMENTS;
    const size = segments + 1;
    const geometry = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segments, segments);
    geometry.rotateX(-Math.PI / 2);
    const positions = geometry.attributes['position'] as THREE.BufferAttribute;
    const colors = new Float32Array(positions.count * 3);
    const grassiness = new Float32Array(positions.count);
    const heights = new Uint16Array(size * size);
    const lush = new THREE.Color('#5f8f3a');
    const dry = new THREE.Color('#9aa24a');
    const mud = new THREE.Color('#6b5a3e');
    const sand = new THREE.Color('#c9b98a');
    const deep = new THREE.Color('#3f4a3a');
    const rock = new THREE.Color('#7d7a6e');
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const h = terrainHeight(x, z);
      positions.setY(i, h);
      const column = Math.round(((x + WORLD_SIZE / 2) / WORLD_SIZE) * segments);
      const row = Math.round(((z + WORLD_SIZE / 2) / WORLD_SIZE) * segments);
      heights[row * size + column] = THREE.DataUtils.toHalfFloat(h);
      const patch = fbm2(x * 0.02, z * 0.02, 3) * 0.5 + 0.5;
      color.copy(lush).lerp(dry, smoothstep(0.45, 0.85, patch));
      const shore = h - LAKE.level;
      color.lerp(sand, smoothstep(0.9, 0.2, shore) * 0.8);
      color.lerp(mud, smoothstep(0.25, -0.3, shore));
      color.lerp(deep, smoothstep(-0.4, -2.2, shore));
      color.lerp(rock, smoothstep(14, 30, h) * 0.7);
      colors.set([color.r, color.g, color.b], i * 3);
      grassiness[i] = smoothstep(0.35, 1.2, shore) * (1 - smoothstep(14, 26, h)) * (0.82 + patch * 0.3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aGrass', new THREE.BufferAttribute(grassiness, 1));
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, envMapIntensity: 0.35 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms['uGroundGrass'] = this.grassColor;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aGrass;\nvarying float vGrass;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrass = aGrass;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uGroundGrass;\nvarying float vGrass;')
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uGroundGrass * (0.9 + vGrass * 0.12), clamp(vGrass * 1.15, 0.0, 1.0));',
        );
    };
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.receiveShadow = true;
    this.heightMap = new THREE.DataTexture(heights, size, size, THREE.RedFormat, THREE.HalfFloatType);
    this.heightMap.magFilter = THREE.LinearFilter;
    this.heightMap.minFilter = THREE.LinearFilter;
    this.heightMap.wrapS = THREE.ClampToEdgeWrapping;
    this.heightMap.wrapT = THREE.ClampToEdgeWrapping;
    this.heightMap.flipY = false;
    this.heightMap.needsUpdate = true;
  }
}
