import { LocationStrategy } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { AlertController, PopoverController, LoadingController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';
import { UserResponse } from '../backend/models/responses/UserResponse';
import { ControlService } from '../backend/services/control/control.service';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { ToastController } from '@ionic/angular';
import { saveAs } from 'file-saver'

@Component({
  selector: 'app-status',
  templateUrl: './status.page.html',
  styleUrls: ['./status.page.scss'],
})
export class StatusPage implements OnInit {
  process: ProcessesResponse
  selectedFile: File | null = null;
  classe: String;
  status: String
  user: UserResponse
  remessa: string;
  dimensoesPersonalizadas: string[] = [];
  observation: String
  unidade: any;
  volumes: number = null;
  lote: string;
  peso_bruto: number[] = [];
  dimensoes: string[] = [];
  nota_fiscal: string;
  loading: any = null;
  obs_nota: string;
  colaborador: any;
  selectedColaborador: string;
selectedHorario: string;
colaboradores: any[] = [];
horariosDisponiveis: string[] = 
[
  '07:00-08:00',
  '08:00-09:00',
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-19:00',
  '19:00-20:00',
  '20:00-21:00',
  '21:00-22:00'
]
showPickingFields: boolean = false;
  chave_acesso: string;
  isExpired: boolean;
  usuario: string;
  hasPassedThroughEntrada: boolean = false;
  listaDimensoes: any[] = []; // Armazena as opções de dimensões
  volumesArray: any[] = []; // Usado para controlar o número de volumes
  statusChange: string[] = [
    'QUALIDADE',
    'ATUALIZACAO',
    'ERRO',
  ];
 pendenteStatusChange: string[] = [
    'ENTRADA',
    'ATUALIZACAO',
    'ERRO',
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private location: LocationStrategy,
    private sharedDataService: SharedDataService,
    private controlService: ControlService,
    private alertController: AlertController,
    private loadingCtrl: LoadingController,
    private popoverController: PopoverController,
    private toastController: ToastController,
  ) {
    this.activatedRoute.queryParams.subscribe((params) => {
      if (this.router.getCurrentNavigation().extras.state) {
        this.process = this.router.getCurrentNavigation().extras.state.data;
        this.status = this.process.status
        this.checkExpiration(this.process);
      }
    });
    
    this.user = this.sharedDataService.getUser()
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
    this.status = ''
    this.unidade = localStorage.getItem('unidade');
    console.log(this.isExpired)
     this.checkIfPassedThroughEntrada();
     console.log(this.hasPassedThroughEntrada)
    this.lote = this.process.lote || '';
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

  async logout() {
    await localStorage.removeItem('usuario'); // Remove o usuário do localStorage
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['login'], navigationExtras);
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

async update() {
  // Validações existentes
  if (this.status === 'QUALIDADE' && this.process.status === 'PENDENTE') {
    await this.presentAlert('AVISO!', 'Não é permitido alterar o status para QUALIDADE enquanto o processo estiver com status PENDENTE.');
    return;
  }

  if (this.isExpired === true && this.status === 'QUALIDADE' && !this.observation) {
    await this.presentAlert('AVISO!', 'O tempo de conclusão do processo expirou, justifique o motivo no campo de Observação.');
    return;
  }

  if(this.status === 'QUALIDADE' && !this.process.numero_rma) {
    await this.presentAlert('AVISO!', 'Processo sem o numero RMA, necessário o preenchimento.');
    return;
  }

  if(this.status === 'ENTRADA' && !this.lote) {
    await this.presentAlert('AVISO!', 'Entrada sem o LOTE, necessário o preenchimento.');
    return;
  }
  
  // Caso o status não seja 'ERRO'
  if (this.status !== 'ERRO') {
    // ✅ CORRETO: Passar tanto ID quanto numero_rma
    var request = { 
      id: this.process.id, // ← NOVO: Passar o ID
      numero_rma: this.process.numero_rma, 
      lote: this.lote, 
      status: this.status, 
      user: this.user.usuario, 
      observation: this.observation 
    };

    await this.controlService.updateStatus(this.unidade, request);
    await this.presentAlert('SUCESSO!', 'Status atualizado!');

    let navigationExtra: NavigationExtras = {
      replaceUrl: true,
    };

    this.process = null;
    this.router.navigate(['processos'], navigationExtra);
  } 
  // Caso o status seja 'ERRO' e observação seja obrigatória
  else if (!this.observation || this.observation.trim() === '') {
    this.presentAlert('AVISO!', 'Obrigatório preencher a observação quando o status for ERRO.');
  } else {
    // ✅ CORRETO: Passar tanto ID quanto numero_rma
    var request = { 
      id: this.process.id, // ← NOVO: Passar o ID
      numero_rma: this.process.numero_rma, 
      lote: this.lote, 
      status: this.status, 
      user: this.user.usuario, 
      observation: this.observation 
    };

    await this.controlService.updateStatus(this.unidade, request);

    let navigationExtra: NavigationExtras = {
      replaceUrl: true,
    };

    this.process = null;
    this.router.navigate(['processos'], navigationExtra);
  }
}
  
async presentConfirmAlert(
  message: string, 
  header: string = 'Confirmação', 
  confirmText: string = 'SIM', 
  cancelText: string = 'NÃO',
  cssClass: string = 'confirmation-alert' // Classe CSS personalizada
): Promise<boolean> {
  return new Promise(async (resolve) => {
    const alert = await this.alertController.create({
      header,
      message,
      cssClass, // Aplica a classe CSS
      buttons: [
        {
          text: cancelText,
          role: 'cancel',
          cssClass: 'cancel-button', // Classe específica para o NÃO
          handler: () => resolve(false)
        },
        {
          text: confirmText,
          cssClass: 'confirm-button', // Classe específica para o SIM
          handler: () => resolve(true)
        }
      ]
    });

    await alert.present();
  });
}

  async sendEmail() {
    if (this.process != null) {
      try {
        const response = await this.controlService.sendEmail(this.unidade, this.process.numero_rma);
        console.log('Resposta da API:', response);

        let jsonResponse;
        try {
          jsonResponse = typeof response === 'string' ? JSON.parse(response) : response;
        } catch (parseError) {
          console.error('Erro ao analisar a resposta:', parseError);
          return;
        }
  
        // Verifique se jsonResponse não é null ou undefined antes de acessar o status
        if (jsonResponse && jsonResponse.status) {
          if (jsonResponse.status === 'SUCCESS') {
            this.presentAlert('Sucesso!', 'Email enviado com sucesso.');
          } else if (jsonResponse.status === 'ERROR') {
            // Não exibe mensagem se a mensagem for "Nenhum e-mail encontrado."
            if (jsonResponse.message !== 'Nenhum e-mail encontrado.') {
              // this.presentAlert('Erro', jsonResponse.message);
            }
          }
        } else {
        }
      } catch (error) {
        // Logar o erro para investigar o que está acontecendo
        console.error('Erro ao enviar email:', error);
        // this.presentAlert('Erro', 'Ocorreu um erro ao tentar enviar o email.');
      }
    }
  }
  
  async sendEmailFinish() {
    if (this.process != null) {
      try {
        const response = await this.controlService.sendEmailFinish(this.unidade, this.process.numero_rma);
        console.log('Resposta da API:', response);

        let jsonResponse;
        try {
          jsonResponse = typeof response === 'string' ? JSON.parse(response) : response;
        } catch (parseError) {
          console.error('Erro ao analisar a resposta:', parseError);
          return;
        }
  
        // Verifique se jsonResponse não é null ou undefined antes de acessar o status
        if (jsonResponse && jsonResponse.status) {
          if (jsonResponse.status === 'SUCCESS') {
            this.presentAlert('Sucesso!', 'Email enviado com sucesso.');
          } else if (jsonResponse.status === 'ERROR') {
            // Não exibe mensagem se a mensagem for "Nenhum e-mail encontrado."
            if (jsonResponse.message !== 'Nenhum e-mail encontrado.') {
              this.presentAlert('Erro', jsonResponse.message);
            }
          }
        } else {
        }
      } catch (error) {
        // Logar o erro para investigar o que está acontecendo
        console.error('Erro ao enviar email:', error);
        this.presentAlert('Erro', 'Ocorreu um erro ao tentar enviar o email.');
      }
    }
  }


  async gotoProcessos() {
    this.router.navigate(['processos']);
  }

async checkExpiration(process) {
  // Verifica se o cronômetro está pausado
  if (process.pause_crono === false || process.pause_crono === 'f') {
    // Verifica se a data_entrada existe
    if (!process.data_entrada) {
      this.isExpired = false;
      return;
    }

    const now = new Date();
    const startTime = new Date(process.data_entrada);
    
    // Definir tempo limite com base na prioridade (em horas)
    let maxHours;
      maxHours = 24; // 24 horas
    

    // Calcula o tempo decorrido considerando apenas horas úteis
    const elapsedMinutes = this.calculateBusinessMinutes(startTime, now);
    const elapsedHours = elapsedMinutes / 60;

    // Define se está expirado
    this.isExpired = elapsedHours >= maxHours;
  } else {
    this.isExpired = false;
  }
}

// Função auxiliar para calcular minutos úteis entre duas datas
calculateBusinessMinutes(start, end) {
  let current = new Date(start);
  let minutes = 0;
  
  while (current < end) {
    const day = current.getDay();
    const hour = current.getHours();
    
    // Verifica se é dia útil (Seg-Sex) e horário comercial (07h-22h)
    if (day > 0 && day < 6 && hour >= 7 && hour < 22) {
      minutes++;
    }
    
    current.setTime(current.getTime() + 60000); // Avança 1 minuto
  }
  
  return minutes;
}
  

async getDimensoes() {
  try {
    this.listaDimensoes = await this.controlService.getDimensoes(this.unidade);
  } catch (error) {
    console.error('Erro ao carregar as dimensões:', error);
  }
}

atualizarVolumes() {
  // Atualiza o array de volumes com base na quantidade de volumes
  this.volumesArray = Array.from({ length: this.volumes }, (_, i) => i);
  
  // Redefine os arrays de peso bruto e dimensões para garantir que tenham o mesmo comprimento
  this.peso_bruto = new Array(this.volumes).fill('');
  this.dimensoes = new Array(this.volumes).fill('');
}

handleDimensaoChange(index: number) {
  // Limpa a entrada personalizada se o usuário mudar a seleção de "Outro"
  if (this.dimensoes[index] !== 'Outro') {
    this.dimensoesPersonalizadas[index] = '';
  }
}

isButtonDisabled(): boolean {
  return !this.volumes ||
         !this.peso_bruto?.every(p => p) ||
         !this.dimensoes?.every(d => d);
}

onFileSelected(event: any): void {
  this.selectedFile = event.target.files[0];  // Captura o arquivo selecionado
  console.log(this.selectedFile);  // Aqui você pode verificar o arquivo
}

importPDF() {
  if (this.selectedFile) {
    this.controlService.importPDF(this.selectedFile, this.process.numero_rma)
      .subscribe(
        (response: any) => {
          if (response.status === 'success') {
            console.log('PDF enviado com sucesso', response.message);
          } else {
            console.error('Erro ao enviar PDF:', response.message);
          }
        },
        (error) => {
          console.error('Erro ao enviar PDF:', error);
        }
      );
  } else {
    console.log('Nenhum arquivo selecionado');
  }
}

async loadColaboradores() {
  try {
    const colaboradores = await this.controlService.getColaboradoresPicking().toPromise();
    console.log('Colaboradores:', colaboradores); // Log para depuração
    this.colaboradores = colaboradores; // Atualiza a variável do componente
  } catch (error) {
    console.error('Erro ao carregar colaboradores:', error);
  }
}

  onStatusChange(event: any) {
    this.status = event.detail.value;
    if (this.status !== 'ENTRADA') {
      this.lote = '';
    }
  }

    // Verifica se o processo já passou pelo status ENTRADA
  async checkIfPassedThroughEntrada() {
    try {
      // Se o status atual é ENTRADA, já passou
      if (this.process.status === 'ENTRADA') {
        this.hasPassedThroughEntrada = true;
        return;
      }

      // Busca o histórico para verificar se já passou por ENTRADA
      const historico = await this.controlService.getProcessHistory(
        this.unidade, 
        this.process.id
      ).toPromise();

      // Verifica se existe algum registro com status ENTRADA no histórico
      this.hasPassedThroughEntrada = historico.some((item: any) => 
        item.status === 'ENTRADA'
      );

    } catch (error) {
      console.error('Erro ao verificar histórico:', error);
      // Em caso de erro, assume que não passou por ENTRADA
      this.hasPassedThroughEntrada = false;
    }
  }

  async getLabel10x15(remessa){
    var response = await this.controlService.getLabel10x15(this.unidade, remessa);
    saveAs(response, remessa + '.pdf')
    }

    async presentLoading(message: string = 'Processando, aguarde...') {
      this.loading = await this.loadingCtrl.create({ message });
      await this.loading.present();
    }

    async confirmSelection() {
    if (this.status === 'QUALIDADE') {
      const alert = await this.alertController.create({
        header: 'Confirmação:',
        message: 'Deseja realmente selecionar a opção QUALIDADE?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => {
              console.log('Seleção cancelada');
              this.status = ''
            }
          },
          {
            text: 'OK',
            handler: () => {
              console.log('Opção QUALIDADE selecionada');
            }
          }
        ]
      });
      await alert.present();
    }
  } 
}
