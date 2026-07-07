import { Component } from '@angular/core';
import { NavigationExtras, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage {
  [x: string]: any;

  usuario: string;
  sites = [
    { "modulo": "Processos", "nome": "Controle Processos", "id": "processos" },
    { "modulo": "Gerência", "nome": "Gerenciar Usuários", "id": "usuarios" },
    // { "modulo": "Gerência", "nome": "Gerenciar Dimensões", "id": "dimensoes" },
  ]

  constructor(
    private router: Router,
    private toastController: ToastController,
  ) { }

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

  goToModulo(acao: any) {
    this.router.navigate([acao])
  }

  goToUsuarios() {
    this.router.navigate(['usuarios'])
  }

  async logout() {    
    await localStorage.removeItem('usuario'); // Remove o usuário do localStorage
    let navigationExtras: NavigationExtras = {
      replaceUrl: true
    }
    this.router.navigate(['login'], navigationExtras)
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
