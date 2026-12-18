import { EnvironmentProviders, makeEnvironmentProviders, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideTectra } from '@tectra-ng/core/config';
import { provideTxIcons, TX_ICONS } from '@tectra-ng/icons';
import { MEADOW_PRESET } from '../data/meadow-theme.data';
import { MeadowCoreConfig } from '../types/meadow-core.interface';

export function provideMeadowCore(config: MeadowCoreConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideBrowserGlobalErrorListeners(),
    provideRouter(config.routes),
    provideTectra({ preset: MEADOW_PRESET, mode: 'dark', ripple: true }),
    provideTxIcons(TX_ICONS),
  ]);
}
