import * as THREE from 'three';

/** Copies a mesh's geometry into plain float attributes with the mesh's world transform applied, so compressed models can be instanced and transformed safely. */
export function floatGeometry(mesh: THREE.Mesh): THREE.BufferGeometry {
  mesh.updateWorldMatrix(true, false);
  const source = mesh.geometry;
  const geometry = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const attribute = source.attributes[name];
    if (!attribute) continue;
    const array = new Float32Array(attribute.count * attribute.itemSize);
    for (let i = 0; i < attribute.count; i++)
      for (let c = 0; c < attribute.itemSize; c++) array[i * attribute.itemSize + c] = attribute.getComponent(i, c);
    geometry.setAttribute(name, new THREE.BufferAttribute(array, attribute.itemSize));
  }
  if (source.index) geometry.setIndex(Array.from({ length: source.index.count }, (_, i) => source.index!.getX(i)));
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry.computeBoundingSphere();
  return geometry;
}
