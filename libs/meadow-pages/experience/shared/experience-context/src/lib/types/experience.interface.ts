import { InteractionKind, Landmark } from '@meadow-engine/core';

export interface HintItem {
  id: string;
  text: string;
  keys?: string[];
}

export interface CreditItem {
  name: string;
  author: string;
  license: string;
  url: string;
}

/** A flower someone planted on the shared meadow. */
export interface SharedFlower {
  x: number;
  z: number;
  place: string;
  at: number;
}

/** What the shared meadow tells this page about other visitors. */
export interface SharedMeadowHandlers {
  flower(flower: SharedFlower): void;
  lantern(x: number, z: number, place: string): void;
  limit(what: 'flowers' | 'lanterns'): void;
}

/** A message from the shared meadow's live socket. */
export type SharedMeadowMessage =
  | { type: 'visitors'; count: number }
  | ({ type: 'flower' } & SharedFlower)
  | { type: 'lantern'; x: number; z: number; place: string }
  | { type: 'limit'; what: 'flowers' | 'lanterns' };

/** The weather where the visitor is, as Meadow can show it. */
export interface LiveWeather {
  weather: 'clear' | 'rain' | 'mist';
  snowing: boolean;
  wind: number;
  label: string;
}

/** One thing to do on the meadow, as the help lists it. */
export interface HelpItem {
  icon: string;
  title: string;
  how: string;
}

/** One step of the guided first-visit tour. */
export interface TourStep {
  id: string;
  title: string;
  text: string;
  touchText?: string;
  waitFor?: InteractionKind;
  landmark?: Landmark;
  focus?: boolean;
  anchor?: string;
  night?: boolean;
  next?: string;
}
