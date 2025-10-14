import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'categoria-list',
    pathMatch: 'full',
  },
  {
    path: 'folder/:id',
    loadComponent: () =>
      import('./folder/folder.page').then((m) => m.FolderPage),
  },
  {
    path: 'demo',
    loadComponent: () => import('./demo/demo.page').then( m => m.DemoPage)
  },
  // Rutas de Categorías
  {
    path: 'categoria-list',
    loadComponent: () => import('./pages/categorias/categoria-list/categoria-list.page').then( m => m.CategoriaListPage)
  },
  {
    path: 'categoria-form',
    loadComponent: () => import('./pages/categorias/categoria-form/categoria-form.page').then( m => m.CategoriaFormPage)
  },
  {
    path: 'categoria-form/:id',
    loadComponent: () => import('./pages/categorias/categoria-form/categoria-form.page').then( m => m.CategoriaFormPage)
  },
  {
    path: 'categoria-detail/:id',
    loadComponent: () => import('./pages/categorias/categoria-detail/categoria-detail.page').then( m => m.CategoriaDetailPage)
  },
  // Rutas de Productos
  {
    path: 'producto-list',
    loadComponent: () => import('./pages/productos/producto-list/producto-list.page').then( m => m.ProductoListPage)
  },
  {
    path: 'producto-form',
    loadComponent: () => import('./pages/productos/producto-form/producto-form.page').then( m => m.ProductoFormPage)
  },
  {
    path: 'producto-form/:id',
    loadComponent: () => import('./pages/productos/producto-form/producto-form.page').then( m => m.ProductoFormPage)
  },
  {
    path: 'producto-detail/:id',
    loadComponent: () => import('./pages/productos/producto-detail/producto-detail.page').then( m => m.ProductoDetailPage)
  },
];
