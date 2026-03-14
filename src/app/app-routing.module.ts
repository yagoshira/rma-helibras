import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'usuarios',
    loadChildren: () => import('./usuarios/usuarios.module').then( m => m.UsuariosPageModule)
  },
  {
    path: 'usuario',
    loadChildren: () => import('./usuario/usuario.module').then( m => m.UsuarioPageModule)
  },
  {
    path: 'processos',
    loadChildren: () => import('./processos/processos.module').then( m => m.ProcessosPageModule)
  },
  {
    path: 'status',
    loadChildren: () => import('./status/status.module').then( m => m.StatusPageModule)
  },
  {
    path: 'unidade',
    loadChildren: () => import('./unidade/unidade.module').then( m => m.UnidadePageModule)
  },
  {
    path: 'envio-email',
    loadChildren: () => import('./envio-email/envio-email.module').then( m => m.EnvioEmailPageModule)
  },
  {
    path: 'processos-cad',
    loadChildren: () => import('./processos-cad/processos-cad.module').then( m => m.ProcessosCadPageModule)
  },
  {
    path: 'import-modal',
    loadChildren: () => import('./import-modal/import-modal.module').then( m => m.ImportModalPageModule)
  },  {
    path: 'dashboards',
    loadChildren: () => import('./dashboards/dashboards.module').then( m => m.DashboardsPageModule)
  },
  {
    path: 'picking',
    loadChildren: () => import('./picking/picking.module').then( m => m.PickingPageModule)
  },
  {
    path: 'acomp-hh',
    loadChildren: () => import('./acomp-hh/acomp-hh.module').then( m => m.AcompHhPageModule)
  },


];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
