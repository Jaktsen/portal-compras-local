export class RecomendadoRequest {
    msisdn: string;
    codigocaptcha: string;
    fuenteIngreso: string;
    autenticado: boolean;
    isPontisEnabled: string;
    tipoLinea: string;
    idSesion: string;
    codigoPlanTarifario: string;
    codigoPlanComercial: string;
    contractNumber: string;

    constructor(misdn: string, codigocaptcha: string, fuenteIngreso: string, autenticado: boolean, isPontisEnabled: string, tipoLinea?: string, idSesion?: string, codigoPlanTarifario?: string, codigoPlanComercial?: string, contractNumber?: string) {
        this.msisdn = misdn;
        this.codigocaptcha = codigocaptcha;
        this.fuenteIngreso = fuenteIngreso;
        this.autenticado = autenticado;
        this.isPontisEnabled = isPontisEnabled;
        this.tipoLinea = tipoLinea || '';
        this.idSesion = idSesion || '';
        this.codigoPlanTarifario = codigoPlanTarifario || '';
        this.codigoPlanComercial = codigoPlanComercial || '';
        this.contractNumber = contractNumber || '';
    }
}
