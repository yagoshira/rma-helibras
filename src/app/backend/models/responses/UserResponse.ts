export class UserResponse {
    usuario: string;
    trocarSenha: boolean;
    idCargo: number;
    status: string;
    nome: string;
    doPicking: boolean; // Novo campo booleano
    foto: string; // Novo campo base64

    constructor(status: string, usuario?, trocarSenha?, idCargo?, nome?, doPicking?, foto?) {
        this.status = status;
        this.usuario = usuario ?? null;
        this.trocarSenha = trocarSenha == "t" ? true : false ?? null;
        this.idCargo = idCargo ?? null;
        this.nome = nome ?? null;
        this.doPicking = doPicking == "t" ? true : false ?? null; // Tratando booleano corretamente
        this.foto = foto ?? null; // Garantindo que o campo foto pode ser opcional
    }
}
