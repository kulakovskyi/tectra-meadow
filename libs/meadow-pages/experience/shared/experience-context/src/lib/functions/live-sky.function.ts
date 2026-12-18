import { SeasonKind } from '@meadow-engine/core';
import { LIVE_WEATHER_URL, LIVE_WIND_KMH } from '../data/experience.data';
import { LiveWeather } from '../types/experience.interface';

const NORTHERN_SEASONS: SeasonKind[] = [
  'winter',
  'winter',
  'spring',
  'spring',
  'spring',
  'summer',
  'summer',
  'summer',
  'autumn',
  'autumn',
  'autumn',
  'winter',
];

/** The season of a date: the northern calendar, turned half a year for the southern hemisphere. */
export function seasonOf(date: Date, southern: boolean): SeasonKind {
  return NORTHERN_SEASONS[(date.getMonth() + (southern ? 6 : 0)) % 12];
}

/** The hour of a date as a fraction, 14:30 → 14.5. */
export function hourOf(date: Date): number {
  return date.getHours() + date.getMinutes() / 60;
}

/** Meadow's weather for a WMO weather code from Open-Meteo. */
export function weatherOfCode(code: number, windKmh: number): LiveWeather {
  const wind = Math.min(1.6, Math.max(0.15, windKmh / LIVE_WIND_KMH));
  if (code === 45 || code === 48) return { weather: 'mist', snowing: false, wind, label: 'fog' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { weather: 'rain', snowing: true, wind, label: 'snow' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95)
    return { weather: 'rain', snowing: false, wind, label: code >= 95 ? 'a thunderstorm' : 'rain' };
  return { weather: 'clear', snowing: false, wind, label: code <= 1 ? 'clear skies' : 'clouds' };
}

/** The current weather at a rounded position from Open-Meteo (no key, no cookies), or null when it cannot be read. */
export async function fetchLiveWeather(fetcher: typeof fetch, latitude: number, longitude: number): Promise<LiveWeather | null> {
  const query = new URLSearchParams({
    latitude: latitude.toFixed(1),
    longitude: longitude.toFixed(1),
    current: 'weather_code,wind_speed_10m',
  });
  try {
    const response = await fetcher(`${LIVE_WEATHER_URL}?${query}`);
    if (!response.ok) return null;
    const data = (await response.json()) as { current?: { weather_code?: number; wind_speed_10m?: number } };
    const code = data.current?.weather_code;
    if (typeof code !== 'number') return null;
    return weatherOfCode(code, data.current?.wind_speed_10m ?? 10);
  } catch {
    return null;
  }
}
