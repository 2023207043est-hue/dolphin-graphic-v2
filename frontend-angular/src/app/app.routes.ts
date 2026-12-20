import { Routes } from '@angular/router';
import { adminGuard, clienteGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('../pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'productos', loadComponent: () => import('../pages/catalog/catalog.component').then(m => m.CatalogComponent) },
  { path: 'cotizar', loadComponent: () => import('../pages/quote/quote.component').then(m => m.QuoteComponent) },
  { path: 'envios', loadComponent: () => import('../pages/shipping/shipping.component').then(m => m.ShippingComponent) },
  { path: 'seguimiento', loadComponent: () => import('../pages/track/track.component').then(m => m.TrackComponent) },
  { path: 'contacto', loadComponent: () => import('../pages/contact/contact.component').then(m => m.ContactComponent) },
  { path: 'login', loadComponent: () => import('../pages/login/login.component').then(m => m.LoginComponent) },
  {
    path: 'cuenta',
    canActivate: [clienteGuard],
    loadComponent: () => import('../pages/account/account.component').then(m => m.AccountComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('../pages/account/account.component').then(m => m.AccountComponent),
    data: { admin: true }
  },
  { path: '**', redirectTo: '' }
];
