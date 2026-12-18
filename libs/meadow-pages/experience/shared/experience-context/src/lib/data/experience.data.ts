import { SeasonKind, WeatherKind } from '@meadow-engine/core';
import { CreditItem, HintItem } from '../types/experience.interface';

export const EXPLORE_HINTS: HintItem[] = [
  { id: 'touch', text: 'Move across the meadow to touch the grass' },
  { id: 'gust', text: 'Click to send a gust of wind' },
  { id: 'drag', text: 'Drag to look around, scroll to come closer' },
  { id: 'blow', text: 'Click a dandelion to blow its seeds' },
  { id: 'plant', text: 'Shift-click, or press and hold, to plant a flower' },
  { id: 'pet', text: 'Click the fox or the deer to say hello' },
  { id: 'feed', text: 'Click the lake to feed the fish' },
  { id: 'sit', text: 'Click the campfire to sit by it' },
  { id: 'walk', text: 'Take a walk', keys: ['W', 'A', 'S', 'D'] },
];

export const MOMENTS: Partial<Record<string, string>> = {
  pet: 'They seem to like you',
  blow: 'Make a wish on the seeds',
  plant: 'A flower takes root',
  wish: 'Make a wish',
  feed: 'The fish come up to eat',
  sit: 'The fire crackles',
  lantern: 'Off it floats into the night',
};
export const MOMENT_SECONDS = 2.8;
export const PLANTED_KEY = 'meadow.planted';
export const PLANTED_KEEP = 300;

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
  { name: 'Cabin Shed', author: 'CreativeTrio', license: 'CC0', url: 'https://poly.pizza/m/HTx7PZt6Zm' },
  {
    name: 'Campfire, Picnic Basket, Hot air balloon, Barn Owl',
    author: 'Poly by Google',
    license: 'CC BY 3.0',
    url: 'https://poly.pizza/m/0vzzmM-t8CP',
  },
  { name: 'Camp Fire Rocks', author: 'reyshapes', license: 'CC0', url: 'https://poly.pizza/m/5sjLUck886' },
  { name: 'Lantern', author: 'Kay Lousberg', license: 'CC0', url: 'https://poly.pizza/m/CtHBJ1ufeW' },
  { name: 'Mat', author: 'Isa Lousberg', license: 'CC0', url: 'https://poly.pizza/m/9gOOBEPfQt' },
  { name: 'Red lantern (sky lantern)', author: 'Sophie Kim', license: 'CC BY 3.0', url: 'https://poly.pizza/m/7PZhxLFiGc2' },
  { name: 'Blue Goldfish', author: 'Quaternius', license: 'CC0', url: 'https://poly.pizza/m/imxZBHZ1yS' },
  { name: 'Butterfly', author: 'Poly by Google', license: 'CC BY 3.0', url: 'https://poly.pizza/m/814CINpG3H1' },
  { name: 'Flying gull', author: 'Poly by Google', license: 'CC BY 3.0', url: 'https://poly.pizza/m/eMNhHDZakYp' },
  { name: 'Dandelion', author: 'Poly by Google', license: 'CC BY 3.0', url: 'https://poly.pizza/m/1FO3ScDq9n-' },
  { name: 'Small Bridge', author: 'Quaternius', license: 'CC0', url: 'https://poly.pizza/m/j4KsIuJYnq' },
];

export const PHOTO_KEY = 'KeyP';
export const CINEMA_KEY = 'KeyC';
export const LANTERN_KEY = 'KeyL';
export const NIGHT_FROM = 19.5;
export const NIGHT_UNTIL = 5.5;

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

export const PHOTO_FILTERS: { label: string; value: number }[] = [
  { label: 'Natural', value: 0 },
  { label: 'Film', value: 1 },
  { label: 'Dream', value: 2 },
  { label: 'Mono', value: 3 },
];

export const SHARED_API = '/api';
export const SHARED_RETRY_MAX_MS = 30_000;
export const SHARED_CLIENT_HEADER = 'x-meadow-client';
export const LIVE_WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
export const LIVE_CLOCK_MS = 30_000;
export const LIVE_WEATHER_MS = 15 * 60_000;
export const LIVE_WIND_KMH = 28;
