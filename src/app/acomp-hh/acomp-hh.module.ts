import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common'; // E esta também

import { IonicModule } from '@ionic/angular';

import { AcompHhPageRoutingModule } from './acomp-hh-routing.module';

import { AcompHhPage } from './acomp-hh.page';

@NgModule({
  imports: [
    CommonModule,  // Já contém os pipes comuns (mas precisamos declarar para lazy loading)
    FormsModule,
    IonicModule,
    AcompHhPageRoutingModule
  ],
  declarations: [AcompHhPage],
  providers: [DatePipe]  // ← Adicione esta linha
})
export class AcompHhPageModule {}
