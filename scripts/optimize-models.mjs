import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { NodeIO } from '@gltf-transform/core';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = process.argv[2];
const MODELS = [
  { input: 'boulder_01/boulder_01_1k.gltf', output: 'boulder.glb', ratio: '0.12', texture: '512' },
  { input: 'dead_tree_trunk/dead_tree_trunk_1k.gltf', output: 'log.glb', ratio: '0.15', texture: '512' },
  { input: 'fox/Fox.glb', output: 'fox.glb', ratio: '1', texture: '256' },
  { input: 'megakit/glTF/Grass_Common_Short.gltf', output: 'kit/grass-common-short.glb', ratio: '1', texture: '32' },
  { input: 'megakit/glTF/Grass_Common_Tall.gltf', output: 'kit/grass-common-tall.glb', ratio: '1', texture: '32' },
  { input: 'megakit/glTF/Grass_Wispy_Short.gltf', output: 'kit/grass-wispy-short.glb', ratio: '1', texture: '32' },
  { input: 'megakit/glTF/Grass_Wispy_Tall.gltf', output: 'kit/grass-wispy-tall.glb', ratio: '1', texture: '32' },
  { input: 'megakit/glTF/Flower_3_Single.gltf', output: 'kit/flower-3.glb', ratio: '1', texture: '1024' },
  { input: 'megakit/glTF/Flower_4_Single.gltf', output: 'kit/flower-4.glb', ratio: '1', texture: '1024' },
];
const KIT = [
  ['CommonTree_1', 512],
  ['CommonTree_2', 512],
  ['CommonTree_3', 512],
  ['CommonTree_4', 512],
  ['CommonTree_5', 512],
  ['DeadTree_4', 512],
  ['TwistedTree_1', 512],
  ['TwistedTree_3', 512],
  ['Pine_1', 512],
  ['Pine_2', 512],
  ['Pine_3', 512],
  ['Bush_Common', 512],
  ['Bush_Common_Flowers', 512],
  ['Fern_1', 512],
  ['Plant_1_Big', 512],
  ['Clover_1', 512],
  ['Mushroom_Common', 256],
  ['Rock_Medium_1', 256],
  ['Rock_Medium_2', 256],
  ['Rock_Medium_3', 256],
  ['Pebble_Round_1', 256],
  ['Pebble_Round_2', 256],
  ['Pebble_Round_3', 256],
  ['Petal_1', 256],
  ['RockPath_Round_Small_1', 256],
  ['RockPath_Round_Small_2', 256],
  ['RockPath_Round_Small_3', 256],
];
for (const [name, texture] of KIT) {
  const file = name.toLowerCase().replace(/_/g, '-');
  MODELS.push({ input: `megakit/glTF/${name}.gltf`, output: `kit/${file}.glb`, ratio: '1', texture: String(texture) });
}

const KEEP_CLIPS = ['Idle', 'Idle_2', 'Idle_Headlow', 'Idle_2_HeadLow', 'Eating', 'Walk', 'Gallop', 'Idle_HitReact1'];
for (const name of ['Deer', 'Stag', 'Horse', 'Horse_White', 'Donkey', 'Alpaca', 'Fox']) {
  MODELS.push({
    input: `animals-dl/${name}.gltf`,
    output: `animals/${name.toLowerCase().replace('_', '-')}.glb`,
    ratio: '1',
    texture: '256',
    clips: KEEP_CLIPS,
  });
}

MODELS.push({ input: 'pp-dl/814CINpG3H1.glb', output: 'creatures/butterfly.glb', ratio: '1', texture: '256' });
MODELS.push({ input: 'pp-dl/eMNhHDZakYp.glb', output: 'creatures/gull.glb', ratio: '1', texture: '256' });
for (const [name, texture, ratio, extra] of [
  ['cabin', '256', '1', { splitCell: { column: 4, row: 2, columns: 8, rows: 5, name: 'Glass' } }],
  ['campfire', '256', '1', {}],
  ['firerocks', '256', '1', {}],
  ['paperlantern', '128', '1', {}],
  ['lamp', '128', '1', {}],
  ['balloon', '256', '1', {}],
  ['basket', '256', '0.5', {}],
  ['table', '256', '1', {}],
  ['owl', '256', '0.5', {}],
  ['fish', '128', '1', { clips: ['Fish_Armature|Swimming_Normal', 'Fish_Armature|Swimming_Fast', 'Fish_Armature|Swimming_Impulse'] }],
]) {
  MODELS.push({ input: `pp-dl/${name}.glb`, output: `props/${name}.glb`, ratio, texture, ...extra });
}
MODELS.push({ input: 'pp-dl/bridge.glb', output: 'kit/bridge.glb', ratio: '1', texture: '256' });
MODELS.push({ input: 'pp-dl/dandelion.glb', output: 'creatures/dandelion.glb', ratio: '0.3', texture: '256', dropNodes: ['Sphere001'] });

