export class UserCreateRequest {
    username: string;
    password: string;
    cargo: number;
    nome: string;
    do_picking: boolean; // Novo campo booleano
    foto: string; // Novo campo base64

    constructor(username: string, password: string, cargo: number, nome: string, do_picking: boolean, foto: string) {
        this.username = username;
        this.password = password;
        this.cargo = cargo;
        this.nome = nome;
        this.do_picking = do_picking;
        this.foto = foto;
    }
}
