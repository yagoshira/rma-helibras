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
  selector: 'app-picking',
  templateUrl: './picking.page.html',
  styleUrls: ['./picking.page.scss'],
})
export class PickingPage implements OnInit {

  get tiposFaturadoOk(): string[] {
  return this.tipos.filter(t => t !== 'OS');
}
  user: UserResponse;
  listaHorarios: any[] = [];
  showMetaInput = false;
  vendasProgramado: number = 0;
  vendasRealizado: number = 0;
  mroProgramado: number = 0;
  mroRealizado: number = 0;
  aogProgramado: number = 0;
aogRealizado: number = 0;
planejadoProgramado: number = 0;
planejadoRealizado: number = 0;
  novaMeta: number = 0;
  private senhaCorreta = "@cev4admin!"; // Senha fixa para o ADM
  pickingData: any[] = [];
  totalProgramado: number = 0;
  totalRealizado: number = 0;
  dataSelecionada: string;
  private intervalId: any;
  totalConcluidos: number = 0;
  // Adicione estas propriedades na sua classe
osProgramado: number = 0;
osRealizado: number = 0;
mroConcluidos: number = 0;
vendasConcluidos: number = 0;
osConcluidos: number = 0;

programadosData: any[] = [];
pickingOkData: any[] = [];
concluidosData: any[] = [];

  unidadeSelecionada: string = '';
    tipos: string[] = ['VENDAS', 'MRO', 'OS'];

    vendasMroTipos: any[] = []; // VENDAS, MRO
osData: any = { programado: 0, realizado: 0, concluidos: 0 };
totalData: any = { programado: 0, realizado: 0, concluidos: 0 };

// Adicione estas propriedades
// Propriedades
faturadoVendas: number = 0;
faturadoMRO: number = 0;
meta: number = 0;
faturadoData: any[] = [];

  // Resumos
  resumoProgramado: any[] = [];
  resumoPickingOk: any[] = [];
  resumoFaturadoOk: any[] = [];
  resumoConcluidos: any[] = [];

  // Totais
  totalPickingOk: number = 0;
  totalFaturadoOk: number = 0;
  horariosFixos = [
    "07:00-08:00", "08:00-09:00", "09:00-10:00", "10:00-11:00", "11:00-12:00",
    "12:00-13:00", "13:00-14:00", "14:00-15:00", "15:00-16:00",
    "16:00-17:00", "17:00-18:00", "18:00-19:00", "19:00-20:00",
    "20:00-21:00", "21:00-22:00"
  ];

    lastUpdate: Date;
  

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

  async ngOnInit() {
    this.startInterval();
   await this.atualizarDados()
  }

