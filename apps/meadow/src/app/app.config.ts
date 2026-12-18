import { ApplicationConfig } from '@angular/core';
import { provideMeadowCore } from '@meadow-pages/shared/app-core';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideMeadowCore({ routes: appRoutes })],
};
