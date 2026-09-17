import { ServicioCompartidoService } from './../core/services/servicio-compartido.service';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';
import { Constantes } from './constants';
import { IdentificarUsuarioRequest } from '../shared/components/identificarUsuarioRequest';
import { DatosClienteNoAutenticadoRequest } from '../shared/components/datosClienteNoAutenticadoRequest';
import { SessionService } from '../services/session';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  public obtenerTipoUsuarioResponse: any = {
    idRespuesta: null,
    datosCliente: null,
    errorService: false
  };

   public obtenerClienteNoAutenticadoResponse: any = {
     idRespuesta: null,
     datosCliente: null,
    errorService: false
  };


  constructor(private readonly wcs: WefClientService, public scs: ServicioCompartidoService, public sessionService: SessionService) { }

  private logFlow(step: string, data?: any) {
    console.log(`[PortalRecargas][${step}]`, data !== undefined ? data : '');
  }

  extractIdRespuesta(response: any) {
    if (!response) {
      return null;
    }
    if (response.responseAudit && response.responseAudit.codigoRespuesta != null && response.responseAudit.codigoRespuesta !== '') {
      return response.responseAudit.codigoRespuesta;
    }
    const oldBody = response.comunResponseType
      && response.comunResponseType.MessageResponse
      && response.comunResponseType.MessageResponse.Body
      && response.comunResponseType.MessageResponse.Body.defaultServiceResponse;
    if (oldBody && oldBody.idRespuesta != null && oldBody.idRespuesta !== '') {
      return oldBody.idRespuesta;
    }
    if (response.defaultServiceResponse && response.defaultServiceResponse.idRespuesta != null) {
      return response.defaultServiceResponse.idRespuesta;
    }
    if (response.responseData && response.responseData.idRespuesta != null && response.responseData.idRespuesta !== '') {
      return response.responseData.idRespuesta;
    }
    return null;
  }

  extractDatosCliente(response: any) {
    if (!response) {
      return null;
    }
    if (response.responseData) {
      return response.responseData;
    }
    const oldBody = response.comunResponseType
      && response.comunResponseType.MessageResponse
      && response.comunResponseType.MessageResponse.Body
      && response.comunResponseType.MessageResponse.Body.defaultServiceResponse;
    if (oldBody) {
      return oldBody;
    }
    return null;
  }

  prepararObjetoCompartido(datoCliente, autenticado,idSesion) {
    const objDatosCliente = {
        msisdn: datoCliente.msisdn,
        idProductoServicio: '51' + datoCliente.msisdn,
        fuenteIngreso: 'OTRO',
        autenticado,
        esMiClaro: datoCliente.emailClaro,
        tipoLinea: datoCliente.tipoLinea,
        tipoCliente: datoCliente.tipoCliente,
        tipoPermiso: Constantes.WPSTipoPermiso.value.administrador,
        planRoaming: datoCliente.planRoaming,
        codigoPlanComercial: datoCliente.codigoPlanComercial,
        codigoPlanTarifario: datoCliente.codigoPlanTarifario,
        canal: datoCliente.canal,
        codigoBloqueo: datoCliente.codigoBloqueo,
        pivot: datoCliente.pivot,
        codigoTipoLinea: datoCliente.codigoTipoLinea,
        codigoTipoPlan: datoCliente.codigoTipoPlan,
        // CAMPOS ADICICIONALES
        contractNumber:datoCliente.contractNumber,
        csIdPub: datoCliente.csIdPub,
        numeroDocumento: datoCliente.numeroDocumento,
        tipoDocumento: datoCliente.tipoDocumento,
        tipoDocumentoEnc: datoCliente.tipoDocumentoEnc,
        numeroDocumentoEnc: datoCliente.numeroDocumentoEnc,
        idCuenta:datoCliente.idCuenta,
        idRecibo:datoCliente.idRecibo,
        custCode:datoCliente.custCode,
        codCliente:datoCliente.codCliente,
        origen:datoCliente.origen,
        emailNotificacion:datoCliente.emailNotificacion,
        idSesion:idSesion

    };
    this.scs.actualizarDatos(objDatosCliente);
  }


  // login con captcha
  obtenerTipoUsuario(request: IdentificarUsuarioRequest, callback) {
    this.obtenerTipoUsuarioResponse = {
      idRespuesta: null,
      datosCliente: null,
      errorService: false
    };
    const urlObtenerTipoCliente = environment.urlComprasyPAgosWef.obtenerTipoCliente;
    this.logFlow('obtenerTipoUsuario.request', request);
    this.wcs.post(urlObtenerTipoCliente, request).subscribe(
      response => {
        const idRespuesta = this.extractIdRespuesta(response);
        const datoCliente = this.extractDatosCliente(response);
        this.obtenerTipoUsuarioResponse.idRespuesta = idRespuesta;
        this.logFlow('obtenerTipoUsuario.response', {
          idRespuesta,
          tipoLinea: datoCliente && datoCliente.tipoLinea,
          tipoCliente: datoCliente && datoCliente.tipoCliente,
          msisdn: datoCliente && datoCliente.msisdn,
          mensaje: response && response.responseAudit && response.responseAudit.mensajeRespuesta,
          raw: response
        });
        if (Number(idRespuesta) === 0 && datoCliente) {
          this.obtenerTipoUsuarioResponse.datosCliente = datoCliente;
          this.prepararObjetoCompartido(datoCliente, request.autenticado,this.sessionService.getSessionId());
        } else {
          this.obtenerTipoUsuarioResponse.datosCliente = null;
        }
        callback();
      },
      error => {
        this.logFlow('obtenerTipoUsuario.error', error);
        this.obtenerTipoUsuarioResponse.idRespuesta = null;
        this.obtenerTipoUsuarioResponse.datosCliente = null;
        this.obtenerTipoUsuarioResponse.errorService = true
        callback();
      }
    );
  }

  // login sin captcha
  getObtenerTipoClienteNoAutenticado(requestClienteNoAutenticado: DatosClienteNoAutenticadoRequest, callback) {
    this.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: null,
      errorService: false
    };
    const urlObtenerClienteNoAutenticado = environment.urlComprasyPAgosWef.obtenerTipoClienteNoAutenticado;
    this.logFlow('obtenerTipoClienteNoAutenticado.request', {
      url: urlObtenerClienteNoAutenticado,
      payload: requestClienteNoAutenticado
    });
    this.wcs.post(urlObtenerClienteNoAutenticado, requestClienteNoAutenticado).subscribe(
      response => {
       const idRespuesta = this.extractIdRespuesta(response);
       const datoCliente = this.extractDatosCliente(response);
        this.obtenerClienteNoAutenticadoResponse.idRespuesta = idRespuesta;
        this.obtenerClienteNoAutenticadoResponse.datosCliente = datoCliente;
        this.logFlow('obtenerTipoClienteNoAutenticado.response', {
          idRespuesta,
          tipoLinea: datoCliente && datoCliente.tipoLinea,
          tipoCliente: datoCliente && datoCliente.tipoCliente,
          codigoTipoLinea: datoCliente && datoCliente.codigoTipoLinea,
          codigoPlanTarifario: datoCliente && datoCliente.codigoPlanTarifario,
          codigoPlanComercial: datoCliente && datoCliente.codigoPlanComercial,
          pivot: datoCliente && datoCliente.pivot,
          codigoBloqueo: datoCliente && datoCliente.codigoBloqueo,
          msisdn: datoCliente && datoCliente.msisdn,
          mensaje: (response && response.responseAudit && response.responseAudit.mensajeRespuesta)
            || (datoCliente && datoCliente.mensaje),
          esPostpago: String(datoCliente && datoCliente.tipoLinea) === Constantes.TIPOS_LINEA.POSTPAGO,
          raw: response
        });
        if (Number(idRespuesta) === 0 && datoCliente) {
              this.prepararObjetoCompartido(datoCliente, requestClienteNoAutenticado.autenticado,this.sessionService.getSessionId());
        } else {
          this.logFlow('obtenerTipoClienteNoAutenticado.idRespuestaNoExito', {
            idRespuesta,
            tipoLinea: datoCliente && datoCliente.tipoLinea,
            hint: Number(idRespuesta) === Constantes.WPSCodigoError.value.idFijaSinPaquetes
              ? 'codigo 8 muestra la pantalla Tu servicio no tiene paquetes de compra'
              : 'codigo distinto de 0, no se cargan paquetes'
          });
        }
        callback();
      },
      error => {
        this.logFlow('obtenerTipoClienteNoAutenticado.error', error);
        this.obtenerClienteNoAutenticadoResponse.errorService = true
        callback();
      }
    );

  }

}
