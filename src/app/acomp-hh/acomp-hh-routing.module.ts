import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AcompHhPage } from './acomp-hh.page';

const routes: Routes = [
  {
    path: '',
    component: AcompHhPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AcompHhPageRoutingModule {}
