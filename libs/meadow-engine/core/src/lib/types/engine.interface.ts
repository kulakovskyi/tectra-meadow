export type QualityLevel = 'low' | 'medium' | 'high';

export type ViewMode = 'loading' | 'intro' | 'explore' | 'walk' | 'cinema';

export interface Telemetry {
  fps: number;
  hour: number;
  phase: string;
  walking: boolean;
  blades: number;
}

export interface EngineEvents {
  telemetry(data: Telemetry): void;
  modeChanged(mode: ViewMode): void;
  lanternReleased?(x: number, z: number): void;
  interacted(kind: InteractionKind): void;
  planted?(x: number, z: number): void;
}

export type InteractionKind = 'touch' | 'gust' | 'drag' | 'walk' | 'pet' | 'blow' | 'plant' | 'wish' | 'feed' | 'sit' | 'lantern';

export type WeatherKind = 'clear' | 'rain' | 'mist';

export type SeasonKind = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SoundState {
  wind: number;
  rain: number;
  brook: number;
  hour: number;
  fire: number;
  frogs: number;
  night: number;
  walking: boolean;
  rustle: number;
}

export interface Pusher {
  x: number;
  z: number;
  radius: number;
  strength: number;
}

export interface Gust {
  x: number;
  z: number;
  start: number;
  strength: number;
}

export interface SkyPalette {
  zenith: string;
  horizon: string;
  sun: string;
  ambient: string;
  grassRoot: string;
  grassTip: string;
}

export interface SkyKey extends SkyPalette {
  hour: number;
}

/** A place on the meadow the guided tour can point at. */
export type Landmark = 'grass' | 'fox' | 'dandelion' | 'lake' | 'campfire' | 'tree';

/** Where a point of the world lands on the screen, in CSS pixels. */
export interface ScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}
