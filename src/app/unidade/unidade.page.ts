import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SharedDataService } from '../backend/services/shared/shared-data.service';

@Component({
  selector: 'app-unidade',
  templateUrl: './unidade.page.html',
  styleUrls: ['./unidade.page.scss'],
})
export class UnidadePage implements OnInit {

  sites = [
    { "unidade": "helibras", "nome": "Helibras", "src": "./assets/img/ceva_atibaia.png" },
  ]

  constructor(
    private sharedDataService: SharedDataService,
    private router: Router,
    private http: HttpClient,

  ) {

  }

  ngOnInit() {

  }

  async goToLogin(unidade: any) {
    await localStorage.setItem('unidade', unidade);
    console.log('Unidade selecionada: ', localStorage.getItem('unidade'))
    // var unidadeLocal = localStorage.getItem('unidade');
    // this.sharedDataService.setUnit(localStorage.getItem('unidade'))
    this.router.navigate(['login'])
  }

}

