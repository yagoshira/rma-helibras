export class ProcessesResponse {
  id: any;
  core_revisao: string;
  local: String;
  numero_rma: string;
  status: string;
  pn_fab: string;
  pn_sap: string;
  n_gmm: string;
  usuario: string;
  data_ev: Date;
  observacao: string;
  data_pendente: Date;
  data_entrada: Date;   
  data_qualidade: Date;
  data_importacao: Date;
  pause_crono: Boolean;
  linhas: string;
  serial: string;
  expiredTime: any;
  responsavel: string;
  selected?: boolean; 
  lote: string;
  ov: string;
  dono_processo: string;

  constructor(id, core_revisao ,local, numero_rma, status, pn_fab, pn_sap, n_gmm, usuario, data_ev, observacao, data_pendente, data_entrada, data_qualidade, data_importacao, pause_crono, linhas, serial, expiredTime, responsavel, selected, lote, ov, dono_processo ) {
    this.id = id;
    this.core_revisao = core_revisao;
    this.local = local;
    this.numero_rma = numero_rma;
    this.status = status;
    this.pn_fab = pn_fab;
    this.pn_sap = pn_sap;
    this.n_gmm = n_gmm;
    this.usuario = usuario;
    this.data_ev = data_ev;
    this.observacao = observacao;
    this.data_pendente = data_pendente;
    this.data_entrada = data_entrada;
    this.data_qualidade = data_qualidade;
    this.data_importacao = data_importacao;
    this.pause_crono = pause_crono;
    this.linhas = linhas;
    this.serial = serial;
    this.expiredTime = expiredTime;
    this.responsavel = responsavel;
    this.selected = selected;
    this.lote = lote;
    this.ov = ov;
    this.dono_processo = dono_processo;
  }
}
