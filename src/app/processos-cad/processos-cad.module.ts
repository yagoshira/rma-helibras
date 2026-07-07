import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProcessosCadPageRoutingModule } from './processos-cad-routing.module';

import { ProcessosCadPage } from './processos-cad.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProcessosCadPageRoutingModule
  ],
  declarations: [ProcessosCadPage]
})
export class ProcessosCadPageModule {}
