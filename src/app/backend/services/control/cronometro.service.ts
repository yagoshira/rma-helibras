// cronometro.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root', // O serviço será singleton e disponível em toda a aplicação
})
export class CronometroService {
  private cronometroParado: boolean = false;

  setCronometroParado(value: boolean) {
    this.cronometroParado = value;
  }

  isCronometroParado(): boolean {
    return this.cronometroParado;
  }
}
