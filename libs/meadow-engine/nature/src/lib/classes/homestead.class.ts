import * as THREE from 'three';
import { CAMPFIRE, HOMESTEAD, lerp, PICNIC, groundHeight } from '@meadow-engine/core';
import { HOMESTEAD_SCALE } from '../data/props.data';
import { PropModels, SharedUniforms } from '../types/nature.interface';
import { KitScatter } from './kit-scatter.class';
import { groundTurn, matteMaterials } from '../functions/model-shape.function';

function highestPoint(scene: THREE.Object3D): THREE.Vector3 {
  scene.updateMatrixWorld(true);
  const top = new THREE.Vector3(0, -Infinity, 0);
  const point = new THREE.Vector3();
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const position = mesh.geometry.attributes['position'];
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      if (point.y > top.y) top.copy(point);
    }
  });
  return top;
}

function roofPerch(house: THREE.Object3D, chimney: THREE.Vector3, turn: THREE.Quaternion): THREE.Vector3 {
  house.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  let best = chimney.clone();
  best.y = -Infinity;
  for (const axis of [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1)]) {
    const from = chimney
      .clone()
      .add(axis.applyQuaternion(turn).multiplyScalar(1.6))
      .setY(chimney.y + 6);
    ray.set(from, new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(house, true)[0];
    if (hit && hit.point.y > best.y) best = hit.point.clone();
  }
  return best.y === -Infinity ? chimney.clone() : best;
}

/** A cabin with lit windows, a lantern by the door and a campfire in a ring of stones, plus a picnic under the cherry tree. */
export class Homestead {
  readonly group = new THREE.Group();
  readonly fire: THREE.Vector3;
  readonly chimney = new THREE.Vector3();
  readonly seat: THREE.Vector3;
  readonly perch = new THREE.Vector3();
  private readonly windows: THREE.MeshStandardMaterial[] = [];
  private readonly fireLight = new THREE.PointLight('#ff8a3d', 0, 16, 2);
  private readonly lampLight = new THREE.PointLight('#ffc27a', 0, 9, 2);

  constructor(models: PropModels, uniforms: SharedUniforms) {
    const ground = groundHeight(HOMESTEAD.x, HOMESTEAD.z);
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), HOMESTEAD.facing);
    const box = new THREE.Box3().setFromObject(models.cabin.scene);
    const scale = HOMESTEAD.size / Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
    const cabin = new THREE.Matrix4().compose(
      new THREE.Vector3(HOMESTEAD.x, ground - box.min.y * scale - 0.15, HOMESTEAD.z),
      turn,
      new THREE.Vector3(scale, scale, scale),
    );
    const house = new KitScatter(models.cabin, [cabin], uniforms, 0, true);
    matteMaterials(house.materials.filter((material) => material.name !== 'Glass'));
    for (const material of house.materials) if (material.name === 'Glass') this.windows.push(material);
    this.chimney.copy(highestPoint(models.cabin.scene)).applyMatrix4(cabin);
    this.group.add(house.group);
    this.perch.copy(roofPerch(house.group, this.chimney, turn));

    const door = new THREE.Vector3(0, 0, HOMESTEAD.size * 0.42).applyQuaternion(turn).add(new THREE.Vector3(HOMESTEAD.x, 0, HOMESTEAD.z));
    this.group.add(this.single(models.lamp, door.x + 1.2, door.z, HOMESTEAD_SCALE.lamp, uniforms).group);
    this.lampLight.position.set(door.x + 1.2, groundHeight(door.x + 1.2, door.z) + 0.5, door.z);

    const fireGround = groundHeight(CAMPFIRE.x, CAMPFIRE.z);
    this.fire = new THREE.Vector3(CAMPFIRE.x, fireGround + 0.35, CAMPFIRE.z);
    const stones = this.single(models.firerocks, CAMPFIRE.x, CAMPFIRE.z, HOMESTEAD_SCALE.firerocks, uniforms, 0, true);
    stones.group.traverse((object) => {
      const material = (object as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (material?.color) material.color.multiplyScalar(0.5);
    });
    this.group.add(stones.group);
    this.group.add(
      this.single(
        models.campfire,
        CAMPFIRE.x,
        CAMPFIRE.z,
        HOMESTEAD_SCALE.campfire,
        uniforms,
        0,
        false,
        groundHeight(CAMPFIRE.x, CAMPFIRE.z) - 0.05,
      ).group,
    );
    this.fireLight.position.set(CAMPFIRE.x, fireGround + 1.2, CAMPFIRE.z);
    const toHouse = new THREE.Vector3(HOMESTEAD.x - CAMPFIRE.x, 0, HOMESTEAD.z - CAMPFIRE.z).normalize();
    this.seat = new THREE.Vector3(CAMPFIRE.x - toHouse.x * 4.6, 0, CAMPFIRE.z - toHouse.z * 4.6);

    const table = this.single(models.table, PICNIC.x, PICNIC.z, HOMESTEAD_SCALE.table, uniforms, PICNIC.turn);
    this.group.add(table.group);
    this.group.add(
      this.single(models.basket, PICNIC.x, PICNIC.z, HOMESTEAD_SCALE.basket, uniforms, PICNIC.turn + 0.4, false, table.top - 0.02).group,
    );
    this.group.add(this.fireLight, this.lampLight);
  }

  update(time: number, night: number): void {
    const flicker = 0.75 + 0.25 * Math.sin(time * 13.1) * Math.sin(time * 7.3 + 1.3) + Math.random() * 0.12;
    this.fireLight.intensity = lerp(1.2, 5, night) * flicker;
    this.lampLight.intensity = 4 * night;
    for (const window of this.windows) window.emissive.setRGB(1, 0.62, 0.28).multiplyScalar(night * 1.1);
  }

  private single(
    gltf: PropModels['lamp'],
    x: number,
    z: number,
    size: number,
    uniforms: SharedUniforms,
    turn = 0,
    lie = false,
    base?: number,
  ): { group: THREE.Group; top: number } {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const extent = box.getSize(new THREE.Vector3());
    const scale = size / Math.max(extent.x, extent.y, extent.z, 0.001);
    const reach = (Math.max(extent.x, extent.z) * scale) / 2;
    const ground =
      base ??
      (lie
        ? groundHeight(x, z) - 0.04
        : Math.min(
            groundHeight(x, z),
            ...[0, 1, 2, 3].map((i) =>
              groundHeight(x + Math.cos(turn + (i * Math.PI) / 2 + 0.78) * reach, z + Math.sin(turn + (i * Math.PI) / 2 + 0.78) * reach),
            ),
          ));
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, ground - box.min.y * scale, z),
      lie ? groundTurn(x, z, turn, 1) : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn),
      new THREE.Vector3(scale, scale, scale),
    );
    const scatter = new KitScatter(gltf, [matrix], uniforms, 0, true);
    matteMaterials(scatter.materials);
    return { group: scatter.group, top: ground + extent.y * scale };
  }
}
