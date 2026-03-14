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
        this.data = getNav.extras.state.remessa;
      }
    });
    this.user = this.sharedDataService.getUser();
  }

  ngOnInit() {
   }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
  }

  ionViewDidEnter() {
    if(this.data != 0){
      this.getEmail()
    } else {
      this.getEmailAll()
    }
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

  async getEmail() {
    this.email = await this.controlService.getEmail(this.unidade, this.data);
    this.emailBackup = this.email;
  }
  async getEmailAll() {
    this.email = await this.controlService.getEmailAll(this.unidade);
    this.emailBackup = this.email;
  }
  async getEmailAllFinish() {
    this.email = await this.controlService.getEmailFinish(this.unidade);
    this.emailBackup = this.email;
  }
  async getEmailHH() {
    this.email = await this.controlService.getEmailHH(this.unidade);
    this.emailBackup = this.email;
  }

  async cadEmail() {
    if (this.insertEmail == null || this.insertEmail === '') {
      alert('Insira um email válido');
      return; 
    }
  
    if (this.data != 0) {
      // Cadastro para um processo específico
      var response = await this.controlService.cadEmail(this.unidade, this.data, this.insertEmail);
      this.presentAlert('Sucesso!', 'Email cadastrado com sucesso, o destinatário receberá um email sempre que esse processo for atualizado.');
      
      if (response == 'EXIST') {
        this.presentAlert('AVISO!', 'Email já cadastrado!');
      } else {
        this.getEmail();
      }
    } else if (this.data === 0 && this.isFinishEmail === true) {
      // Cadastro para e-mails de processos concluídos
      var response = await this.controlService.cadEmailFinish(this.unidade, this.insertEmail);
      this.presentAlert('Sucesso!', 'Email cadastrado com sucesso, o destinatário receberá um email sempre que um processo for concluído.');
      
      if (response == 'EXIST') {
        this.presentAlert('AVISO!', 'Email já cadastrado!');
      } else {
        this.getEmailAllFinish();
      }
    } else if (this.data === 0 && this.isHHEmail === true) {
      // Cadastro para e-mails de relatorio h/h
      var response = await this.controlService.cadEmailHH(this.unidade, this.insertEmail);
      this.presentAlert('Sucesso!', 'Email cadastrado com sucesso, o destinatário receberá um email com o relatório H/H.');
      
      if (response == 'EXIST') {
        this.presentAlert('AVISO!', 'Email já cadastrado!');
      } else {
        this.getEmailHH();
      }
    } else if (this.data === 0 && this.isFinishEmail === false && this.isHHEmail == false)  {
      // Cadastro para e-mails de todos os processos
      var response = await this.controlService.cadEmailAll(this.unidade, this.insertEmail);
      this.presentAlert('Sucesso!', 'Email cadastrado com sucesso, o destinatário receberá uma atualização sempre que um processo for atualizado.');
      
      if (response == 'EXIST') {
        this.presentAlert('AVISO!', 'Email já cadastrado!');
      } else {
        this.getEmailAll();
      }
    }
  }


  async deleteEmail(id) {
    if (this.data != 0) {
        await this.controlService.deleteEmail(this.unidade, id, this.data); // Passando all_process como this.data
        this.presentAlert('SUCESSO!', 'O email foi removido com sucesso!');
        this.getEmail();
    } else {
        await this.controlService.deleteEmail(this.unidade, id, ''); // Passando '' para remessa
        this.presentAlert('SUCESSO!', 'O email foi removido com sucesso!');
        this.getEmailAll();
    }
}

  gotoProcessos() {
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['processos'], navigationExtras);
  }

  // onCheckboxChange(event: any) {
  //   const isChecked = event.detail.checked;
  //   console.log('Checkbox está marcado:', isChecked); // Verifica o estado do checkbox

  //   if (isChecked) {
  //     this.getEmailAllFinish(); // Chama a função para emails concluídos
  //   } else {
  //     this.getEmailAll(); // Chama a função para todos os emails
  //   }
  // }


  onEmailTypeChange(selectedValue: string) {
    if (selectedValue === 'concluidos') {
      this.isFinishEmail = true;
      this.getEmailAllFinish()
    } else {
      this.isFinishEmail = false;
    }
    if (selectedValue === 'relatorio') {
      this.isHHEmail = true;
      this.getEmailHH()
    } else {
      this.isHHEmail = false
    } 
    if (selectedValue === 'todos') {
      this.getEmailAll()
    } 
    // console.log("isFinishEmail:", this.isFinishEmail); 
    // console.log("isHHEmail:", this.isHHEmail); 
  }
}



