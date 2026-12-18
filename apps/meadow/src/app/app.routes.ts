import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  { path: '', loadChildren: () => import('@meadow-pages/experience/shell').then((m) => m.EXPERIENCE_ROUTES) },
  { path: '**', redirectTo: '' },
];
