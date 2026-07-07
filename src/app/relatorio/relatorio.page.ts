import { UserResponse } from '../backend/models/responses/UserResponse';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ControlService } from '../backend/services/control/control.service';
import { AlertController } from '@ionic/angular';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { NavigationExtras, ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-relatorio',
  templateUrl: './relatorio.page.html',
  styleUrls: ['./relatorio.page.scss'],
})
export class RelatorioPage implements OnInit {

  constructor(
    private controlService: ControlService,
    private alertController: AlertController,
    private sharedDataService: SharedDataService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
  )  
    { 
    this.user = this.sharedDataService.getUser()
  }

    usuario: String;
    user: UserResponse;


  async ngOnInit() {
      this.usuario = this.sharedDataService.getUser()['nome']
  }


    goBack() {
      let navigationExtra: NavigationExtras = {
        replaceUrl: true
      }
      this.router.navigate(['processos'], navigationExtra)
    }

}