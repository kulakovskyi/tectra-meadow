import { SeasonKind, WeatherKind } from '@meadow-engine/core';
import { CreditItem, HelpItem, HintItem, TourStep } from '../types/experience.interface';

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
  { name: 'Wooden Picnic table', author: 'Colin Hopkins', license: 'CC BY 3.0', url: 'https://poly.pizza/m/7-B-Vmz3QtU' },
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

export const WELCOME_DELAY_MS = 1800;

export const HELP_ITEMS: HelpItem[] = [
  { icon: 'cloud', title: 'Wind', how: 'Move the cursor over the grass to part it. Click the grass to send a gust.' },
  { icon: 'leaf', title: 'Plant a flower', how: 'Shift-click the grass, or press and hold on a phone. It stays on the shared meadow.' },
  { icon: 'heart', title: 'Animals', how: 'Click the fox, a deer or a horse to say hello. Come too close and they run.' },
  { icon: 'asterisk', title: 'Dandelions', how: 'Click a white seed head to blow the seeds away.' },
  {
    icon: 'map',
    title: 'Walk',
    how: 'W A S D to walk, Shift to run, drag to look, Esc to fly back. On a phone: “Take a walk” and the stick.',
  },
  { icon: 'fire', title: 'Cabin and campfire', how: 'Walk to the log cabin by the lake and click the campfire to sit by it.' },
  { icon: 'compass', title: 'Fish', how: 'Click the lake and goldfish come up to eat.' },
  {
    icon: 'sparkles',
    title: 'Sky lanterns',
    how: 'At night press L or the sparkle button to release a lantern. Everyone on the meadow sees it.',
  },
  { icon: 'star', title: 'Shooting stars', how: 'At night click a shooting star to make a wish.' },
  { icon: 'video', title: 'Cinematic tour', how: 'Press C or the film button; any key or click takes the controls back.' },
  { icon: 'image', title: 'Photo mode', how: 'Press P for looks, depth of field and a PNG.' },
  { icon: 'sliders-h', title: 'Time, weather, season', how: 'In the settings, or switch on “Use my time and weather”.' },
];

export const TOUR_DONE_PAUSE_MS = 1100;
export const TOUR_NIGHT_HOUR = 21.5;

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to the meadow',
    text: 'There is a lot to do here: wind, flowers, animals, fish, a campfire and lanterns shared with everyone. A one-minute tour shows you how, step by step. You can leave it at any moment.',
    next: 'Show me around',
  },
  {
    id: 'touch',
    title: 'Brush the grass',
    text: 'Move your cursor slowly across the grass and watch it part around you.',
    touchText: 'Drag a finger slowly across the grass and watch it part around you.',
    waitFor: 'touch',
    landmark: 'grass',
  },
  {
    id: 'gust',
    title: 'Call the wind',
    text: 'Click the grass to send a gust over the hill.',
    touchText: 'Tap the grass to send a gust over the hill.',
    waitFor: 'gust',
    landmark: 'grass',
  },
  {
    id: 'plant',
    title: 'Plant a flower',
    text: 'Hold Shift and click the grass. Your flower stays here, and every visitor of the meadow sees it.',
    touchText: 'Press and hold on the grass. Your flower stays here, and every visitor of the meadow sees it.',
    waitFor: 'plant',
    landmark: 'grass',
  },
  {
    id: 'pet',
    title: 'Say hello to the fox',
    text: 'Click the fox. If it runs off, “Show me” brings it back into view.',
    waitFor: 'pet',
    landmark: 'fox',
    focus: true,
  },
  {
    id: 'blow',
    title: 'Blow a dandelion',
    text: 'Click the white seed head and the wind carries the seeds away.',
    waitFor: 'blow',
    landmark: 'dandelion',
    focus: true,
  },
  {
    id: 'feed',
    title: 'Feed the fish',
    text: 'Click the water near the shore and the goldfish come up to eat.',
    waitFor: 'feed',
    landmark: 'lake',
    focus: true,
  },
  {
    id: 'sit',
    title: 'Sit by the fire',
    text: 'Click the campfire by the log cabin to sit down next to it.',
    waitFor: 'sit',
    landmark: 'campfire',
    focus: true,
  },
  {
    id: 'lantern',
    title: 'Send up a lantern',
    text: 'Night has fallen. Press the sparkle button (or L) to release a sky lantern; everyone on the meadow right now sees it rise.',
    waitFor: 'lantern',
    anchor: '[aria-label="Release a sky lantern"]',
    night: true,
  },
  {
    id: 'done',
    title: 'The meadow is yours',
    text: 'Walk with W A S D, press C for a film-like tour, P for photos. The ? button has everything from this tour.',
    next: 'Start exploring',
  },
];

export const DAILY_LIMIT_NOTES: Record<'flowers' | 'lanterns', string> = {
  flowers: 'The shared meadow has all the flowers it takes today. Yours stays here with you.',
  lanterns: 'The sky is full of lanterns for today. Yours still rises for you.',
};
