import { SeasonKind, WeatherKind } from '@meadow-engine/core';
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
    name: 'Trees, grass, flowers, bushes, rocks and path (Stylized Nature MegaKit)',
    author: 'Quaternius',
    license: 'CC0',
    url: 'https://quaternius.com/packs/stylizednaturemegakit.html',
  },
  {
    name: 'Fox, deer, stag, horses, donkey, alpaca (Ultimate Animated Animal Pack)',
    author: 'Quaternius',
    license: 'CC0',
    url: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
  },
  { name: 'Butterfly', author: 'Poly by Google', license: 'CC BY 3.0', url: 'https://poly.pizza/m/814CINpG3H1' },
  { name: 'Flying gull', author: 'Poly by Google', license: 'CC BY 3.0', url: 'https://poly.pizza/m/eMNhHDZakYp' },
];

export const PHOTO_KEY = 'KeyP';

export const WEATHER_OPTIONS: { label: string; value: WeatherKind }[] = [
  { label: 'Clear', value: 'clear' },
  { label: 'Rain', value: 'rain' },
  { label: 'Mist', value: 'mist' },
];

export const SEASON_OPTIONS: { label: string; value: SeasonKind }[] = [
  { label: 'Spring', value: 'spring' },
  { label: 'Summer', value: 'summer' },
  { label: 'Autumn', value: 'autumn' },
  { label: 'Winter', value: 'winter' },
];
