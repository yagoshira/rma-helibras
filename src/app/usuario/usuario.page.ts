import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { UserCreateRequest } from '../backend/models/requests/UserCreateRequest';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { UserService } from '../backend/services/user/user.service';
import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.page.html',
  styleUrls: ['./usuario.page.scss'],
})
export class UsuarioPage implements OnInit {
  [x: string]: any;
  type: string
  user: UserResponse
  name: string
  username: string
  password: string
  cargo: number
  unidade: any;
  usuario: string;
  constructor(private activatedRoute: ActivatedRoute,
              private router: Router, 
              private userService: UserService,
              private alertController: AlertController,
              private toastController: ToastController,) {
    this.activatedRoute.queryParams.subscribe((params) => {
      if (this.router.getCurrentNavigation().extras.state) {
        this.user = this.router.getCurrentNavigation().extras.state.usuario;
      }
    });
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
    this.unidade = localStorage.getItem('unidade');
    if (this.user.status == 'new') {
      this.type = 'new'
    } else {
      this.type = 'edit'
      this.username = this.user.usuario
      this.name = this.user.nome
      this.cargo = this.user.idCargo
      this.do_picking = this.user.doPicking 
    }
  }

  async addUser() {
    var userRequest = new UserCreateRequest(this.username, this.password, this.cargo, this.name, this.do_picking, this.foto);
    var response = await this.userService.addUser(this.unidade, userRequest);

    if (response === 'ok') {
        await this.presentAlert('Sucesso!', 'Usuário criado com sucesso.');
        let navigationExtras: NavigationExtras = { replaceUrl: true };
        this.router.navigate(['usuarios'], navigationExtras);
    } else if (response === 'Erro: Usuário já existe.') {
        await this.presentAlert('Erro', 'Usuário já existe. Por favor, escolha outro nome de usuário.');
    } else {
        await this.presentAlert('Erro', 'Erro ao criar usuário. Por favor, contate o administrador.');
    }
}

async updateUser() {
  console.log(this.do_picking)
    var userRequest = new UserCreateRequest(this.username, this.password, this.cargo, this.name, this.do_picking, this.foto);
    var response = await this.userService.updateUser(this.unidade, userRequest);

    if (response === 'ok') {
        await this.presentAlert('Sucesso', 'Dados alterados com sucesso.');
        let navigationExtras: NavigationExtras = { replaceUrl: true };
        this.router.navigate(['usuarios'], navigationExtras);
    }
}

// Função para converter a imagem para base64
onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            this.foto = reader.result as string;
        };
        reader.readAsDataURL(file);
    }
}

onTogglePicking() {
  console.log('Faz Picking:', this.do_picking); // Apenas para testar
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
