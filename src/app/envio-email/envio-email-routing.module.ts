import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EnvioEmailPage } from './envio-email.page';

const routes: Routes = [
  {
    path: '',
    component: EnvioEmailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EnvioEmailPageRoutingModule {}
