import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserCreateRequest } from '../../models/requests/UserCreateRequest';
import { UserRequest } from '../../models/requests/UserRequest';
import { UserResponse } from '../../models/responses/UserResponse';
import { SharedDataService } from '../shared/shared-data.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  unit: String
  constructor(
    private http: HttpClient,
    private sharedDataService: SharedDataService
  ) {
    // this.unit = this.sharedDataService.getUnit()
  }

  public async getUser(unidade: any, userRequest: UserRequest) {
    var response = await this.http.post(
        'https://cevalogsv.com/helibras/programacao/api/helibras/login/getUser.php',
        userRequest
    ).toPromise();

    var user: UserResponse;

    if (response == null) {
        return null;
    } else if (response == 'PASSWORD_ERROR') {
        user = new UserResponse('PW_ERROR');
        return user;
    } else {
        user = new UserResponse(
            'OK',
            response[0].usuario,
            response[0].trocar_senha,
            response[0].cargo_id,
            response[0].nome,
            response[0].do_picking, // Novo campo booleano
            response[0].foto // Novo campo base64
        );
        return user;
    }
}


  public async updatePassword(unidade: any, userRequest: UserRequest) {
    var response = await this.http.post('https://cevalogsv.com/helibras/programacao/api/helibras/login/updatePassword.php', userRequest).toPromise()

    return response;
  }

  public async getUsers(unidade: any) {
    var response = await this.http.get<any>(
        'https://cevalogsv.com/helibras/programacao/api/helibras/login/getUsers.php'
    ).toPromise();

    var users: Array<UserResponse> = [];

    response.forEach(element => {
        users.push(new UserResponse(
            'ok',
            element.usuario,
            element.trocar_senha,
            element.cargo_id, // Corrigido para cargo_id
            element.nome,
            element.do_picking, // Novo campo booleano
            element.foto // Novo campo base64
        ));
    });

    return users;
}


  async addUser(unidade:any, request: UserCreateRequest) {
    var response = this.http.post('https://cevalogsv.com/helibras/programacao/api/helibras/login/addUser.php', request).toPromise()

    return response;
  }

  async updateUser(unidade: any, request: UserCreateRequest) {
    console.log('Enviando request:', request);  // Verifique aqui o conteúdo

    var response = await this.http.post(
        'https://cevalogsv.com/helibras/programacao/api/helibras/login/updateUser.php',
        request
    ).toPromise();

    console.log('Resposta da API:', response); // Verifique a resposta da API

    return response;
}




  async deleteUser(unidade: any, user: UserResponse) {
    var response = this.http.post('https://cevalogsv.com/helibras/programacao/api/helibras/login/deleteUser.php', user).toPromise()

    return response;
  }
}
