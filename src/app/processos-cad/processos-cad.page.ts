import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ControlService } from '../backend/services/control/control.service';
import { AlertController } from '@ionic/angular';
import { SharedDataService } from '../backend/services/shared/shared-data.service';
import { NavigationExtras, ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ProcessesResponse } from '../backend/models/responses/ProcessesResponse';

@Component({
  selector: 'app-processos-cad',
  templateUrl: './processos-cad.page.html',
  styleUrls: ['./processos-cad.page.scss'],
})
export class ProcessosCadPage implements OnInit {
  @ViewChild('form') form: NgForm; // Referência ao formulário
  data: any
  process: ProcessesResponse
  linhas: number;
  value_button: string;
  json;
  id: number;
  ov: string;
  readonly_rma: boolean;
  local: string;
  numero_rma: any;
  processesListEdit;
  status: any;
  selectedFile: File | null = null;
  observacao: any;
  usuario: string;
  searchTerm: string = '';
  responsavel: string;
  pn_fab: string;
  core_revisao: string;
  n_gmm: string;
  pn_sap: string;
  serial: string;
  dono_processo: string;




  unidade = localStorage.getItem('unidade');
  constructor(
    private controlService: ControlService,
    private alertController: AlertController,
    private sharedDataService: SharedDataService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
  ) {
    
    console.log('constructor unidade: ', this.unidade)
    this.value_button = 'CADASTRAR'
    this.readonly_rma = false
    this.route.queryParams.subscribe(params => {
      let getNav = this.router.getCurrentNavigation();
      if (getNav.extras.state) {
        this.data = getNav.extras.state.dados;
        this.id = this.data['id']
        this.numero_rma = this.data['numero_rma']
        this.value_button = 'ATUALIZAR'
        this.readonly_rma = true
        this.load_dados(this.id)
        this.process = this.router.getCurrentNavigation().extras.state.data;
        this.status = this.process.status
      }
    });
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
    console.log('ngOnInit unidade: ', this.unidade)
        const navigation = this.router.getCurrentNavigation();
    
    if (navigation?.extras?.state) {
      this.data = navigation.extras.state.dados;
      this.id = this.data['id']; // ← Agora deve funcionar
      this.numero_rma = this.data['numero_rma'];
      
      console.log('✅ Dados recebidos:', this.data);
      console.log('✅ ID:', this.id);
      console.log('✅ RMA:', this.numero_rma);
    }
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter unidade: ', this.unidade)
    this.unidade = localStorage.getItem('unidade');
  }

  async tosted() {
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

async save_data() {
  if (this.unidade == undefined) {
    this.tosted();
    return;
  }

  // TRATAR CAMPOS VAZIOS - converter para null
  const tratarVazio = (valor: any) => {
    return valor && valor.toString().trim() !== '' ? valor.toString().trim() : null;
  };

  // Objeto base comum para insert e update
  const baseData = {
    local: this.local.toUpperCase(),
    numero_rma: tratarVazio(this.numero_rma), // ← CONVERTE VAZIO PARA NULL
    responsavel: tratarVazio(this.responsavel),
    pn_fab: tratarVazio(this.pn_fab),
    core_revisao: tratarVazio(this.core_revisao),
    n_gmm: tratarVazio(this.n_gmm),
    pn_sap: tratarVazio(this.pn_sap),
    ov: tratarVazio(this.ov),
    serial: tratarVazio(this.serial),
    linhas: this.linhas || 0,
    observacao: tratarVazio(this.observacao),
    usuario: this.sharedDataService.getUser()['usuario'],
  };

  if (this.value_button == 'CADASTRAR') {
    this.json = { insert: true, ...baseData };
  } else {
    this.json = { 
      update: true,
      id: this.id,
      ...baseData 
    };
  }

  this.sendDados(this.json);
  console.log("dados para", this.json);
}

  async sendDados(json) {
    var response = await this.controlService.processosCad(this.unidade, json);
    
    if (response == 'SUCCESS') {
      this.presentAlert('Sucesso', 'Cadastro efetuado com sucesso.');
      this.goBack();
    } else {
      this.presentAlert('Erro', 'Erro ao cadastrar processo.' + response);
    }
  }

  goBack() {
    let navigationExtra: NavigationExtras = {
      replaceUrl: true
    }
    this.router.navigate(['processos'], navigationExtra)
  }

  updateValue(event: any, variableName: string) {
    const inputValue = event.target.value.toUpperCase();
    this[variableName] = inputValue;
  }

    async load_dados(id: number) { // ← RECEBE ID EM VEZ DE DADOS
    console.log('this.unidade', this.unidade);
    
    // Busca por ID em vez de numero_rma
    this.processesListEdit = await this.controlService.processosCad(this.unidade, { 
      "id": id,  // ← PASSA O ID
      "busca": true 
    });
    
    if (this.processesListEdit != null && this.processesListEdit.length > 0) {
      console.log(this.processesListEdit);
      
      // Corrigido: remove a vírgula extra e usa processesListEdit[0]
      this.numero_rma = this.processesListEdit[0]['numero_rma'];
      this.local = this.processesListEdit[0]['local'];
      this.responsavel = this.processesListEdit[0]['responsavel'];
      this.pn_fab = this.processesListEdit[0]['pn_fab'];
      this.pn_sap = this.processesListEdit[0]['pn_sap'];
      this.core_revisao = this.processesListEdit[0]['core_revisao'];
      this.n_gmm = this.processesListEdit[0]['n_gmm'];
      this.serial = this.processesListEdit[0]['serial'];
      this.ov = this.processesListEdit[0]['ov'];
      this.linhas = this.processesListEdit[0]['linhas'];
      this.observacao = this.processesListEdit[0]['observacao'];
    }
  }

  async logout() {
    await localStorage.removeItem('usuario'); 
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



  isNumberKey(event: KeyboardEvent) {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }
  
  isValidRMA(value: string): boolean {
    const regex = /^\d{9}$/; // Verifica se a string contém exatamente 9 dígitos
    return regex.test(value);
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];  // Captura o arquivo selecionado
    console.log(this.selectedFile);  // Aqui você pode verificar o arquivo
  }
  
  importPDF() {
    if (this.selectedFile) {
      this.controlService.importPDF(this.selectedFile, this.numero_rma)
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

    async sendEmailFinish() {
      try {
        const response = await this.controlService.sendEmailFinish(this.unidade, this.numero_rma);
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
