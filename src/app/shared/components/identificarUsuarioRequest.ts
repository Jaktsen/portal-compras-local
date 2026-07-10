export class IdentificarUsuarioRequest {
    msisdn: string;
    codigocaptcha: string;
    codigocaptchasesion: string;
    fuenteIngreso: string;
    autenticado: boolean;

    constructor(misdn: string, codigocaptcha: string, codigocaptchasesion: string, fuenteIngreso: string, autenticado: boolean ) {
        this.msisdn = misdn;
        this.codigocaptcha = codigocaptcha;
        this.codigocaptchasesion=codigocaptchasesion
        this.fuenteIngreso = fuenteIngreso;
        this.autenticado = autenticado;
    }
}
