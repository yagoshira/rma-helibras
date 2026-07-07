import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProcessosCadPage } from './processos-cad.page';

const routes: Routes = [
  {
    path: '',
    component: ProcessosCadPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProcessosCadPageRoutingModule {}
