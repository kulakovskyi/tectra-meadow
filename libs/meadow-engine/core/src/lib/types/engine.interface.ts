export type QualityLevel = 'low' | 'medium' | 'high';

export type ViewMode = 'loading' | 'intro' | 'explore' | 'walk';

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
  interacted(kind: InteractionKind): void;
  planted?(x: number, z: number): void;
}

export type InteractionKind = 'touch' | 'gust' | 'drag' | 'walk' | 'pet' | 'blow' | 'plant' | 'wish';

export type WeatherKind = 'clear' | 'rain' | 'mist';

export type SeasonKind = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SoundState {
  wind: number;
  rain: number;
  brook: number;
  hour: number;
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
