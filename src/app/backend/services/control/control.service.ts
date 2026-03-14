import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ProcessesResponse } from '../../models/responses/ProcessesResponse';
import { SharedDataService } from '../shared/shared-data.service';
import { Observable } from 'rxjs';
import { HourlyReportResponse } from '../../models/responses/HourlyReportResponse';


@Injectable({
  providedIn: 'root'
})
export class ControlService {
  unit: String


  constructor(
    private http: HttpClient,
    private sharedDataService: SharedDataService
  ) {
    // this.unit = this.sharedDataService.getUnit()
  }

  

  public async getProcessos(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getProcesses.php').toPromise()

    var array: Array<ProcessesResponse> = [];

    if (response != null) {
      response.forEach(element => {
        array.push(new ProcessesResponse(element.id,
                                         element.core_revisao,
                                         element.local, 
                                         element.numero_rma, 
                                         element.status, 
                                         element.pn_fab, 
                                         element.pn_sap, 
                                         element.n_gmm, 
                                         element.usuario,  
                                         element.data_ev, 
                                         element.observacao, 
                                         element.data_pendente, 
                                         element.data_entrada, 
                                         element.data_qualidade, 
                                         element.data_importacao, 
                                         element.pause_crono, 
                                         element.linhas, 
                                         element.serial,  
                                         element.expiredTime,
                                         element.responsavel, 
                                         element.selected,
                                         element.lote,
                                         element.ov))
      });
    }
    return array
  }

  public async getProcessosConcluidos(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getConcluidos.php').toPromise()

    var array: Array<ProcessesResponse> = [];

    if (response != null) {
      response.forEach(element => {
        array.push(new ProcessesResponse(element.id,
                                         element.core_revisao,
                                         element.local, 
                                         element.numero_rma, 
                                         element.status, 
                                         element.pn_fab, 
                                         element.pn_sap, 
                                         element.n_gmm, 
                                         element.usuario,  
                                         element.data_ev, 
                                         element.observacao, 
                                         element.data_pendente, 
                                         element.data_entrada, 
                                         element.data_qualidade, 
                                         element.data_importacao, 
                                         element.pause_crono, 
                                         element.linhas, 
                                         element.serial,  
                                         element.expiredTime,
                                         element.responsavel, 
                                         element.selected,
                                         element.lote,
                                         element.ov))
      });
    }
    return array
  }

  public async getPreviousStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://cevalogsv.com/helibras/rma/api/helibras/getPreviousStatus.php', request).toPromise()

    return response
  }

public async updateStatus(unidade: any, request: any) {
  try {
    const response = await this.http
      .post('https://cevalogsv.com/helibras/rma/api/helibras/updateStatus.php', request, {
        responseType: 'text' // ← MUDAR para 'text' para evitar erro de parse
      })
      .toPromise();

    // Tentar parsear como JSON
    try {
      return JSON.parse(response);
    } catch (e) {
      // Se não for JSON válido, retornar como erro
      throw new Error('Resposta inválida do servidor: ' + response);
    }
  } catch (error: any) {
    console.error('Erro no updateStatus:', error);
    
    // Se for erro de HTTP (como 400, 500)
    if (error.status) {
      try {
        const errorBody = JSON.parse(error.error);
        throw new Error(errorBody.error || 'Erro na atualização do status');
      } catch (e) {
        throw new Error(error.error || error.message || 'Falha na atualização do status.');
      }
    }
    
    // Se já for um Error object
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('Falha na atualização do status.');
  }
}

  public async updateSelected(selectedProcesses: any[], status: string, user: string, colaborador?: any, horario?: any) {
    try {
      const request = {
        remessas: selectedProcesses.map((process) => process.remessa),
        status,
        user
      };
  
      // Apenas envia colaborador e horário se for necessário
      if (status === 'HEIJUNKA') {
        request['colaborador'] = colaborador;
        request['horario'] = horario;
      }
  
      const response = await this.http.post<any>(
        'https://cevalogsv.com/helibras/rma/api/helibras/updateSelected.php', 
        request
      ).toPromise();
  
      return response;
    } catch (error) {
      if (error.error && error.error.error) {
        throw new Error(error.error.error);
      }
      throw new Error('Falha na atualização do status.');
    }
  }
  
  