if (!source || !existsSync(source)) {
  console.error('Usage: npm run models -- <folder with the downloaded sources>');
  process.exit(1);
}

const cli = join(root, 'node_modules', '.bin', 'gltf-transform');
for (const model of MODELS) {
  const input = join(source, model.input);
  if (!existsSync(input)) {
    console.warn(`Skipped ${model.output}: ${model.input} is not in the source folder`);
    continue;
  }
  const output = join(root, 'apps', 'meadow', 'public', 'models', model.output);
  mkdirSync(dirname(output), { recursive: true });
  const prepared = model.clips || model.dropNodes || model.dropMaterials || model.splitCell ? await prepare(input, model) : input;
  const args = [
    'optimize',
    prepared,
    output,
    '--compress',
    'meshopt',
    '--texture-compress',
    'webp',
    '--texture-size',
    model.texture,
    '--simplify-ratio',
    model.ratio,
    '--simplify-error',
    '0.002',
  ];
  if (model.ratio === '1') args.push('--simplify', 'false');
  execFileSync(cli, args, { stdio: 'inherit' });
  console.log(`${model.output}: ${(statSync(output).size / 1024).toFixed(0)} KB`);
}

function splitPaletteCell(document, { column, row, columns, rows, name }) {
  for (const mesh of document.getRoot().listMeshes())
    for (const primitive of mesh.listPrimitives()) {
      const uv = primitive.getAttribute('TEXCOORD_0');
      const indices = primitive.getIndices();
      if (!uv || !indices) continue;
      const kept = [];
      const split = [];
      for (let t = 0; t < indices.getCount(); t += 3) {
        const corners = [indices.getScalar(t), indices.getScalar(t + 1), indices.getScalar(t + 2)];
        const [u, v] = uv.getElement(corners[0], []);
        const inside = Math.floor((((u % 1) + 1) % 1) * columns) === column && Math.floor((((v % 1) + 1) % 1) * rows) === row;
        (inside ? split : kept).push(...corners);
      }
      if (split.length === 0) continue;
      const buffer = indices.getBuffer();
      indices.setArray(new Uint32Array(kept));
      const glass = primitive.clone();
      glass.setIndices(document.createAccessor().setType('SCALAR').setArray(new Uint32Array(split)).setBuffer(buffer));
      glass.setMaterial(primitive.getMaterial().clone().setName(name).setEmissiveFactor([1, 0.62, 0.28]));
      mesh.addPrimitive(glass);
    }
}

async function prepare(input, { clips, dropNodes, dropMaterials, splitCell }) {
  const io = new NodeIO();
  const document = await io.read(input);
  if (clips) for (const animation of document.getRoot().listAnimations()) if (!clips.includes(animation.getName())) animation.dispose();
  if (dropNodes) for (const node of document.getRoot().listNodes()) if (dropNodes.includes(node.getName())) node.dispose();
  if (dropMaterials)
    for (const mesh of document.getRoot().listMeshes())
      for (const primitive of mesh.listPrimitives())
        if (dropMaterials.includes(primitive.getMaterial()?.getName() ?? '')) primitive.dispose();
  if (splitCell) splitPaletteCell(document, splitCell);
  const output = join(
    tmpdir(),
    `meadow-${Date.now()}-${input
      .split('/')
      .pop()
      .replace('.gltf', '.glb')
      .replace(/\.glb$/, '-prepared.glb')}`,
  );
  await io.write(output, document);
  return output;
}
