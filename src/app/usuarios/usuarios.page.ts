import { Component, OnInit } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { UserService } from '../backend/services/user/user.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
})
export class UsuariosPage implements OnInit {
  [x: string]: any;

  users: Array<UserResponse>
  userBackup: Array<UserResponse>
  delete: boolean;
  isLoading = false;
  unidade: any;
  usuario: string;
  constructor(
    private userService: UserService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
  ) {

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
    // this.users = null
    // this.getUsers()
  }

  ionViewDidEnter() {
  }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
    this.users = null
    this.getUsers();
  }
  async presentAlertConfirm() {
    const alert = await this.alertController.create({
      header: 'Certeza que deseja deletar?',
      buttons: [
        {
          text: 'Ok',
          handler: (data) => {
            this.delete = true;
          }
        }, {
          text: 'Cancelar',
          role: 'cancelar',
          handler: (data) => {
            this.delete = false;
          }
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
  }

  async getUsers() {
    this.isLoading = true;
    this.users = null;

    var response = await this.userService.getUsers(this.unidade);
    this.users = response;

    console.log("this.users", this.users)
    this.userBackup = this.users;
    this.isLoading = false;
  }

  filterList(ev: Event) {
    this.users = this.userBackup
    const val = (<CustomEvent>ev).detail.value

    if (val && val.trim() !== '') {
      this.users = this.users.filter((term) => {
        return term.nome.toLowerCase().indexOf(val.trim().toLowerCase()) > -1;
      });
    }
  }

  editUser(user: UserResponse) {
    let navigationExtras: NavigationExtras = {
      state: { usuario: user }
    }

    this.router.navigate(['usuario'], navigationExtras)
  }

  async deleteUser(user) {
    await this.presentAlertConfirm()

    if (this.delete == true) {
      await this.userService.deleteUser(this.unidade, user)
      await this.presentAlert('Sucesso!', 'Usuário deletado com sucesso.');
      this.getUsers();
    }
  }

  addUser() {
    let navigationExtras: NavigationExtras = {
      state: { usuario: new UserResponse('new') }
    }

    this.router.navigate(['usuario'], navigationExtras)
  }

  async gotoHome() {
    this.router.navigate(['home']);
  }

  async presentAlert(title, body) {
    const alert = await this.alertController.create({
      header: title,
      message: body,
      buttons: ['OK']
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  async logout() {
    await localStorage.removeItem('usuario'); // Remove o usuário do localStorage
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