import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EnvioEmailPageRoutingModule } from './envio-email-routing.module';

import { EnvioEmailPage } from './envio-email.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EnvioEmailPageRoutingModule
  ],
  declarations: [EnvioEmailPage]
})
export class EnvioEmailPageModule {}
