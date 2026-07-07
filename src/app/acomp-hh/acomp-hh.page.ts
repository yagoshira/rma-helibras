import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { saveAs } from 'file-saver'
import { ModalController } from '@ionic/angular';
import { DatePipe } from '@angular/common';
import { ImportModalPage } from '../import-modal/import-modal.page';
import { ToastController } from '@ionic/angular';
import { interval, Subscription } from 'rxjs';
import { HourlyReportResponse } from '../backend/models/responses/HourlyReportResponse';



@Component({
  selector: 'app-acomp-hh',
  templateUrl: './acomp-hh.page.html',
  styleUrls: ['./acomp-hh.page.scss'],
})
export class AcompHhPage implements OnInit, OnDestroy {

  backupProcessesList: Array<ProcessesResponse>;
  processesList: Array<ProcessesResponse>;
  user: UserResponse;
  private refreshSubscription: Subscription;
  reportData: HourlyReportResponse;
  isLoading = false;
  lastUpdate: Date;

  constructor(
    private controlService: ControlService,
    private router: Router,
    private datePipe: DatePipe,
    private sharedDataService: SharedDataService,
    private alertController: AlertController,
    private loadingCtrl: LoadingController,
    private modalController: ModalController,
    private toastController: ToastController,
    
  ) {
    this.user = this.sharedDataService.getUser();
    
  }

  ngOnInit() {
    this.loadReport();
    this.startAutoRefresh();
  }

  loadReport() {
    this.isLoading = true;
    this.controlService.getHourlyReport().subscribe(
      data => {
        this.reportData = data;
        this.lastUpdate = new Date();
        this.isLoading = false;
      },
      error => {
        this.isLoading = false;
        console.error('Erro ao carregar relatório:', error);
      }
    );
  }

  calculatePercentage(data: { PROGRAMADO: number, REALIZADO: number }): number {
    return data.PROGRAMADO > 0 ? Math.round((data.REALIZADO / data.PROGRAMADO) * 100) : 0;
  }

  calculateTotalPercentage(locationData: { VENDAS: any, MRO: any }): number {
    const totalProgramado = locationData.VENDAS.PROGRAMADO + locationData.MRO.PROGRAMADO;
    const totalRealizado = locationData.VENDAS.REALIZADO + locationData.MRO.REALIZADO;
    return totalProgramado > 0 ? Math.round((totalRealizado / totalProgramado) * 100) : 0;
  }

  ngOnDestroy() {
    this.stopAutoRefresh();
  }

  startAutoRefresh() {
    this.refreshSubscription = interval(5 * 60 * 1000) // 5 minutos
      .subscribe(() => {
        this.loadReport();
      });
  }

  stopAutoRefresh() {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

    // Função para o pull-to-refresh
    handleRefresh(event: any) {
      this.isLoading = true;
      this.controlService.getHourlyReport().subscribe({
        next: (data) => {
          this.reportData = data;
          this.lastUpdate = new Date();
          this.isLoading = false;
          event.target.complete();
          
          // Reinicia o auto-refresh após atualização manual
          this.stopAutoRefresh();
          this.startAutoRefresh();
        },
        error: (err) => {
          console.error('Erro ao atualizar:', err);
          this.isLoading = false;
          event.target.complete();
        }
      });
    }

    async gotoProcessos() {
      this.router.navigate(['processos']);
    }

    async presentAlert(title, body) {
      const alert = await this.alertController.create({
        header: title,
        message: body,
        buttons: ['OK'],
      });
  
      await alert.present();
  
      const { role } = await alert.onDidDismiss();
    }

}
