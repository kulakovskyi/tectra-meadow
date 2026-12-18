import { execFileSync } from 'node:child_process';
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
  const args = [
    'optimize',
    input,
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
