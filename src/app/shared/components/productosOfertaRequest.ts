export class ProductosOfertaRequest {
    idCategoria: string;
    codigoCategoria: string;
    numeroLinea: string;
    tmCode: string;
    prepagoCode: string;
    idSesion: string;
    idContrato: string;
    constructor(categoriaSeleccionada: any, numeroLinea: string, tmCode: string, prepagoCode: string,idSesion: string, idContrato: string,zona?: string) {
        this.idCategoria = categoriaSeleccionada.idCategoriaDeCompra;
        if (zona !== '' && zona !== undefined) {
            this.codigoCategoria = zona;
        } else {
            this.codigoCategoria = categoriaSeleccionada.codCategoria;
        }
        this.numeroLinea = numeroLinea;
        this.tmCode=tmCode;
        this.prepagoCode = prepagoCode;
        this.idSesion = idSesion;
        this.idContrato = idContrato;
    }
}
