import { CreditItem, HintItem } from '../types/experience.interface';

export const EXPLORE_HINTS: HintItem[] = [
  { id: 'touch', text: 'Move across the meadow to touch the grass' },
  { id: 'gust', text: 'Click to send a gust of wind' },
  { id: 'drag', text: 'Drag to look around, scroll to come closer' },
  { id: 'walk', text: 'Take a walk', keys: ['W', 'A', 'S', 'D'] },
];

export const LOADING_LINES = ['Listening to the wind', 'Counting petals', 'Waiting for the fox', 'Letting the grass grow'];

export const CREDITS: CreditItem[] = [
  { name: 'Boulder 01, Dead Tree Trunk', author: 'Poly Haven', license: 'CC0', url: 'https://polyhaven.com' },
  {
    name: 'Grass tufts and flowers (Stylized Nature MegaKit)',
    author: 'Quaternius',
    license: 'CC0',
    url: 'https://quaternius.com/packs/stylizednaturemegakit.html',
  },
  {
    name: 'Fox (model)',
    author: 'PixelMannen',
    license: 'CC0',
    url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
  },
  {
    name: 'Fox (rigging and animation)',
    author: 'tomkranis',
    license: 'CC BY 4.0',
    url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
  },
  {
    name: 'Fox (glTF conversion)',
    author: 'AsoboStudio and scurest',
    license: 'CC BY 4.0',
    url: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
  },
  { name: 'three.js', author: 'three.js authors', license: 'MIT', url: 'https://threejs.org' },
  { name: 'Fraunces, Inter', author: 'their project authors', license: 'SIL Open Font License 1.1', url: 'https://fonts.google.com' },
];

export const PHOTO_KEY = 'KeyP';
