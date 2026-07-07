import { LocationStrategy } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { UserRequest } from '../backend/models/requests/UserRequest';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { UserService } from '../backend/services/user/user.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  username: string; // Alterado para tipo primitivo
  password: string; // Alterado para tipo primitivo
  loginStep: string; // Alterado para tipo primitivo
  newPassword: string; // Alterado para tipo primitivo
  unidade = 'helibras';

  constructor(
    private userService: UserService,
    private alertController: AlertController,
    private router: Router,
    private sharedDataService: SharedDataService,
    private location: LocationStrategy,
    private toastController: ToastController,
  ) {
    history.pushState(null, null, window.location.href);
    this.location.onPopState(() => {
      history.pushState(null, null, window.location.href);
    });
    this.loginStep = 'Login';
  }

  async ngOnInit() {
  }

  ionViewWillEnter() {
    // this.startAnimation();
    this.unidade = localStorage.getItem('unidade') || this.unidade; // Usa valor padrão se não encontrar
  }

  async presentAlert(title: string, body: string) {
    const alert = await this.alertController.create({
      header: title,
      message: body,
      buttons: ['OK']
    });
    await alert.present();
  }

  async login() {
    var userRequest = new UserRequest(this.username, this.password);
    var response = await this.userService.getUser(this.unidade, userRequest);
  
    if (response == null) {
      await this.presentAlert('AVISO!', 'Usuário não existe.');
      this.username = null;
      this.password = null;
    } else if (response.status == 'PW_ERROR') {
      await this.presentAlert('ERRO!', 'Senha incorreta!');
      this.password = null;
    } else if (response.trocarSenha == true) {
      await this.presentAlert('AVISO!', 'Primeiro acesso, troque sua senha a seguir.');
      this.loginStep = 'Password';
      this.password = null;
    } else {
      this.username = null;
      this.password = null;
  
      console.log('response de login: ', response);
      
      // Armazena o usuário no localStorage
      await localStorage.setItem('usuario', JSON.stringify(response)); // Armazena o usuário no localStorage
      await localStorage.setItem('unidade', 'helibras');
      this.sharedDataService.setUser(response);
      // Navega para a página correta
      if (response.idCargo == 1) {
        this.router.navigate(['processos']);
      } else {
        this.router.navigate(['home']);
      }
  
      console.log('Usuário armazenado: ', localStorage.getItem('usuario'));
    }
  }

  async updatePassword() {
    const userRequest = new UserRequest(this.username, this.newPassword);
    try {
      const response = await this.userService.updatePassword(this.unidade, userRequest);
      if (response === 'ok') {
        await this.presentAlert('Sucesso!', 'Senha alterada! Acesse com sua nova senha.');
        this.newPassword = '';
        this.loginStep = 'Login';
        this.router.navigate(['login']);
      } else {
        console.error('Erro ao atualizar senha:', response);
      }
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      await this.presentAlert('Erro', 'Ocorreu um erro ao atualizar a senha. Por favor, tente novamente.');
    }
  }

  async gotoUnidade() {
    this.router.navigate(['unidade']);
  }

  startAnimation() {
    const logo = document.getElementById('logo-container');
    const loginCard = document.getElementById('login-card');

    // Inicia a animação do logo
    logo.style.opacity = '1';

    // Mostra o card de login após o atraso da animação
    setTimeout(() => {
      loginCard.style.opacity = '1';
    }, 1000); // Aguarda 1.5 segundos para o login-card aparecer
  }
}
