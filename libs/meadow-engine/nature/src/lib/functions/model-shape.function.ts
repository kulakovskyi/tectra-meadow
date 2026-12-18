import * as THREE from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { FLAP_PARS, FLAP_VERTEX } from '../data/kit-shader.data';
import { SharedUniforms } from '../types/nature.interface';
import { floatGeometry } from './float-geometry.function';

/** One geometry and one material made from a small ready-made model, centred and scaled so its widest side spans `span`. */
export function modelShape(gltf: GLTF, span: number): { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial } {
  const meshes: THREE.Mesh[] = [];
  gltf.scene.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
  });
  let geometry: THREE.BufferGeometry;
  let material: THREE.MeshStandardMaterial;
  if (meshes.length === 1) {
    geometry = floatGeometry(meshes[0]);
    material = (meshes[0].material as THREE.MeshStandardMaterial).clone();
    material.vertexColors = false;
  } else {
    const parts = meshes.map((mesh) => {
      const part = floatGeometry(mesh).toNonIndexed();
      const color = (mesh.material as THREE.MeshStandardMaterial).color;
      const colors = new Float32Array(part.attributes['position'].count * 3);
      for (let i = 0; i < colors.length; i += 3) colors.set([color.r, color.g, color.b], i);
      part.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      part.deleteAttribute('uv');
      return part;
    });
    geometry = mergeParts(parts);
    material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  }
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const size = box.getSize(new THREE.Vector3());
  geometry.translate(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -(box.min.z + box.max.z) / 2);
  const scale = span / Math.max(size.x, size.z, 0.0001);
  geometry.scale(scale, scale, scale);
  material.side = THREE.DoubleSide;
  return { geometry, material };
}

/** Adds a wing beat to a flyer material: vertices away from the body rotate up and down around the body axis. */
export function addWingBeat(material: THREE.Material, uniforms: SharedUniforms, speed: number, angle: number, body: number): void {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uTime: uniforms.uTime,
      uFlapSpeed: { value: speed },
      uFlapAngle: { value: angle },
      uFlapBody: { value: body },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${FLAP_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${FLAP_VERTEX}`);
  };
  material.customProgramCacheKey = () => `flap-${speed}-${angle}-${body}`;
}

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) {
    const arrays = parts.map((part) => part.attributes[name].array as Float32Array);
    const total = arrays.reduce((sum, array) => sum + array.length, 0);
    const data = new Float32Array(total);
    let offset = 0;
    for (const array of arrays) {
      data.set(array, offset);
      offset += array.length;
    }
    merged.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  return merged;
}

/** A flat ribbon along a polyline, for water that follows a stream bed. */
export function ribbonGeometry(points: [number, number][], halfWidth: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  points.forEach(([x, z], i) => {
    const [px, pz] = points[Math.max(0, i - 1)];
    const [nx, nz] = points[Math.min(points.length - 1, i + 1)];
    const dx = nx - px;
    const dz = nz - pz;
    const length = Math.hypot(dx, dz) || 1;
    const sx = (-dz / length) * halfWidth;
    const sz = (dx / length) * halfWidth;
    positions.push(x + sx, 0, z + sz, x - sx, 0, z - sz);
    if (i > 0) {
      const a = (i - 1) * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
