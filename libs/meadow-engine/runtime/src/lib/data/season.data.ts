import { SeasonKind } from '@meadow-engine/core';
import { SeasonLook } from '../types/runtime.interface';

export const SEASONS: Record<SeasonKind, SeasonLook> = {
  spring: {
    grass: [1, 1, 1],
    snow: 0,
    crown: '#ffc9d6',
    crownMix: 0.55,
    crownVisible: true,
    foliage: ['#ffffff'],
    foliageMix: 0,
    flowers: 1,
    falling: '#ffd2d0',
    bare: false,
  },
  summer: {
    grass: [0.86, 1.06, 0.8],
    snow: 0,
    crown: '#5f9a3c',
    crownMix: 0.95,
    crownVisible: true,
    foliage: ['#4f8f36', '#5c9a3a'],
    foliageMix: 0.4,
    flowers: 0.85,
    falling: null,
    bare: false,
  },
  autumn: {
    grass: [1.32, 0.98, 0.5],
    snow: 0,
    crown: '#e88a3a',
    crownMix: 0.95,
    crownVisible: true,
    foliage: ['#e07b2f', '#c9452b', '#e3b23c', '#d9662a'],
    foliageMix: 0.85,
    flowers: 0.25,
    falling: '#e6892f',
    bare: false,
  },
  winter: {
    grass: [0.78, 0.86, 0.95],
    snow: 1,
    crown: '#ffffff',
    crownMix: 0,
    crownVisible: false,
    foliage: ['#ffffff'],
    foliageMix: 0,
    flowers: 0,
    falling: null,
    bare: true,
  },
};
export const DECIDUOUS = ['common', 'twisted', 'bushes'];
