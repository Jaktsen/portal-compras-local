export class ObtenerOfertasxCategoriaFavoritosRequest {
    idCategoria: string;
    codigoCategoria: string;
    numeroLinea: string;
    tmCode: string;
    prepagoCode: string;
    idSesion: string;
    idContrato: string;
    constructor(idCategoria: string, codigoCategoria: string,numeroLinea: string, tmCode: string, prepagoCode: string,idSesion: string, idContrato: string) {
        this.idCategoria = idCategoria;
        this.codigoCategoria = codigoCategoria;
        this.numeroLinea = numeroLinea;
        this.tmCode = tmCode;
        this.prepagoCode = prepagoCode;
        this.idSesion = idSesion;
        this.idContrato = idContrato;
    }
}
