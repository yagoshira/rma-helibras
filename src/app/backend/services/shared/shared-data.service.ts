import { Injectable } from '@angular/core';
import { UserResponse } from '../../models/responses/UserResponse';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {
  private userKey = 'userData'; // Chave para armazenar os dados do usuário no localStorage
  private unitKey = 'unitData'; // Chave para armazenar a unidade no localStorage

  constructor() { }

  // Salva o usuário no localStorage
  setUser(user: UserResponse) {
    localStorage.setItem(this.userKey, JSON.stringify(user)); // Armazena o usuário como JSON
  }

  // Salva a unidade no localStorage
  setUnit(unit: string) { // Alterado para 'string'
    localStorage.setItem(this.unitKey, unit); // Armazena a unidade
  }

  // Recupera a unidade do localStorage
  getUnit() {
    return localStorage.getItem(this.unitKey); // Retorna a unidade
  }

  // Recupera o usuário do localStorage
  getUser(): UserResponse | null {
    const user = localStorage.getItem(this.userKey); // Tenta recuperar o usuário
    return user ? JSON.parse(user) : null; // Retorna o usuário ou null se não existir
  }

  // Limpa os dados do usuário e da unidade do localStorage
  clearUser() {
    localStorage.removeItem(this.userKey); // Remove os dados do usuário
    localStorage.removeItem(this.unitKey); // Remove a unidade
  }

  // Verifica se o usuário está autenticado
  isAuthenticated(): boolean {
    return this.getUser() !== null; // Retorna true se o usuário estiver logado
  }
}
