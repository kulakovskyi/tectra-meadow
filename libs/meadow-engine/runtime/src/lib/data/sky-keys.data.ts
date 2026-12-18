import { SkyKey } from '@meadow-engine/core';

const NIGHT: Omit<SkyKey, 'hour'> = {
  zenith: '#050a1e',
  horizon: '#17244c',
  sun: '#7f93d8',
  ambient: '#1b2547',
  grassRoot: '#0c1913',
  grassTip: '#2b4a3c',
};

export const SKY_KEYS: SkyKey[] = [
  { hour: 0, ...NIGHT },
  { hour: 4.8, zenith: '#16204a', horizon: '#4e4878', sun: '#ff9a7a', ambient: '#2e3056', grassRoot: '#15241a', grassTip: '#3e5f40' },
  { hour: 6.4, zenith: '#5a76c0', horizon: '#ffb48c', sun: '#ffc29a', ambient: '#7a7894', grassRoot: '#26401e', grassTip: '#8fb060' },
  { hour: 9, zenith: '#4b8be0', horizon: '#cfe6ff', sun: '#fff2dc', ambient: '#9fb8d4', grassRoot: '#2c4b1c', grassTip: '#a6c95e' },
  { hour: 13, zenith: '#3d80dc', horizon: '#c9e4ff', sun: '#fffaf0', ambient: '#aac2da', grassRoot: '#2e4f1c', grassTip: '#b2d266' },
  { hour: 16.4, zenith: '#5a8fd6', horizon: '#ece0c4', sun: '#ffe0ac', ambient: '#a6b0bc', grassRoot: '#2d4b1c', grassTip: '#a4c95c' },
  { hour: 17.9, zenith: '#6a84c8', horizon: '#ffc07e', sun: '#ffac5e', ambient: '#9a8d98', grassRoot: '#2c461b', grassTip: '#a9c35a' },
  { hour: 19.2, zenith: '#3b3e7e', horizon: '#ff8a68', sun: '#ff7444', ambient: '#685874', grassRoot: '#26341a', grassTip: '#a08f4c' },
  { hour: 20.2, zenith: '#1b2350', horizon: '#7a4e78', sun: '#c8687a', ambient: '#38385c', grassRoot: '#182217', grassTip: '#566246' },
  { hour: 21.4, ...NIGHT },
  { hour: 24, ...NIGHT },
];

export const PHASES: [number, string][] = [
  [4.5, 'Night'],
  [6.2, 'Dawn'],
  [10.5, 'Morning'],
  [14.5, 'Noon'],
  [17.2, 'Afternoon'],
  [18.8, 'Golden hour'],
  [19.8, 'Sunset'],
  [20.9, 'Dusk'],
  [24, 'Night'],
];
