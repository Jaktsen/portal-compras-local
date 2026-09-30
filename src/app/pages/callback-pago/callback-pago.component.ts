import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Constantes } from 'src/app/services/constants';
import { MotorPagosGatewayService } from 'src/app/services/motor-pagos-gateway.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-callback-pago',
  templateUrl: './callback-pago.component.html',
  styleUrls: ['./callback-pago.component.scss']
})
export class CallbackPagoComponent implements OnInit {
  mostrarLoading = true;
  esExito = false;
  esError = false;
  nroOrden = '';
  idTransaccion = '';
  codigo = '';
  mensaje = '';
  token = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private motorPagosGateway: MotorPagosGatewayService
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const isIframe = window.parent && window.parent !== window;
      const requestFin = this.leerRequestFin();
      if (!isIframe && requestFin) {
        this.motorPagosGateway.callbackPago(requestFin).subscribe(
          (response) => this.cerrarFlujo(params, response),
          () => this.cerrarFlujo(params, null)
        );
        return;
      }
      this.cerrarFlujo(params, null);
    });
  }

  private cerrarFlujo(params: any, apiResponse: any) {
      const merged = this.mezclarParametros(params);
      this.nroOrden = merged.nroOrden;
      this.idTransaccion = merged.idTransaccion;
      this.codigo = merged.codigo;
      this.mensaje = merged.mensaje;
      this.token = merged.token || this.recuperarTokenSesion();

      const respuestaMotor = this.normalizarRespuestaApi(apiResponse) || this.extraerRespuestaMotorPagos(params);
      if (respuestaMotor) {
        const audit = respuestaMotor.responseAudit || {};
        const notificacion = this.parseJsonSeguro(
          respuestaMotor.responseData && respuestaMotor.responseData.respuestaNotificacion
        ) || {};
        const defaultResp = notificacion.defaultServiceResponse || {};
        if (!this.idTransaccion && audit.idTransaccion) {
          this.idTransaccion = String(audit.idTransaccion);
        }
        if (!this.codigo && (audit.codigoRespuesta != null || defaultResp.idRespuesta != null)) {
          this.codigo = String(audit.codigoRespuesta != null ? audit.codigoRespuesta : defaultResp.idRespuesta);
        }
        if (!this.mensaje && (audit.mensajeRespuesta || defaultResp.mensaje)) {
          this.mensaje = String(audit.mensajeRespuesta || defaultResp.mensaje);
        }
        if (!this.nroOrden && notificacion.numeroOperacion) {
          this.nroOrden = String(notificacion.numeroOperacion);
        }
      }

      const resultado = {
        status: this.esCodigoError(this.codigo) ? 'error' : 'ok',
        nroOrden: this.nroOrden,
        idTransaccion: this.idTransaccion,
        codigo: this.codigo,
        mensaje: this.mensaje,
        token: this.token,
        respuestaMotor: respuestaMotor || this.leerRespuestaMotorGuardada()
      };
      this.guardarResultadoCallback(resultado);

      this.cerrarModalWebview();

      const isIframe = window.parent && window.parent !== window;
      if (isIframe) {
        try {
          const dest = this.buildParentCallbackUrl();
          window.parent.location.replace(dest);
          return;
        } catch (e) {
          try {
            window.parent.location.hash = '#/callback-pago' + this.buildQueryString();
            return;
          } catch (ignored) { }
        }
      }

      this.irAConfirma();
  }

  private normalizarRespuestaApi(apiResponse: any): any {
    const parsed = this.parseJsonSeguro(apiResponse) || (apiResponse && typeof apiResponse === 'object' ? apiResponse : null);
    if (!parsed) {
      return null;
    }
    const body = parsed.respuestaMotor || parsed;
    if (body && (body.responseAudit || body.responseData)) {
      return body;
    }
    return null;
  }

  private leerRequestFin(): any {
    try {
      const raw = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION);
      if (!raw) {
        return null;
      }
      const request = JSON.parse(raw);
      return request && typeof request === 'object' ? request : null;
    } catch (e) {
      return null;
    }
  }

  private irAConfirma() {
    const queryParams: any = {};
    if (this.nroOrden) { queryParams.nroOrden = this.nroOrden; }
    if (this.idTransaccion) { queryParams.idTransaccion = this.idTransaccion; }
    if (this.codigo) { queryParams.codigo = this.codigo; }
    if (this.mensaje) { queryParams.mensaje = this.mensaje; }
    if (this.token) { queryParams.token = this.token; }

    this.router.navigate(['/confirma'], { queryParams, replaceUrl: true });
  }

  private mezclarParametros(params: any): any {
    return {
      nroOrden: this.leerParametro(params, 'nroOrden'),
      idTransaccion: this.leerParametro(params, 'idTransaccion'),
      codigo: this.leerParametro(params, 'codigo'),
      mensaje: this.leerParametro(params, 'mensaje'),
      token: this.leerParametro(params, 'token')
    };
  }

  extraerRespuestaMotorPagos(params: any): any {
    const directo = this.parseJsonSeguro(params && (params.respuestaMotor || params.response || params.payload || params.jsonBody))
      || this.parseJsonSeguro(this.leerDeUrl('respuestaMotor'))
      || this.parseJsonSeguro(this.leerDeUrl('response'))
      || this.parseJsonSeguro(this.leerDeUrl('jsonBody'));
    if (directo && (directo.responseAudit || directo.responseData)) {
      return directo;
    }
    if (params && (params.responseAudit || params.responseData)) {
      return {
        responseAudit: this.parseJsonSeguro(params.responseAudit) || params.responseAudit,
        responseData: this.parseJsonSeguro(params.responseData) || params.responseData
      };
    }

    const respuestaNotificacion = this.leerParametro(params, 'respuestaNotificacion');
    const respuestaPasarela = this.leerParametro(params, 'respuestaPasarela');
    const responseAudit = this.leerParametro(params, 'responseAudit');
    if (respuestaNotificacion || respuestaPasarela || responseAudit) {
      return {
        responseAudit: this.parseJsonSeguro(responseAudit) || {
          idTransaccion: this.leerParametro(params, 'idTransaccion'),
          codigoRespuesta: this.leerParametro(params, 'codigoRespuesta') || this.leerParametro(params, 'codigo'),
          mensajeRespuesta: this.leerParametro(params, 'mensajeRespuesta') || this.leerParametro(params, 'mensaje')
        },
        responseData: {
          respuestaPasarela: this.parseJsonSeguro(respuestaPasarela) || this.construirPasarelaDesdeParams(params),
          respuestaNotificacion: respuestaNotificacion || this.construirNotificacionDesdeParams(params)
        }
      };
    }

    const notificacionPlana = this.construirNotificacionDesdeParams(params);
    if (notificacionPlana) {
      return {
        responseAudit: {
          idTransaccion: this.leerParametro(params, 'idTransaccion'),
          codigoRespuesta: this.leerParametro(params, 'codigoRespuesta') || this.leerParametro(params, 'codigo'),
          mensajeRespuesta: this.leerParametro(params, 'mensajeRespuesta') || this.leerParametro(params, 'mensaje')
        },
        responseData: {
          respuestaPasarela: this.construirPasarelaDesdeParams(params),
          respuestaNotificacion: notificacionPlana
        }
      };
    }

    return this.leerRespuestaMotorGuardada();
  }

  private construirNotificacionDesdeParams(params: any): any {
    const numeroOperacion = this.leerParametro(params, 'numeroOperacion');
    const importePagado = this.leerParametro(params, 'importePagado');
    const horaCompra = this.leerParametro(params, 'horaCompra');
    const vigenciaProducto = this.leerParametro(params, 'vigenciaProducto');
    const simboloMoneda = this.leerParametro(params, 'simboloMoneda');
    const nroDocumentoAutorizado = this.leerParametro(params, 'nroDocumentoAutorizado');
    const codigoAutorizacion = this.leerParametro(params, 'codigoAutorizacion');
    if (!numeroOperacion && !importePagado && !horaCompra && !vigenciaProducto) {
      return null;
    }
    return {
      numeroOperacion,
      importePagado,
      horaCompra,
      vigenciaProducto,
      simboloMoneda,
      nroDocumentoAutorizado,
      codigoAutorizacion
    };
  }

  private construirPasarelaDesdeParams(params: any): any {
    const code = this.leerParametro(params, 'code');
    const codeAuthorization = this.leerParametro(params, 'codeAuthorization');
    const message = this.leerParametro(params, 'message');
    const fechaTransaccion = this.leerParametro(params, 'fechaTransaccion');
    if (!code && !codeAuthorization && !message && !fechaTransaccion) {
      return {};
    }
    return { code, codeAuthorization, message, fechaTransaccion };
  }

  private parseJsonSeguro(value: any): any {
    if (value == null || value === '') {
      return null;
    }
    if (typeof value === 'object') {
      return value;
    }
    try {
      return JSON.parse(String(value));
    } catch (e) {
      return null;
    }
  }

  private guardarResultadoCallback(resultado: any) {
    const serialized = JSON.stringify(resultado);
    try {
      localStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, serialized);
    } catch (e) { }
    try {
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, serialized);
    } catch (e) { }
  }

  private leerRespuestaMotorGuardada(): any {
    let raw = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
    if (!raw) {
      try {
        raw = localStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
      } catch (e) {
        raw = null;
      }
    }
    const parsed = this.parseJsonSeguro(raw);
    return parsed && parsed.respuestaMotor ? parsed.respuestaMotor : parsed;
  }

  private leerParametro(params: any, name: string): string {
    if (params && params[name] != null && String(params[name]) !== '') {
      return String(params[name]);
    }
    return this.leerDeUrl(name);
  }

  private leerDeUrl(name: string): string {
    const href = window.location.href || '';
    const results = new RegExp('[?&]' + name + '=([^&#]*)').exec(href);
    if (!results || results[1] == null) {
      return '';
    }
    try {
      return decodeURIComponent(results[1].replace(/\+/g, ' '));
    } catch (e) {
      return results[1];
    }
  }

  private recuperarTokenSesion(): string {
    try {
      const raw = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION);
      if (!raw) {
        return '';
      }
      const fin = JSON.parse(raw);
      return (fin && (fin.objeto || fin.isPaymentEngine)) || '';
    } catch (e) {
      return '';
    }
  }

  private cerrarModalWebview() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'MOTOR_PAGOS_CLOSE_MODAL' }, '*');
      }
    } catch (e) { }
    window.postMessage({ type: 'MOTOR_PAGOS_CLOSE_MODAL' }, '*');
  }

  private esCodigoError(codigo: string): boolean {
    if (!codigo) {
      return false;
    }
    const value = String(codigo).trim().toUpperCase();
    return value !== '0' && value !== '00' && value !== '000' && value !== 'OK';
  }

  private buildParentCallbackUrl() {
    const parentLoc = window.parent.location;
    const path = parentLoc.pathname && parentLoc.pathname.indexOf('/comprasclaro') !== -1
      ? parentLoc.pathname
      : '/comprasclaro/';
    return parentLoc.origin + path.replace(/\/callback-pago\/?$/i, '/') + '#/callback-pago' + this.buildQueryString();
  }

  private buildQueryString() {
    const p: any = {};
    if (this.nroOrden) { p.nroOrden = this.nroOrden; }
    if (this.idTransaccion) { p.idTransaccion = this.idTransaccion; }
    if (this.codigo) { p.codigo = this.codigo; }
    if (this.mensaje) { p.mensaje = this.mensaje; }
    if (this.token) { p.token = this.token; }

    const keys = Object.keys(p);
    if (keys.length === 0) { return ''; }
    return '?' + keys.map(k => encodeURIComponent(k) + '=' + encodeURIComponent(p[k])).join('&');
  }

  private tieneBridgeNativo() {
    const w = window as any;
    if (typeof w.android !== 'undefined' && typeof w.android.closeMobileWebView !== 'undefined') {
      return true;
    }
    if (typeof w.webkit !== 'undefined' &&
        w.webkit.messageHandlers &&
        w.webkit.messageHandlers.miclaroiOSListener &&
        typeof w.webkit.messageHandlers.miclaroiOSListener.postMessage !== 'undefined') {
      return true;
    }
    return false;
  }

  private cerrarWebview() {
    const w = window as any;

    if (typeof w.android !== 'undefined' && typeof w.android.closeMobileWebView !== 'undefined') {
      w.android.closeMobileWebView();
      return;
    }

    if (typeof w.webkit !== 'undefined' &&
        w.webkit.messageHandlers &&
        w.webkit.messageHandlers.miclaroiOSListener &&
        typeof w.webkit.messageHandlers.miclaroiOSListener.postMessage !== 'undefined') {
      w.webkit.messageHandlers.miclaroiOSListener.postMessage('closeWebView');
      return;
    }

    window.location.replace(
      Constantes.urlPortal.portalInternetClaro +
      '?cn=' + Constantes.CANALES.MICLARO_APP +
      '&listnum=' + environment.urlComprasyPAgosMiClaroApp.token
    );
  }

  volverInicio() {
    if (this.tieneBridgeNativo()) {
      this.cerrarWebview();
      return;
    }

    if (window.opener) {
      try {
        window.close();
      } catch (e) { }
      this.router.navigate(['/home']);
      return;
    }

    this.router.navigate(['/home']);
  }
}
