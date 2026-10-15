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

  private getOldDefaultServiceResponse(response: any): any {
    if (!response) {
      return null;
    }

    const comunResponseType = response.comunResponseType;

    if (!comunResponseType) {
      return null;
    }

    const messageResponse = comunResponseType.MessageResponse;

    if (!messageResponse) {
      return null;
    }

    const body = messageResponse.Body;

    if (!body) {
      return null;
    }

    return body.defaultServiceResponse || null;
  }

  private getResponseAudit(response: any): any {
    if (!response) {
      return null;
    }

    return response.responseAudit || null;
  }

  private getDatoClienteValue(datoCliente: any, propertyName: string): any {
    if (!datoCliente) {
      return datoCliente;
    }

    return datoCliente[propertyName];
  }

  private getMensajeRespuesta(response: any): any {
    const responseAudit = this.getResponseAudit(response);

    if (!responseAudit) {
      return null;
    }

    return responseAudit.mensajeRespuesta;
  }


  extractIdRespuesta(response: any) {
    if (!response) {
      return null;
    }

    const responseAudit = this.getResponseAudit(response);

    if (responseAudit) {
      const codigoRespuesta = responseAudit.codigoRespuesta;

      if (
        codigoRespuesta != null &&
        codigoRespuesta !== ''
      ) {
        return codigoRespuesta;
      }
    }

    const oldBody = this.getOldDefaultServiceResponse(response);

    if (oldBody) {
      const oldIdRespuesta = oldBody.idRespuesta;

      if (oldIdRespuesta != null && oldIdRespuesta !== '') {
        return oldIdRespuesta;
      }
    }

    const defaultServiceResponse = response.defaultServiceResponse;

    if (defaultServiceResponse) {
      const defaultIdRespuesta = defaultServiceResponse.idRespuesta;

      if (defaultIdRespuesta != null) {
        return defaultIdRespuesta;
      }
    }

    const responseData = response.responseData;

    if (responseData) {
      const responseDataId = responseData.idRespuesta;

      if (responseDataId != null && responseDataId !== '') {
        return responseDataId;
      }
    }

    return null;
  }

  extractDatosCliente(response: any) {
    if (!response) {
      return null;
    }

    const responseData = response.responseData;

    if (responseData) {
      return responseData;
    }

    const oldBody = this.getOldDefaultServiceResponse(
        response
      );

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
          tipoLinea: this.getDatoClienteValue(datoCliente, 'tipoLinea'),
          tipoCliente: this.getDatoClienteValue(datoCliente, 'tipoCliente'),
          msisdn: this.getDatoClienteValue(datoCliente, 'msisdn'),
          mensaje: this.getMensajeRespuesta(response),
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
  
    this.obtenerClienteNoAutenticadoResponse = {idRespuesta: null, datosCliente: null, errorService: false};

    const urlObtenerClienteNoAutenticado = environment.urlComprasyPAgosWef.obtenerTipoClienteNoAutenticado;

    this.logFlow(
      'obtenerTipoClienteNoAutenticado.request',
      {
        url: urlObtenerClienteNoAutenticado,
        payload: requestClienteNoAutenticado
      }
    );

    this.wcs
      .post(
        urlObtenerClienteNoAutenticado,
        requestClienteNoAutenticado
      )
      .subscribe(
        response => {
          const idRespuesta = this.extractIdRespuesta(response);
          const datoCliente = this.extractDatosCliente(response);
          this.obtenerClienteNoAutenticadoResponse.idRespuesta = idRespuesta;
          this.obtenerClienteNoAutenticadoResponse.datosCliente = datoCliente;
          const mensajeRespuesta = this.getMensajeRespuesta(response);
          const mensajeDatoCliente = this.getDatoClienteValue(datoCliente, 'mensaje');
          const tipoLinea = this.getDatoClienteValue(datoCliente, 'tipoLinea' );
          this.logFlow(
            'obtenerTipoClienteNoAutenticado.response',
            {
              idRespuesta,
              tipoLinea,
              tipoCliente: this.getDatoClienteValue(datoCliente, 'tipoCliente'),
              codigoTipoLinea: this.getDatoClienteValue(datoCliente, 'codigoTipoLinea'),
              codigoPlanTarifario: this.getDatoClienteValue(datoCliente, 'codigoPlanTarifario'),
              codigoPlanComercial: this.getDatoClienteValue(datoCliente, 'codigoPlanComercial'),
              pivot: this.getDatoClienteValue(datoCliente, 'pivot'),
              codigoBloqueo: this.getDatoClienteValue(datoCliente, 'codigoBloqueo'),
              msisdn: this.getDatoClienteValue(datoCliente, 'msisdn'),
              mensaje: mensajeRespuesta || mensajeDatoCliente,
              esPostpago: String(tipoLinea) === Constantes.TIPOS_LINEA.POSTPAGO,
              raw: response
            }
          );

          if (Number(idRespuesta) === 0 && datoCliente) {
            this.prepararObjetoCompartido(
              datoCliente,
              requestClienteNoAutenticado
                .autenticado,
              this.sessionService.getSessionId()
            );
          } else {
            this.logFlow(
              'obtenerTipoClienteNoAutenticado.idRespuestaNoExito',
              {
                idRespuesta,
                tipoLinea,
                hint:
                  Number(idRespuesta) ===
                  Constantes.WPSCodigoError.value
                    .idFijaSinPaquetes
                    ? 'codigo 8 muestra la pantalla Tu servicio no tiene paquetes de compra'
                    : 'codigo distinto de 0, no se cargan paquetes'
              }
            );
          }

          callback();
        },
        error => {
          this.logFlow(
            'obtenerTipoClienteNoAutenticado.error',
            error
          );

          this.obtenerClienteNoAutenticadoResponse
            .errorService = true;

          callback();
        }
      );
  }

}
