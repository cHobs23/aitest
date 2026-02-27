import { Routes } from '@angular/router';
import { SimulatorPage } from './pages/simulator/simulator';

export const routes: Routes = [
  { path: '', redirectTo: 'simulator', pathMatch: 'full' },
  { path: 'simulator', component: SimulatorPage },
];