importPDF(file: File, remessa: string): Observable<any> {
  const formData = new FormData();
  formData.append('pdf', file, file.name);
  formData.append('remessa', remessa);

  return this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/import_pdf.php', formData);  // Substitua pela URL correta do backend
}


  public async receive(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/updateReceive.php', request).toPromise()
  }

  public async getLabel(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/label.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabel10x15(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/label_10x15.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabel10x10(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/label_10x10.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabelSelected(unidade: any, remessas: any[]) { 
    const request = { remessas };
    const response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/label_select.php', request, { responseType: 'blob' as 'json' }).toPromise();
    
    return response;
  }
  
public async deleteProcess(unidade: any, id: number): Promise<any> {
  try {
    const response = await this.http.delete(
      'https://cevalogsv.com/helibras/rma/api/helibras/deleteProcess.php',
      {
        body: id.toString(), // DELETE com body
        responseType: 'json'
      }
    ).toPromise();
    
    return response;
  } catch (error) {
    console.error('Erro ao excluir processo:', error);
    throw error;
  }
}

  public async getEmail(unidade: any, request) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailList.php?remessa=' + request).toPromise()

    return response
  }

  public getColaboradoresPicking() {
    return this.http.get<any[]>('https://cevalogsv.com/helibras/rma/api/helibras/getColaboradoresPicking.php');
  }
  
  
  public async getEmailAll(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailAll.php').toPromise()

    return response
  }

  public async getEmailFinish(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailFinish.php').toPromise()

    return response
  }

  public async getEmailHH(unidade: any) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmail_HH.php').toPromise()

    return response
  }

  public async cadEmail(unidade: any, remessa, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailList.php?remessa=' + remessa + '&email=' + email).toPromise()

    return response
  }
  public async cadEmailAll(unidade: any, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailAll.php?email=' + email).toPromise()

    return response
  }

  public async cadEmailFinish(unidade: any, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmailFinish.php?email=' + email).toPromise()

    return response
  }

  public async cadEmailHH(unidade: any, email) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getEmail_HH.php?email=' + email).toPromise()

    return response
  }

  public async deleteEmail(unidade: any, id, remessa) {
    var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/deleteEmail.php?id=' + id + '&remessa=' + remessa).toPromise()
  }

  public async sendEmail(unidade: any, id) {
    if (id != '') {
      var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/envio.php?id=' + id).toPromise()
    } else {
      var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/envio.php').toPromise()
    }
    return response
  }

  public async sendEmailFinish(unidade: any, id) {
    if (id != '') {
      var response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/envio_finish.php?id=' + id).toPromise()
    return response
  }
}

  public async processosCad(unidade: any, request) {
    var response = await this.http.post('https://cevalogsv.com/helibras/rma/api/helibras/setProcessosCad.php', request).toPromise()
    return response
  }

  public async getDimensoes(unidade: any): Promise<any> {
    try {
      const response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/dimensoes.php').toPromise();
      return response;
    } catch (error) {
      console.error('Erro ao obter dimensões:', error);
      throw error;
    }
  }

  public async getResults(unidade: string = 'TODOS') {
    const url = `https://cevalogsv.com/helibras/rma/api/helibras/getResults.php?unidade=${unidade}`;
    const response = await this.http.get<any>(url).toPromise();
    
    if (response != null) {
      return {
        programacao_linhas: response.programacao_linhas,
        picking_linhas: response.picking_linhas,
        faturamento_linhas: response.faturamento_linhas,
        conferencia_linhas: response.conferencia_linhas,
        concluido_linhas: response.concluido_linhas
      };
    }
  
    return null;
  }

  getPickingData(data: string, unidade: string = ''): Observable<any> {
    const url = `https://cevalogsv.com/helibras/rma/api/helibras/getPickingData.php?data=${data}&unidade=${unidade}`;
    return this.http.get<any>(url);
  }


  setPickingMeta(meta: number): Observable<any> {
    return this.http.post(`https://cevalogsv.com/helibras/rma/api/helibras/set_meta.php`, { meta });
  }

  public async getMetaDiaria(): Promise<number> {
    try {
      const response = await this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getMeta.php').toPromise();
      if (response && response.meta) {
        return response.meta; // Retorna a meta diária
      } else {
        throw new Error('Meta não encontrada para o dia atual.');
      }
    } catch (error) {
      console.error('Erro ao buscar a meta diária:', error);
      throw error;
    }
  }

  public async verificarDisponibilidade(colaborador: string, horario: string): Promise<boolean> {
    try {
      const response = await this.http.post<any>('https://cevalogsv.com/helibras/rma/api/helibras/verificarDisponibilidade.php', {
        colaborador,
        horario
      }).toPromise();
  
      if (response && response.disponivel !== undefined) {
        return response.disponivel; // Retorna true ou false
      } else {
        throw new Error('Erro ao verificar disponibilidade.');
      }
    } catch (error) {
      console.error('Erro ao verificar disponibilidade:', error);
      throw error;
    }
  }

  public getHourlyReport(): Observable<HourlyReportResponse> {
    return this.http.get<HourlyReportResponse>('https://cevalogsv.com/helibras/rma/api/helibras/data_hh.php');
  }

    public getProcessHistory(unidade: string, processId: number): Observable<any> {
    return this.http.get<any>('https://cevalogsv.com/helibras/rma/api/helibras/getProcessHistory.php');
  }
  

}
  

