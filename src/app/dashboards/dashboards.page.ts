import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { saveAs } from 'file-saver'
import { ModalController } from '@ionic/angular';
import { ImportModalPage } from '../import-modal/import-modal.page';
import { ToastController } from '@ionic/angular';


@Component({
  selector: 'app-dashboards',
  templateUrl: './dashboards.page.html',
  styleUrls: ['./dashboards.page.scss'],
})
export class DashboardsPage implements OnInit {

  backupProcessesList: Array<ProcessesResponse>;
  processesList: Array<ProcessesResponse>;
  user: UserResponse;
  loading: any = null;
  delete: boolean;
  enviar: boolean;
  isLoading = false;
  unidade: any;
  local: string;
  prioridade: any;
  resultCounts: any ={};
  segment: any;
  usuario: string;
  selectedDashboard = 'dashboard1'; // dashboard padrão

  constructor(
    private controlService: ControlService,
    private router: Router,
    private sharedDataService: SharedDataService,
    private alertController: AlertController,
    private loadingCtrl: LoadingController,
    private modalController: ModalController,
    private toastController: ToastController,
  ) {
    this.user = this.sharedDataService.getUser();
  }

  ngOnInit() {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
      this.usuario = JSON.parse(usuarioString);
      console.log('Usuário recuperado:', this.usuario);
    } else {
      console.log('Nenhum usuário encontrado.');
    }
    if (this.usuario == undefined) {
      this.notLogged();
      return
    }
  }

  async gotoProcessos() {
    this.router.navigate(['processos']);
  }

  async gotoHH() {
    this.router.navigate(['acomp-hh']);
  }

  logout() {
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['login'], navigationExtras);
  }

  async notLogged() {
    const toast = await this.toastController.create({
      message: 'Você não está logado, realize o login novamente.',
      duration: 3000,
      position: 'bottom'
    });
    toast.present();
    this.logout();
  }

  
}
