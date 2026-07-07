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
  selector: 'app-processos',
  templateUrl: './processos.page.html',
  styleUrls: ['./processos.page.scss'],
})
export class ProcessosPage implements OnInit {
  backupProcessesList: Array<ProcessesResponse>;
  processesList: Array<ProcessesResponse>;
  processesConcluidos: Array<ProcessesResponse>;
  user: UserResponse;
  loading: any = null;
  delete: boolean;
  enviar: boolean;
  isLoading = false;
  lote: string;
  unidade = 'helibras';
  selectedProcesses: string[] = []; // Array para armazenar as remessas selecionadas
  selected: boolean = false;
  local: string;
  selectedStatus: string = ''; // Armazena o próximo status
  prioridade: any;
  resultCounts: any ={};
  isExpired: boolean 
  colaboradores: any[] = []; // Lista de colaboradores que será preenchida pela API
  horarios: string[] = 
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
  selectedColaborador: string | null = null; // Colaborador selecionado
  selectedHorario: string | null = null; // Horário selecionado
  showSelects: boolean = false; // Controla a visibilidade dos selects
  segment: any;
  concluidosLoaded = false; // controla se já carregou concluídos pelo menos uma vez
  usuario: string;
private filterTimeout: any = null;
private lastFilterId = 0;
private lastSearchVal = ''; // 👈 guarda último valor digitado
public loadingSearch = false;
  previousSegment: string | null = null;
  lastEmailSentTime: number = 0;
  piscarSegmentos: { [key: string]: boolean } = {
  programacao: false,
  picking: false,
  faturamento: false,
  conferencia: false,
  concluidos: false
};
  private intervalId: any;
  selectedUnidade: string = 'TODOS';
  processSelected: boolean = false;
  selectAll = false;
  private fullTimers = new Map<string, string>();
  pad(value: number): string {
    return value < 10 ? '0' + value : value.toString();
  
  }

  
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
    this.segment = 'em andamento'
    
  }
  
  async ngOnInit() {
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
    this.startTimer();
    this.startInterval();
    this.startTimerUpdates();
   }

   startInterval() {
    // Chama a função em 10 min 
    this.intervalId = setInterval(() => {
      this.getProcesses();
    }, 600000  );
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

  ionViewDidEnter() {
    this.getProcesses();
  }

  ionViewWillEnter() {
    this.unidade = localStorage.getItem('unidade');
    console.log('unidade' , this.unidade)
  }

  async presentAlertConfirm() {
    const alert = await this.alertController.create({
      header: 'Tem certeza que deseja deletar esse processo?',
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

  async presentLoading() {
    this.loading = await this.loadingCtrl.create({
      message: 'Gerando Etiqueta'
    });
    await this.loading.present();
  }
  async presentLoadingEmail() {
    this.loading = await this.loadingCtrl.create({
      message: 'Enviado Email'
    });
    await this.loading.present();
  }

  async deleteProcess(event, id) {
    event.stopPropagation()
    await this.presentAlertConfirm()

    if (this.delete == true) {
      console.log(id)
      await this.controlService.deleteProcess(this.unidade, id)
      this.presentAlert('Sucesso!','Processo deletado com sucesso.')
      this.getProcesses()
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


  goToStatus(process: ProcessesResponse) {
    let navigationExtras: NavigationExtras = {
      state: { data: process },
      replaceUrl: true,
    };
    this.router.navigate(['status'], {
  queryParams: { id: process.id }
});

    this.router.navigate(['status'], navigationExtras);

  }

  goToEmail(event, remessa) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
      state: {
        remessa: remessa
      }
    }
    this.router.navigate(['envio-email'], navigationExtras);
  }

  getEmailAll(event, int: number) {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {
      state: {
        remessa: int
      }
    }
    this.router.navigate(['envio-email'], navigationExtras);
  }
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }


  async sendEmailAll(event) {
    event.stopPropagation();
    console.log(this.lastEmailSentTime)
  
    const currentTime = Date.now();
    const oneHour = 3600000;
  
    // Inicializa lastEmailSentTime se não estiver definido
    if (!this.lastEmailSentTime) {
      this.lastEmailSentTime = 0; // Ou um valor inicial apropriado
    }
  
    if (currentTime - this.lastEmailSentTime < oneHour) {
      this.presentAlert('Atenção', 'Os processos já foram enviados, aguarde para enviar novamente.');
      return;
    }
  
    await this.emailAlertConfirm();
    console.log('Após confirmação de alerta:', this.enviar);
  
    if (this.enviar) {
      try {
        console.log('Enviando email...');
        const response = await this.controlService.sendEmail(this.unidade, '');
        console.log('Resposta da API:', response);
  
        if (response === 'SUCCESS') {
          this.presentAlert('Sucesso', 'Email enviado!');
          this.lastEmailSentTime = currentTime; // Atualiza o tempo do último envio
        } else {
          this.presentAlert('Erro', 'Erro ao enviar!');
        }
      } catch (error) {
        console.error('Erro ao enviar email:', error);
        this.presentAlert('Erro', 'Erro ao enviar!');
      }
    }
  }
  

  async getLabel(event, remessa, status) {
    if (status === 'CONCLUIDO') {
    event.stopPropagation()

    await this.presentLoading()
    var response = await this.controlService.getLabel(this.unidade, remessa);
    await this.loading.dismiss()

    saveAs(response, remessa + '.pdf')

    if (status === 'CANCELADO') {
      this.presentAlert('Erro', 'Não foi possivel gerar a etiqueta, o processo foi cancelado.');
      event.stopPropagation()
    } 
  } else {
    this.presentAlert('Erro', 'Não foi possivel gerar a etiqueta, processo ainda em andamento.');
    event.stopPropagation()
  } 
} 
  async getLabel10x15(event, remessa, status) {
    if (status === 'CONCLUIDO') {
    event.stopPropagation()

    await this.presentLoading()
    var response = await this.controlService.getLabel10x15(this.unidade, remessa);
    await this.loading.dismiss()

    saveAs(response, remessa + '.pdf')

    if (status === 'CANCELADO') {
      this.presentAlert('Erro', 'Não foi possivel gerar a etiqueta, o processo foi cancelado.');
      event.stopPropagation()
    } 
  } else {
    this.presentAlert('Erro', 'Não foi possivel gerar a etiqueta, processo ainda em andamento.');
    event.stopPropagation()
  } 
} 

async getLabel10x10(event, remessa, status) {
  event.stopPropagation()

  await this.presentLoading()
  var response = await this.controlService.getLabel10x10(this.unidade, remessa);
  await this.loading.dismiss()

  saveAs(response, remessa + '.pdf')

  if (status === 'CANCELADO') {
    this.presentAlert('Erro', 'Não foi possivel gerar a etiqueta, o processo foi cancelado.');
    event.stopPropagation()
  } 
} 


  async logout() {
    await localStorage.removeItem('usuario'); // Remove o usuário do localStorage
    let navigationExtras: NavigationExtras = {
      replaceUrl: true,
    };

    this.router.navigate(['login'], navigationExtras);
  }


  async getProcesses() {
    this.isLoading = true;
    this.processesList = await this.controlService.getProcessos(this.unidade);
  
    // Calcula o tempo expirado para cada processo
    this.processesList = this.processesList.map(process => {
      const now = new Date().getTime();
      const startTime = new Date(process.data_entrada).getTime();
      
      let maxTime;
        maxTime = 24 * 60 * 60 * 1000; // 24 horas
    
      const elapsedTime = now - startTime;
      const expiredTime = elapsedTime - maxTime; // Tempo expirado (positivo se expirado, negativo se ainda ativo)
    
      return {
        ...process,
        expiredTime, // Adiciona o tempo expirado como um novo campo
      };
    });
    
    // Mantém o backup da lista ordenada
    this.backupProcessesList = this.processesList;

    // Aplica o filtro inicial
    // this.atualizarSegmentosPiscantes();
    this.filterProcessesBySegment(event); // Filtrar ao carregar os dados
    this.isLoading = false;
}
  

filterProcessesBySegment(event?: any) {
  let filteredProcesses: any[] = [];

  // Decide qual lista usar conforme o segmento
  if (this.segment === 'em andamento') {
    filteredProcesses = this.backupProcessesList.filter(
      process => process.status != 'CONCLUIDO'
    );
  } else if (this.segment === 'concluidos') {
    // Aqui usamos a lista de concluídos carregada pela segunda API
    filteredProcesses = this.processesConcluidos || [];
    // Se quiser limitar a 30 registros
    filteredProcesses = filteredProcesses.slice(0, 30);
  }

  // Filtra por unidade, se não for TODOS
  if (this.selectedUnidade !== 'TODOS') {
    filteredProcesses = filteredProcesses.filter(
      process => process.local === this.selectedUnidade
    );
  }

  // Mantém o estado de seleção global
  this.processesList = filteredProcesses.map(process => ({
    ...process,
    selected: this.selectedProcesses.includes(process.remessa),
  }));

}

  
async filterList(event: any) {
  this.lastSearchVal = ((event?.detail?.value ?? event?.target?.value) ?? '')
    .toString()
    .trim()
    .toLowerCase();

  if (this.filterTimeout) {
    clearTimeout(this.filterTimeout);
  }

  this.filterTimeout = setTimeout(async () => {
    const myFilterId = ++this.lastFilterId;
    this.loadingSearch = true;

    try {
      const ativos = Array.isArray(this.backupProcessesList) ? this.backupProcessesList : [];
      let concluidos: any[] = [];

      const val = this.lastSearchVal;
      const has = (v: any) => (v ?? '').toString().toLowerCase().includes(val);

      let matches: any[] = [];

      // Função auxiliar para filtrar por unidade
      const filterByUnidade = (p: any) =>
        this.selectedUnidade === 'TODOS' || p.local === this.selectedUnidade;

      // 🔹 Se o segmento atual for "concluidos", busca direto neles
      if (this.segment === 'concluidos') {
        if (!this.concluidosLoaded) {
          try {
            const resp = await this.controlService.getProcessosConcluidos(this.unidade);
            this.processesConcluidos = (resp ?? []).map((p: any) => ({ ...p, selected: false }));
            this.concluidosLoaded = true;
          } catch (e) {
            console.error('Erro ao carregar concluídos:', e);
          }
        }

        concluidos = Array.isArray(this.processesConcluidos) ? this.processesConcluidos : [];

        matches = concluidos.filter(p =>
          Object.values(p).some(has) && filterByUnidade(p)
        );

      } else {
        // 🔹 Busca nos ativos
        const matchesAtivos = ativos.filter(p =>
          (has(p.numero_rma) || has(p.id) || has(p.serial)) && filterByUnidade(p)
        );

        matches = [...matchesAtivos];

        // 🔹 Se não achou nada nos ativos, tenta concluídos
        if (matchesAtivos.length === 0) {
          if (!this.concluidosLoaded) {
            try {
              const resp = await this.controlService.getProcessosConcluidos(this.unidade);
              this.processesConcluidos = (resp ?? []).map((p: any) => ({ ...p, selected: false }));
              this.concluidosLoaded = true;
            } catch (e) {
              console.error('Erro ao carregar concluídos:', e);
            }
          }

          concluidos = Array.isArray(this.processesConcluidos) ? this.processesConcluidos : [];

          const matchesConcluidos = concluidos.filter(p =>
            Object.values(p).some(has) && filterByUnidade(p)
          );

          matches = [...matchesAtivos, ...matchesConcluidos];

          if (matchesConcluidos.length > 0 && this.segment !== 'concluidos') {
            this.segment = 'concluidos';
          }
        }
      }

      // 🔹 Atualiza a lista exibida
      if (myFilterId === this.lastFilterId) {
        this.processesList = matches.slice(0, 30).map(p => ({
          ...p,
          selected: this.selectedProcesses.includes(p.numero_rma),
        }));
      }
    } finally {
      if (myFilterId === this.lastFilterId) {
        this.loadingSearch = false;
      }
    }
  }, 250);
}

  
  async checkExpiration(process) {
    // Verifica se o cronômetro está pausado
    if (process.pause_crono === false || process.pause_crono === 'f') {
      // Verifica se a data_heijunka existe
      if (!process.data_entrada) {
        this.isExpired = false;
        return;
      }
  
      const now = new Date().getTime();
      const startTime = new Date(process.data_entrada).getTime();
      let maxTime;
  
      // Definir tempo limite com base na prioridade
      if (process.prioridade === 'CLS') {
        maxTime = 24 * 60 * 60 * 1000; // 2 horas
      }
  
      const elapsedTime = now - startTime;
      const remainingTime = maxTime - elapsedTime;
  
      // Define se está expirado
      this.isExpired = remainingTime <= 0;
    } else {
      this.isExpired = false;
    }
  }
  

  goToprocessos_cad() {
    event.stopPropagation()
    let navigationExtras: NavigationExtras = {

    }
    this.router.navigate(['processos-cad'], navigationExtras);
  }

  async goToEdit(ev: Object,status: String) {
    if (status !== 'CONCLUIDO') {
      event.stopPropagation();
      let navigationExtras: NavigationExtras = {
        state: {
          dados: ev,
        }
      };
      this.router.navigate(['processos-cad'], navigationExtras);
    } else {
      event.stopPropagation();
      const senha = await this.presentPasswordPrompt();
      
      if (senha ===  '@cev4admin!') {
        let navigationExtras: NavigationExtras = {
          state: {
            dados: ev
          }
        };
        this.router.navigate(['processos-cad'], navigationExtras);
      } else {
        this.presentAlert('Erro', 'Senha incorreta.');
      }
    }
  }
  
  async presentPasswordPrompt(): Promise<string> {
    return new Promise((resolve) => {
      const senha = prompt('Digite a senha para editar um processo concluído:');
      resolve(senha);
    });
  }

  

  async gotoHome() {
    if (this.user.idCargo != 2) {
      await this.presentAlert('Negado', 'Você não tem permissão para acessar essa página!');
      return; // Interrompe a navegação se a condição for verdadeira
    }
    this.router.navigate(['home']);
  }

async openImportModal() {
  const modal = await this.modalController.create({
    component: ImportModalPage,
    cssClass: 'import-modal'
  });

  // Aguarda o fechamento do modal e chama getProcesses()
  modal.onDidDismiss().then(() => {
    this.getProcesses(); // chama sua função de atualização
  });

  return await modal.present();
}

  removeSegment(){
    this.segment = ''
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

  async labelAlertConfirm() {
    const alert = await this.alertController.create({
      header: 'Deseja gerar as etiquetas desse processo?',
      buttons: [
        {
          text: 'Sim',
          handler: () => {
            this.enviar = true;
          }
        },
        {
          text: 'Não',
          role: 'cancel',
          handler: () => {
            this.enviar = false;

          }
        }
      ]
    });
}

async emailAlertConfirm() {
  const alert = await this.alertController.create({
    header: 'Deseja enviar Status de todos os processos?',
    buttons: [
      {
        text: 'Ok',
        handler: (data) => {
          this.enviar = true;
        }
      }, {
        text: 'Cancelar',
        role: 'cancelar',
        handler: (data) => {
          this.enviar = false;
        }
      }
    ]
  });

  await alert.present();
  const { role } = await alert.onDidDismiss();
}

startTimer() {
  setInterval(() => {
    this.processesList = this.processesList.map(process => {
      const formattedTime = this.getFormattedTime(process); // Obtém o tempo formatado

      // Aqui você pode definir como deseja lidar com o tempo formatado
      return { ...process, formattedTime }; 
    });
  }, 1000); // Atualiza a cada segundo
} 


getFormattedTime(process): string {
  if (process.pause_crono === true || process.pause_crono === 't') {
    return ''; // Cronômetro pausado
  }
  if (process.status === 'PENDENTE') {
    return '';
  }
  if (!process.data_entrada) {
    return '';
  }

  const now = new Date();
  const startTime = new Date(process.data_entrada);
  

  // Lógica original para outras prioridades
  const elapsedTime = this.getWorkingTime(startTime, now);

  let maxTime;
  {
    maxTime = 24 * 60 * 60 * 1000; // 24 horas
  }

  let remainingTime = maxTime - elapsedTime;
  const isNegative = remainingTime < 0;
  if (isNegative) {
    remainingTime = Math.abs(remainingTime);
  }

  const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remainingTime / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((remainingTime / (1000 * 60)) % 60);
  const seconds = Math.floor((remainingTime / 1000) % 60);

  const formattedTime = `${days > 0 ? `${days}d ` : ''}${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  return isNegative ? `-${formattedTime}` : formattedTime;
}



getColor(process): string {
  if (process.pause_crono === true || process.pause_crono === 't') {
    return 'grey'; // Cronômetro pausado
  }
  if (process.status === 'PENDENTE') {
    return 'grey';
  }
  if (!process.data_entrada){
    return 'grey';
  }

  const now = new Date();
  const startTime = new Date(process.data_entrada);
  const elapsedTime = this.getWorkingTime(startTime, now); // Tempo útil decorrido

  let maxTime;
{
    maxTime = 24 * 60 * 60 * 1000; // 24 horas
  }

  const remainingTime = maxTime - elapsedTime;

  if (remainingTime <= 0) return 'red'; // Tempo esgotado
  if (remainingTime <= (maxTime / 3)) return 'red'; // Menos de 1/3 do tempo restante
  if (remainingTime <= (maxTime / 2)) return 'yellow'; // Menos de 1/2 do tempo restante

  return 'green'; // Tempo suficiente
}

getWorkingTime(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let totalTime = 0;

  while (start < end) {
    const dayOfWeek = start.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // 0 = Domingo, 6 = Sábado

    if (!isWeekend) {
      const startOfWorkDay = new Date(start);
      startOfWorkDay.setHours(7, 0, 0, 0); // Início do expediente: 7h

      const endOfWorkDay = new Date(start);
      endOfWorkDay.setHours(22, 0, 0, 0); // Fim do expediente: 22h

      // Ajusta o início e fim do cálculo para o dia atual
      const currentStart = start < startOfWorkDay ? startOfWorkDay : start;
      const currentEnd = end > endOfWorkDay ? endOfWorkDay : end;

      // Tempo útil do dia (07h–22h, SEM descontar almoço)
      const dayTime = currentEnd.getTime() - currentStart.getTime();
      totalTime += dayTime;
    }

    // Avança para o próximo dia
    start.setDate(start.getDate() + 1);
    start.setHours(0, 0, 0, 0); // Reseta para 00:00:00
  }

  return totalTime;
}

trackByFn(index: number, process: any): any {
  return process.remessa;
}

filterByUnidade(event: any) {
  const selectedValue = event.detail.value;
  
  if (selectedValue === 'TODOS') {
    this.processesList = this.backupProcessesList;
  } else {
    this.processesList = this.backupProcessesList.filter(process => process.local === selectedValue);
  }
}

async getLabelSelected(event, remessas: any[], status) { 
  event.stopPropagation();

  await this.presentLoading(); 
  var response = await this.controlService.getLabelSelected(this.unidade, remessas);

  await this.loading.dismiss(); 

  saveAs(response, 'etiquetas.pdf'); 
}

// async getResults() {
//   try {
//     // Passa a unidade selecionada ou 'TODOS' se nenhuma estiver selecionada
//     const unidade = this.selectedUnidade || 'TODOS';
//     const response = await this.controlService.getResults(unidade);
//     this.resultCounts = response; 
//   } catch (error) {
//     console.error('Erro ao buscar resultados:', error); 
//   }
// }

onUnidadeChange(event) {
  this.filterProcessesBySegment(event);
}

goToDashboards() {
  let navigationExtras: NavigationExtras = {
    replaceUrl: true,
  };

  this.router.navigate(['dashboards'], navigationExtras);
}

goToPicking() {
  let navigationExtras: NavigationExtras = {
    replaceUrl: true,
  };

  this.router.navigate(['picking'], navigationExtras);
}

async updateSelectedProcesses() {
  this.getColaboradoresPicking();
  
  const selected = this.backupProcessesList.filter(process => 
    this.selectedProcesses.includes(process.numero_rma)
  );

  if (selected.length === 0) {
    console.log('Nenhum processo selecionado.');
    this.presentAlert('Erro!', 'Nenhum processo foi selecionado para atualização.');
    return; 
  }

  for (const process of selected) {
    await this.checkExpiration(process); 
    if (this.isExpired) {
      this.presentAlert('Erro!', 'Não é possível atualizar um processo com tempo expirado. Necessário justificar.');
      return;
    }
  }

  // const invalidClass = selected.find(process => process.classe !== 'PROGRAMACAO' && process.classe !== 'PICKING');
  // if (invalidClass) {
  //   this.presentAlert('Erro!', 'Só é possível alterar em lote os processos nas etapas PROGRAMAÇÃO e PICKING.');
  //   return;
  // }

  const remessas = selected.map(process => process.numero_rma);

  const status = selected.every(process => process.status === 'PROGRAMADO') ? 'HEIJUNKA' :
                 selected.every(process => process.status === 'HEIJUNKA') ? 'PICKING OK' : null;

  if (!status) {
    this.presentAlert('Erro!', 'Não foi possível alterar os status em lote. Os processos selecionados precisam estar no mesmo status.');
    return;
  }

  const confirmationMessage = status === 'HEIJUNKA' 
    ? 'Deseja realmente alterar os status dos processos selecionados para HEIJUNKA?' 
    : 'Deseja realmente alterar os status dos processos selecionados para PICKING OK?';

  const userConfirmed = await this.presentConfirm('Confirmação', confirmationMessage);
  if (!userConfirmed) {
    console.log('Atualização cancelada pelo usuário.');
    return; 
  }

  let colaborador = null;
  let horario = null;

  // Somente solicitar colaborador e horário ao ir para HEIJUNKA
  if (status === 'HEIJUNKA') {
    colaborador = this.selectedColaborador; 
    horario = this.selectedHorario; 

    if (!colaborador || !horario) {
      this.presentAlert('Erro!', 'É necessário selecionar um colaborador e um horário.');
      return;
    }
  }

  const user = this.user.usuario; 
  console.log('Remessas para atualização:', remessas);

  try {
    const response = await this.controlService.updateSelected(selected, status, user, colaborador, horario);
    console.log('Status atualizado com sucesso:', response);
    this.presentAlert('Sucesso', 'Status atualizado com sucesso.');

    await this.getProcesses();
    this.selectedProcesses = []; 
    this.processesList.forEach(process => process.selected = false); 
    console.log('Seleção limpa após a atualização.');
  } catch (error) {
    console.error('Erro ao atualizar o status:', error);
    this.presentAlert('Erro!', 'Houve um erro ao atualizar o status. Tente novamente.');
  }
}




async presentConfirm(title: string, message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const confirmed = window.confirm(`${title}\n\n${message}`);
    resolve(confirmed); 
  });
}

async printSelectedProcesses() {
  const selected = this.backupProcessesList.filter(process => 
    this.selectedProcesses.includes(process.numero_rma)
  ); 

  if (selected.length === 0) {
    console.log('Nenhum processo selecionado para imprimir!');
    return; 
  }

  console.log('Imprimir etiquetas de:', selected);

  const remessas = selected.map(process => process.numero_rma);

  try {
    await this.getLabelSelected(event, remessas, 'status'); 
    
    this.selectedProcesses = []; 
    this.processesList.forEach(process => process.selected = false); 
    console.log('Seleção limpa após imprimir etiquetas.');
  } catch (error) {
    console.error('Erro ao gerar etiquetas:', error);
    this.presentAlert('Erro!', 'Houve um erro ao gerar as etiquetas. Tente novamente.');
  }
}


toggleAllSelections(): void {
  this.selectAll = !this.selectAll; 
  this.processesList.forEach((process) => {
    process.selected = this.selectAll;
  });
}

toggleProcessSelection(process) {
  if (process.selected) {
    this.selectedProcesses.push(process.remessa); // Adiciona à lista de selecionados
  } else {
    this.selectedProcesses = this.selectedProcesses.filter(remessa => remessa !== process.remessa); // Remove da lista
  }
}


async getColaboradoresPicking() {
  try {
    const colaboradores = await this.controlService.getColaboradoresPicking().toPromise();
    console.log('Colaboradores:', colaboradores); // Log para depuração
    this.colaboradores = colaboradores; // Atualiza a variável do componente
  } catch (error) {
    console.error('Erro ao carregar colaboradores:', error);
  }
}


onAlterarStatusClick() {
  if (this.selectedProcesses.length === 0) {
    this.presentAlert('Erro!', 'Nenhum processo foi selecionado para atualização.');
    return;
  }

  // Obtém a primeira remessa selecionada (supondo que seja um array de strings com os IDs)
  const rmaSelecionada = this.selectedProcesses[0];

  // Busca o status correto dentro de processesList
  const processo = this.processesList.find(p => p.numero_rma === rmaSelecionada);

  if (!processo || !processo.status) {
    console.error('Erro: Não foi possível encontrar o status da remessa selecionada.');
    return;
  }

  const statusAtual = processo.status;

  // Define o próximo status e controla a exibição do seletor de colaborador e horário
  if (statusAtual === 'PROGRAMADO') {
    this.selectedStatus = 'HEIJUNKA';
    this.showSelects = true;  // Mostra os selects
  } else if (statusAtual === 'HEIJUNKA') {
    this.selectedStatus = 'PICKING OK';
    this.showSelects = false; // Esconde os selects
    this.updateSelectedProcesses(); // Atualiza diretamente
  }
}




async onConfirmSelection() {
  console.log(this.selectedColaborador, this.selectedHorario);
  
  // Verifica se colaborador e horário foram selecionados
  if (!this.selectedColaborador || !this.selectedHorario) {
    this.presentAlert('Erro!', 'É necessário selecionar um colaborador e um horário.');
    return;
  }

  try {
    // Busca a meta diária
    const meta = await this.controlService.getMetaDiaria();
    console.log('Meta diária:', meta);

    // Verifica a disponibilidade do colaborador no horário selecionado
    const disponivel = await this.controlService.verificarDisponibilidade(this.selectedColaborador, this.selectedHorario);
    if (!disponivel) {
      this.presentAlert('Erro!', 'O colaborador não está disponível no horário selecionado.');
      return;
    }

    // Restante da lógica...
    const confirmationMessage = 'Deseja realmente alterar os status dos processos selecionados?';
    const userConfirmed = await this.presentConfirm('Confirmação', confirmationMessage);
    if (!userConfirmed) {
      console.log('Atualização cancelada pelo usuário.');
      return;
    }

    await this.updateSelectedProcesses(); // Passa a meta como parâmetro
    this.showSelects = false; // Esconde os selects após a confirmação
  } catch (error) {
    console.error('Erro ao verificar meta e disponibilidade:', error);
    this.presentAlert('Erro!', 'Houve um erro ao verificar a meta e disponibilidade.');
  }
}


calculateFullTime(process: any): string {
  if (process.status === 'CONCLUIDO') return '';
  
  const startDate = new Date(process.data_importacao);
  const now = new Date();
  const diff = now.getTime() - startDate.getTime();
  
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  
  return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
}

// Atualiza os timers
startTimerUpdates() {
  setInterval(() => {
    this.processesList.forEach(process => {
      if (process.status != 'CONCLUIDO') {
        this.fullTimers.set(process.id, this.calculateFullTime(process));
      }
    });
  }, 1000);
}



getSegmentForProcess(process: any): string {
  const map = {
    PROGRAMACAO: 'programacao',
    PICKING: 'picking',
    FATURAMENTO: 'faturamento',
    CONFERENCIA: 'conferencia',
    FINALIZADO: 'concluidos'
  };

  return map[process.classe] || '';
}

async getProcessesConcluidos() {
  this.isLoading = true;

  // Chama a API específica de concluídos
  this.processesConcluidos = await this.controlService.getProcessosConcluidos(this.unidade);

  // Se quiser, pode garantir que sempre tenha o campo selected (pra manter padrão com os outros)
  this.processesConcluidos = this.processesConcluidos.map(process => ({
    ...process,
    selected: false,
  }));
  this.filterProcessesBySegment(event); // Filtrar ao carregar os dados
  this.isLoading = false;
}

segmentChanged(event: any) {
  const valor = event.detail.value;

  if (valor === 'concluidos' && !this.processesList?.length) {
    this.getProcessesConcluidos();
  }
}
    
  }


