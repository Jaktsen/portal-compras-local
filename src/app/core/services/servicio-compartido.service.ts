import { Injectable } from '@angular/core';
import { Constantes } from 'src/app/services/constants';

@Injectable({
  providedIn: 'root'
})
export class ServicioCompartidoService {
  msisdn = '';
  idProductoServicio = '';
  fuenteIngreso = '';
  autenticado = false;
  esMiClaro = '';
  tipoLinea = '';
  tipoCliente = '';
  tipoPermiso = '';
  planRoaming = '';
  codigoPlanComercial = '';
  codigoPlanTarifario = '';
  embedded = false;
  idSesion = '';
  captcha = '';

  canal = '';
  isAdmin = '0';
  isblockCR = false;
  isIFILTE = false;
  codigoBloqueo = '';
  recarga = false;
  isRechargeAnonymous = false;
  tipoVal: any;

  isONE = false;
  codigoTipoPlan = '';
  codigoTipoLinea = '';
  contractNumber = '';
  csIdPub = '';
  numeroDocumento = '';
  tipoDocumento = '';
  tipoDocumentoEnc = '';
  numeroDocumentoEnc = '';

  // Campos adicionales
  idCuenta = '';
  idRecibo = '';
  custCode = '';
  codCliente = '';
  emailNotificacion = '';
  origen = '';
  pivot='';

  constructor() {
    this.restoreDocumentoEnc();
  }

  actualizarDatos(objDatosCliente) {
    this.msisdn = objDatosCliente.msisdn;
    this.idProductoServicio = objDatosCliente.idProductoServicio;
    this.fuenteIngreso = objDatosCliente.fuenteIngreso;
    this.autenticado = objDatosCliente.autenticado;
    this.esMiClaro = objDatosCliente.esMiClaro;
    this.tipoCliente = objDatosCliente.tipoCliente;
    this.tipoLinea = objDatosCliente.tipoLinea;
    this.tipoPermiso = objDatosCliente.tipoPermiso;
    this.planRoaming = objDatosCliente.planRoaming;
    this.codigoPlanComercial = objDatosCliente.codigoPlanComercial;
    this.codigoPlanTarifario = objDatosCliente.codigoPlanTarifario;
    this.codigoBloqueo = objDatosCliente.codigoBloqueo;

    this.codigoTipoLinea = objDatosCliente.codigoTipoLinea;
    this.codigoTipoPlan = objDatosCliente.codigoTipoPlan;
    this.pivot=objDatosCliente.pivot;
  

    this.isONE = objDatosCliente.pivot != null && objDatosCliente.pivot == '1';
    if (objDatosCliente.canal != undefined && objDatosCliente.canal != null && objDatosCliente != '') {
      this.canal = objDatosCliente.canal;
    }

    if (objDatosCliente.msisdn !== null && objDatosCliente.msisdn !== undefined) {
      if (objDatosCliente.msisdn.substring(0, 1) === '8' && objDatosCliente.msisdn.length == 9) {
        this.isIFILTE = true;
      } else {
        this.isIFILTE = false;
      }
    }

    //this.codigoContrato = objDatosCliente.contractNumber;
    this.contractNumber = objDatosCliente.contractNumber;
    this.csIdPub = objDatosCliente.csIdPub;
    this.numeroDocumento = objDatosCliente.numeroDocumento;
    this.tipoDocumento = objDatosCliente.tipoDocumento;
    this.tipoDocumentoEnc = objDatosCliente.tipoDocumentoEnc != null
      ? objDatosCliente.tipoDocumentoEnc
      : this.tipoDocumentoEnc;
    this.numeroDocumentoEnc = objDatosCliente.numeroDocumentoEnc != null
      ? objDatosCliente.numeroDocumentoEnc
      : this.numeroDocumentoEnc;
    this.persistDocumentoEnc();
    this.idCuenta = objDatosCliente.idCuenta;
    this.idRecibo = objDatosCliente.idRecibo;
    this.custCode = objDatosCliente.custCode;
    this.codCliente = objDatosCliente.codCliente;
    this.origen = objDatosCliente.origen;
    this.emailNotificacion = objDatosCliente.emailNotificacion;
    this.idSesion = objDatosCliente.idSesion;
  }

  isRecargas() {
    if (Constantes.PORTAL_FLOW.RECARGAS_CANALES.includes(this.canal) && this.recarga) {
      return true;
    } else {
      return false;
    }
  }

  getTipoDocumentoEnc(): string {
    return this.tipoDocumentoEnc
      || window.sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC)
      || Constantes.EMPTY_STRING;
  }

  getNumeroDocumentoEnc(): string {
    return this.numeroDocumentoEnc
      || window.sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC)
      || Constantes.EMPTY_STRING;
  }

  private persistDocumentoEnc() {
    window.sessionStorage.setItem(Constantes.TIPO_DOCUMENTO_ENC, this.tipoDocumentoEnc || Constantes.EMPTY_STRING);
    window.sessionStorage.setItem(Constantes.NUMERO_DOCUMENTO_ENC, this.numeroDocumentoEnc || Constantes.EMPTY_STRING);
  }

  private restoreDocumentoEnc() {
    this.tipoDocumentoEnc = window.sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC) || Constantes.EMPTY_STRING;
    this.numeroDocumentoEnc = window.sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC) || Constantes.EMPTY_STRING;
  }

}
