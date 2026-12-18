import { Routes } from '@angular/router';

export const EXPERIENCE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../modules/experience-layout/experience-layout.component').then((m) => m.ExperienceLayoutComponent),
  },
];