  startInterval() {
    // Chama a função em 10 min 
    this.intervalId = setInterval(() => {
      this.atualizarDados();
    }, 600000  );
    console.log('chamou a funcao')
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

  async gotoProcessos() {
    this.router.navigate(['processos']);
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

  async presentAlert(title, body) {
    const alert = await this.alertController.create({
      header: title,
      message: body,
      buttons: ['OK'],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }


  // Função para atualizar a data de visualização
  onDateChange(event) {
    this.dataSelecionada = event.target.value;
  }

  async solicitarSenha() {
    const alert = await this.alertController.create({
      header: "Autenticação",
      message: "Digite a senha de administrador",
      inputs: [
        {
          name: "password",
          type: "password",
          placeholder: "Senha"
        }
      ],
      buttons: [
        {
          text: "Cancelar",
          role: "cancel"
        },
        {
          text: "Confirmar",
          handler: (data) => this.validarSenha(data.password)
        }
      ]
    });

    await alert.present();
  }

  validarSenha(senha: string) {
    if (senha === this.senhaCorreta) {
      this.showMetaInput = true;
    } else {
      this.presentAlert("Erro", "Senha incorreta.");
    }
  }

  salvarMeta() {
    if (!this.novaMeta || this.novaMeta <= 0) {
      this.presentAlert("Erro", "Insira uma meta válida.");
      return;
    }

    this.controlService.setPickingMeta(this.novaMeta).subscribe(
      (response: any) => {
        if (response.success) {
          this.presentAlert("Sucesso", "Meta cadastrada com sucesso!");
          this.showMetaInput = false;
        } else {
          this.presentAlert("Erro", response.message);
        }
      },
      (error) => {
        this.presentAlert("Erro", "Falha ao salvar meta.");
      }
    );
  }

  // Funções para buscar dados (SIMPLIFICADAS - sem conversão necessária)
  getProgramadoForHour(horario: string, tipo: string): number {
    const dados = this.unidadeSelecionada
      ? this.programadosData.filter(d => 
          d.horario === horario && 
          d.unidade === this.unidadeSelecionada &&
          d.tipo === tipo
        )
      : this.programadosData.filter(d => 
          d.horario === horario && 
          d.tipo === tipo
        );
    
    return dados.reduce((acc, cur) => acc + (cur.programado || 0), 0);
  }

  getPickingOkForHour(horario: string, tipo: string): number {
    const dados = this.unidadeSelecionada
      ? this.pickingOkData.filter(d => 
          d.horario === horario && 
          d.unidade === this.unidadeSelecionada &&
          d.tipo === tipo
        )
      : this.pickingOkData.filter(d => 
          d.horario === horario && 
          d.tipo === tipo
        );
    
    return dados.reduce((acc, cur) => acc + (cur.realizado || 0), 0);
  }

getFaturadoForHour(horario: string, tipo: string): number {
    if (tipo === 'OS') return 0;
    
    const dados = this.unidadeSelecionada
      ? this.faturadoData.filter(d => {
          console.log('Comparando:', d.horario, 'com', horario, 'e', d.tipo, 'com', tipo);
          return d.horario === horario && 
                 d.unidade === this.unidadeSelecionada &&
                 d.tipo === tipo;
        })
      : this.faturadoData.filter(d => {
          console.log('Comparando:', d.horario, 'com', horario, 'e', d.tipo, 'com', tipo);
          return d.horario === horario && 
                 d.tipo === tipo;
        });

    return dados.reduce((acc, cur) => acc + (cur.faturado || 0), 0);
}

  getConcluidosForHour(horario: string, tipo: string): number {
    const dados = this.unidadeSelecionada
      ? this.concluidosData.filter(d => 
          d.horario === horario && 
          d.unidade === this.unidadeSelecionada &&
          d.tipo === tipo
        )
      : this.concluidosData.filter(d => 
          d.horario === horario && 
          d.tipo === tipo
        );
    
    return dados.reduce((acc, cur) => acc + (cur.concluidos || 0), 0);
  }

  // Funções de percentual (mantidas iguais)
  getPercentualVendas(): string {
    if (this.vendasProgramado === 0) return '0%';
    return ((this.vendasRealizado / this.vendasProgramado) * 100).toFixed(0) + '%';
  }

  getPercentualMRO(): string {
    if (this.mroProgramado === 0) return '0%';
    return ((this.mroRealizado / this.mroProgramado) * 100).toFixed(0) + '%';
  }

  getPercentualOS(): string {
    if (this.osProgramado === 0) return '0%';
    return ((this.osRealizado / this.osProgramado) * 100).toFixed(0) + '%';
  }

  getPercentualTotal(): string {
    if (this.totalProgramado === 0) return '0%';
    return ((this.totalRealizado / this.totalProgramado) * 100).toFixed(0) + '%';
  }

  // Carregar dados
  loadPickingData(data: string, unidade?: string) {
    this.controlService.getPickingData(data, unidade || '').subscribe(
      (response) => {
        this.programadosData = response.programados || [];
        this.pickingOkData = response.picking_ok || [];
        this.faturadoData = response.faturado || [];
        this.concluidosData = response.concluidos || [];
        
        // Dados de resumo
        if (response.resumo) {
          this.vendasProgramado = response.resumo.VENDAS?.programado || 0;
          this.vendasRealizado = response.resumo.VENDAS?.realizado || 0;
          this.vendasConcluidos = response.resumo.VENDAS?.concluidos || 0;
          
          this.mroProgramado = response.resumo.MRO?.programado || 0;
          this.mroRealizado = response.resumo.MRO?.realizado || 0;
          this.mroConcluidos = response.resumo.MRO?.concluidos || 0;
          
          this.osProgramado = response.resumo.OS?.programado || 0;
          this.osRealizado = response.resumo.OS?.realizado || 0;
          this.osConcluidos = response.resumo.OS?.concluidos || 0;
          
        // Substitua no loadPickingData:
        this.faturadoVendas = this.faturadoData
          .filter(d => d.tipo === 'VENDAS')
          .reduce((acc, cur) => acc + (cur.faturado || 0), 0);

        this.faturadoMRO = this.faturadoData
          .filter(d => d.tipo === 'MRO')
          .reduce((acc, cur) => acc + (cur.faturado || 0), 0);
                }
        
        this.calcularTotais();
      },
      (error) => {
        console.error('Erro ao carregar os dados:', error);
        this.resetResumo();
      }
    );
  }

  // Funções auxiliares
  resetResumo() {
    this.vendasProgramado = 0;
    this.vendasRealizado = 0;
    this.vendasConcluidos = 0;
    this.mroProgramado = 0;
    this.mroRealizado = 0;
    this.mroConcluidos = 0;
    this.osProgramado = 0;
    this.osRealizado = 0;
    this.osConcluidos = 0;
    this.faturadoVendas = 0;
    this.faturadoMRO = 0;
  }

  calcularTotais() {
    this.totalProgramado = this.vendasProgramado + this.mroProgramado + this.osProgramado;
    this.totalRealizado = this.vendasRealizado + this.mroRealizado + this.osRealizado;
    this.totalConcluidos = this.vendasConcluidos + this.mroConcluidos + this.osConcluidos;
  }

  atualizarDados() {
    if (!this.dataSelecionada) {
      this.dataSelecionada = new Date().toISOString().split('T')[0];
    }
    this.loadPickingData(this.dataSelecionada, this.unidadeSelecionada);
  }
}