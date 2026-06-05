import { Routes } from '@angular/router';

export const PREFERITS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./preferits.component').then(m => m.PreferitsComponent)
  }
];
