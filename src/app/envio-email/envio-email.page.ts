import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Email } from '../backend/models/responses/Email';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';

@Component({
  selector: 'app-envio-email',
  templateUrl: './envio-email.page.html',
  styleUrls: ['./envio-email.page.scss'],
})
export class EnvioEmailPage implements OnInit {
  data: any
  email: any
  insertEmail: any
  emailBackup: Array<Email>
  user: UserResponse
  unidade: any;
  emailType: any;
  isFinishEmail: boolean = false;
  isHHEmail: boolean = false;
  constructor(
    private alertController: AlertController,
    private sharedDataService: SharedDataService,
    private controlService: ControlService,
    private route: ActivatedRoute,
    private router: Router
  ) {

    this.route.queryParams.subscribe(params => {
      let getNav = this.router.getCurrentNavigation();
      if (getNav.extras.state) {
        this.data = 0
      }
    });
    this.user = this.sharedDataService.getUser();
    this.emailType = 'todos';
  }

  ngOnInit() {
   }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
  }

  ionViewDidEnter() {
      this.getEmailAll()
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


  async getEmailAll() {
    this.email = await this.controlService.getEmailAll(this.unidade);
    this.emailBackup = this.email;
  }


  async cadEmail() {
    if (this.insertEmail == null || this.insertEmail === '') {
      alert('Insira um email válido');
      return; 
    }
      // Cadastro para e-mails de todos os processos
      var response = await this.controlService.cadEmailAll(this.unidade, this.insertEmail);
      this.presentAlert('Sucesso!', 'Email cadastrado com sucesso, o destinatário receberá um relatório diario sobre os processos.');
      
      if (response == 'EXIST') {
        this.presentAlert('AVISO!', 'Email já cadastrado!');
      } else {
        this.getEmailAll();
    }
  }


  async deleteEmail(id) {
        await this.controlService.deleteEmail(id); // Passando '' para remessa
        this.presentAlert('SUCESSO!', 'O email foi removido com sucesso!');
        this.getEmailAll();
    }
  

  gotoProcessos() {
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['processos'], navigationExtras);
  }


  onEmailTypeChange(selectedValue: string) {
    if (selectedValue === 'todos') {
      this.getEmailAll()
    } 
  }
}



