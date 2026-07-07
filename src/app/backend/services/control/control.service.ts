import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ProcessesResponse } from '../../models/responses/ProcessesResponse';
import { SharedDataService } from '../shared/shared-data.service';
import { Observable } from 'rxjs';
import { HourlyReportResponse } from '../../models/responses/HourlyReportResponse';

const API_URL = 'https://helibras.cevalogsv.com';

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
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getProcesses.php').toPromise()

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
                                         element.ov,
                                         element.dono_processo))
      });
    }
    return array
  }

  public async getProcessosConcluidos(unidade: any) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getConcluidos.php').toPromise()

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
                                         element.ov,
                                         element.dono_processo))
      });
    }
    return array
  }

  public async getPreviousStatus(unidade: any, request) {
    var response = await this.http.post<any>('https://helibras.cevalogsv.com/rma/api/getPreviousStatus.php', request).toPromise()

    return response
  }

public async updateStatus(unidade: any, request: any) {
  try {
    const response = await this.http
      .post('https://helibras.cevalogsv.com/rma/api/updateStatus.php', request, {
        responseType: 'text'
      })
      .toPromise();

    return JSON.parse(response);

  } catch (error: any) {
    // error.error já é a string '{"error":"mensagem..."}'
    const errorBody = JSON.parse(error.error);
    throw new Error(errorBody.error);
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
        'https://helibras.cevalogsv.com/rma/api/updateSelected.php', 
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

  return this.http.post('https://helibras.cevalogsv.com/rma/api/import_pdf.php', formData);  // Substitua pela URL correta do backend
}


  public async receive(unidade: any, request) {
    var response = await this.http.post('https://helibras.cevalogsv.com/rma/api/updateReceive.php', request).toPromise()
  }

  public async getLabel(unidade: any, request) {
    var response = await this.http.post('https://helibras.cevalogsv.com/rma/api/label.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabel10x15(unidade: any, request) {
    var response = await this.http.post('https://helibras.cevalogsv.com/rma/api/label_10x15.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabel10x10(unidade: any, request) {
    var response = await this.http.post('https://helibras.cevalogsv.com/rma/api/label_10x10.php', request, { responseType: 'blob' as 'json' }).toPromise()

    return response
  }

  public async getLabelSelected(unidade: any, remessas: any[]) { 
    const request = { remessas };
    const response = await this.http.post('https://helibras.cevalogsv.com/rma/api/label_select.php', request, { responseType: 'blob' as 'json' }).toPromise();
    
    return response;
  }
  
public async deleteProcess(unidade: any, id: number): Promise<any> {
  try {
    const response = await this.http.delete(
      'https://helibras.cevalogsv.com/rma/api/deleteProcess.php',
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
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailList.php?remessa=' + request).toPromise()

    return response
  }

  public getColaboradoresPicking() {
    return this.http.get<any[]>('https://helibras.cevalogsv.com/rma/api/getColaboradoresPicking.php');
  }
  
  
  public async getEmailAll(unidade: any) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailAll.php').toPromise()

    return response
  }

  public async getEmailFinish(unidade: any) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailFinish.php').toPromise()

    return response
  }

  public async getEmailHH(unidade: any) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmail_HH.php').toPromise()

    return response
  }

  public async cadEmail(unidade: any, remessa, email) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailList.php?remessa=' + remessa + '&email=' + email).toPromise()

    return response
  }
  public async cadEmailAll(unidade: any, email) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailAll.php?email=' + email).toPromise()

    return response
  }

  public async cadEmailFinish(unidade: any, email) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmailFinish.php?email=' + email).toPromise()

    return response
  }

  public async cadEmailHH(unidade: any, email) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getEmail_HH.php?email=' + email).toPromise()

    return response
  }

  public async deleteEmail(id) {
    var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/deleteEmail.php?id=' + id).toPromise()
  }

  public async sendEmail(unidade: any, id) {
    if (id != '') {
      var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/envio.php?id=' + id).toPromise()
    } else {
      var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/envio.php').toPromise()
    }
    return response
  }

  public async sendEmailFinish(unidade: any, id) {
    if (id != '') {
      var response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/envio_finish.php?id=' + id).toPromise()
    return response
  }
}

  public async processosCad(unidade: any, request) {
    var response = await this.http.post('https://helibras.cevalogsv.com/rma/api/setProcessosCad.php', request).toPromise()
    return response
  }

  public async getDimensoes(unidade: any): Promise<any> {
    try {
      const response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/dimensoes.php').toPromise();
      return response;
    } catch (error) {
      console.error('Erro ao obter dimensões:', error);
      throw error;
    }
  }

  public async getResults(unidade: string = 'TODOS') {
    const url = `https://helibras.cevalogsv.com/rma/api/getResults.php?unidade=${unidade}`;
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
    const url = `https://helibras.cevalogsv.com/rma/api/getPickingData.php?data=${data}&unidade=${unidade}`;
    return this.http.get<any>(url);
  }


  setPickingMeta(meta: number): Observable<any> {
    return this.http.post(`https://helibras.cevalogsv.com/rma/api/set_meta.php`, { meta });
  }

  public async getMetaDiaria(): Promise<number> {
    try {
      const response = await this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getMeta.php').toPromise();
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
      const response = await this.http.post<any>('https://helibras.cevalogsv.com/rma/api/verificarDisponibilidade.php', {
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
    return this.http.get<HourlyReportResponse>('https://helibras.cevalogsv.com/rma/api/data_hh.php');
  }

    public getProcessHistory(unidade: string, processId: number): Observable<any> {
    return this.http.get<any>('https://helibras.cevalogsv.com/rma/api/getProcessHistory.php');
  }
  

}
  

