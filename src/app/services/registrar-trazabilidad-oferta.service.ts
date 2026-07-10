import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';

@Injectable({
  providedIn: 'root'
})
export class RegistrarTrazabilidadOfertaService {

  public registrarTrazabilidadResponse = {
    codigoRespuesta: null,
    idTransaccion: null,
    mensajeRespuesta: null,
    errorService: false
  };

  constructor(private readonly wcs: WefClientService) { }

  registrarTrazabilidadOferta(data: RegistrarTrazabilidadOfertaRequest, callback) {
    const url = environment.urlComprasyPAgosWef.registrarTrazabilidadOferta;
    console.log('registrarTrazabilidadOferta > request:', data);
    this.wcs.post(url, data).subscribe(
      response => {
        console.log('registrarTrazabilidadOferta > response:', response);
        const responseAudit = response.registrarTrazabilidadResponse.responseAudit;
        this.registrarTrazabilidadResponse.codigoRespuesta = responseAudit.codigoRespuesta;
        this.registrarTrazabilidadResponse.idTransaccion   = responseAudit.idTransaccion;
        this.registrarTrazabilidadResponse.mensajeRespuesta = responseAudit.mensajeRespuesta;
        this.registrarTrazabilidadResponse.errorService    = false;
        callback();
      },
      error => {
        console.log('registrarTrazabilidadOferta > error:', error);
        this.registrarTrazabilidadResponse.codigoRespuesta  = null;
        this.registrarTrazabilidadResponse.idTransaccion    = null;
        this.registrarTrazabilidadResponse.mensajeRespuesta = null;
        this.registrarTrazabilidadResponse.errorService     = true;
        callback();
      }
    );
  }

}

export interface RegistrarTrazabilidadOfertaRequest {
  idSesion:    string;
  idProducto:  number;
  linea:       string;
  canal:       number;
  idTipoLinea: number;
  autenticado: boolean;
}
