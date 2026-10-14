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
  private readonly route: ActivatedRoute,
  private readonly router: Router,
  private readonly motorPagosGateway: MotorPagosGatewayService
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

    this.completarDatosDesdeRespuestaMotor(respuestaMotor);

    const respuestaGuardada = respuestaMotor || this.leerRespuestaMotorGuardada();

    const fallo =
      this.esFalloExplicito(
        this.codigo,
        this.mensaje,
        respuestaGuardada
      );

    const resultado = {
      status: fallo ? 'error' : 'ok',
      nroOrden: this.nroOrden,
      idTransaccion: this.idTransaccion,
      codigo: this.codigo,
      mensaje: this.mensaje,
      token: this.token,
      respuestaMotor: respuestaGuardada
    };

    this.guardarResultadoCallback(resultado);

    this.cerrarModalWebview();

    if (this.redirigirCallbackEnIframe()) {
      return;
    }

    if (fallo) {
      this.volverAConfirmarCompra();
      return;
    }

    this.irAConfirma();
  }

  private completarDatosDesdeRespuestaMotor(respuestaMotor: any) {
    if (!respuestaMotor) {
      return;
    }

    const audit = respuestaMotor.responseAudit || {};
    const responseData = respuestaMotor.responseData || {};

    const notificacion =
      this.parseJsonSeguro(
        responseData.respuestaNotificacion
      ) || {};

    const defaultResp = notificacion.defaultServiceResponse || {};

    if (!this.idTransaccion && audit.idTransaccion) {
      this.idTransaccion = String(audit.idTransaccion);
    }

    if (!this.codigo) {
      let codigoRespuesta = audit.codigoRespuesta;

      if (codigoRespuesta == null) {
        codigoRespuesta = defaultResp.idRespuesta;
      }

      if (codigoRespuesta != null) {
        this.codigo = String(codigoRespuesta);
      }
    }

    if (!this.mensaje && (audit.mensajeRespuesta || defaultResp.mensaje)
    ) {
      this.mensaje = String(audit.mensajeRespuesta || defaultResp.mensaje);
    }

    if (!this.nroOrden && notificacion.numeroOperacion) {
      this.nroOrden = String(notificacion.numeroOperacion);
    }
  }

  private redirigirCallbackEnIframe(): boolean {
    const isIframe = window.parent && window.parent !== window;

    if (!isIframe) {
      return false;
    }

    try {
      const dest = this.buildParentCallbackUrl();

      window.parent.location.replace(dest);

      return true;
    } catch (errorReplace) {
      try {
        window.parent.location.hash = '#/callback-pago' + this.buildQueryString();

        return true;
      } catch (errorHash) {
        return false;
      }
    }
  }

  private esFalloExplicito(codigo: string, mensaje: string, respuestaMotor: any): boolean {
    let codigoSeguro: any = codigo;

    if (codigoSeguro == null) {
      codigoSeguro = '';
    }

    const normalizado = String(codigoSeguro).trim();
    const valor = Number(normalizado);

    if (normalizado !== '' && (isNaN(valor) || valor !== 0)) {
      return true;
    }

    if (!respuestaMotor) {
      return false;
    }

    const audit = respuestaMotor.responseAudit || {};

    const data = respuestaMotor.responseData;

    if (!respuestaMotor.responseAudit && !data) {
      return false;
    }

    const mensajeRespuesta = audit.mensajeRespuesta || '';

    const msg = String(mensaje || mensajeRespuesta).toLowerCase();

    const mensajeError = msg.indexOf('error') !== -1 || msg.indexOf('anular') !== -1 || msg.indexOf('rechaz') !== -1;

    const sinDatos = data == null || (data.respuestaPasarela == null && data.respuestaNotificacion == null);

    return (mensajeError || sinDatos);
  }

  private volverAConfirmarCompra() {
    try {
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA, '1');
    } catch (e) { }
    let portal = '';
    try {
      portal = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_PORTAL_URL) || '';
    } catch (e) { }
    if (portal) {
      window.location.replace(portal);
      return;
    }
    this.router.navigate(['/inicio'], { replaceUrl: true });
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
    const directo = this.obtenerRespuestaMotorDirecta(params);

    if (this.esRespuestaMotorValida(directo)) {
      return directo;
    }

    const respuestaSeparada = this.obtenerRespuestaMotorSeparada(params);

    if (respuestaSeparada) {
      return respuestaSeparada;
    }

    const respuestaEstructurada = this.obtenerRespuestaMotorEstructurada(params);

    if (respuestaEstructurada) {
      return respuestaEstructurada;
    }

    const notificacionPlana = this.construirNotificacionDesdeParams(params);

    if (notificacionPlana) {
      return {
        responseAudit: this.construirAuditDesdeParams(params),
        responseData: {
          respuestaPasarela: this.construirPasarelaDesdeParams(params),
          respuestaNotificacion: notificacionPlana
        }
      };
    }

    return this.leerRespuestaMotorGuardada();
  }

  private obtenerRespuestaMotorDirecta(params: any): any {
    const paramsSeguros = params || {};

    const valorDirecto =
      paramsSeguros.respuestaMotor ||
      paramsSeguros.response ||
      paramsSeguros.payload ||
      paramsSeguros.jsonBody;

    return (
      this.parseJsonSeguro(
        valorDirecto
      ) ||
      this.parseJsonSeguro(
        this.leerDeUrl(
          'respuestaMotor'
        )
      ) ||
      this.parseJsonSeguro(
        this.leerDeUrl(
          'response'
        )
      ) ||
      this.parseJsonSeguro(
        this.leerDeUrl(
          'jsonBody'
        )
      )
    );
  }

  private esRespuestaMotorValida(respuesta: any): boolean {
    if (!respuesta) {
      return false;
    }

    return !!(respuesta.responseAudit || respuesta.responseData);
  }

  private obtenerRespuestaMotorSeparada(params: any): any {
    if (!params) {
      return null;
    }

    if (!params.responseAudit && !params.responseData) {
      return null;
    }

    return {
      responseAudit:
        this.parseJsonSeguro(
          params.responseAudit
        ) ||
        params.responseAudit,
      responseData:
        this.parseJsonSeguro(
          params.responseData
        ) ||
        params.responseData
    };
  }

  private obtenerRespuestaMotorEstructurada(params: any): any {
    const respuestaNotificacion = this.leerParametro(params, 'respuestaNotificacion');

    const respuestaPasarela = this.leerParametro(params, 'respuestaPasarela');

    const responseAudit = this.leerParametro(params, 'responseAudit');

    if (!respuestaNotificacion && !respuestaPasarela && !responseAudit) {
      return null;
    }

    return {
      responseAudit:
        this.parseJsonSeguro(
          responseAudit
        ) ||
        this.construirAuditDesdeParams(
          params
        ),
      responseData: {
        respuestaPasarela:
          this.parseJsonSeguro(
            respuestaPasarela
          ) ||
          this.construirPasarelaDesdeParams(
            params
          ),
        respuestaNotificacion:
          respuestaNotificacion ||
          this.construirNotificacionDesdeParams(
            params
          )
      }
    };
  }

  private construirAuditDesdeParams(params: any): any {
    return {
      idTransaccion: this.leerParametro(params, 'idTransaccion'),
      codigoRespuesta:
        this.leerParametro(
          params,
          'codigoRespuesta'
        ) ||
        this.leerParametro(
          params,
          'codigo'
        ),
      mensajeRespuesta:
        this.leerParametro(
          params,
          'mensajeRespuesta'
        ) ||
        this.leerParametro(
          params,
          'mensaje'
        )
    };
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

    if (!parsed) {
      return parsed;
    }

    if (parsed.respuestaMotor) {
      return parsed.respuestaMotor;
    }

    return parsed;
  }

  private leerParametro(params: any, name: string): string {
    if (!params) {
      return this.leerDeUrl(name);
    }

    const value = params[name];

    if (value == null || String(value) === '') {
      return this.leerDeUrl(name);
    }

    return String(value);
  }

  private leerDeUrl(name: string): string {
    const href = window.location.href || '';

    const results = new RegExp('[?&]' + name + '=([^&#]*)').exec(href);

    if (!results) {
      return '';
    }

    const value = results[1];

    if (value == null) {
      return '';
    }

    try {
      return decodeURIComponent(value.replace(/\+/g, ' '));
    } catch (e) {
      return value;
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

  private obtenerOrigenDestinoMensaje(): string {
    let portalUrl = '';

    try {portalUrl = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_PORTAL_URL) || '';
    } catch (e) {
      portalUrl = '';
    }

    if (portalUrl) {
      try {
        return new URL(
          portalUrl
        ).origin;
      } catch (e) {
        return window.location.origin;
      }
    }

    return window.location.origin;
  }


  private cerrarModalWebview() {
    const targetOrigin = this.obtenerOrigenDestinoMensaje();

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          {
            type: 'MOTOR_PAGOS_CLOSE_MODAL'
          },
          targetOrigin
        );
      }
    } catch (e) { }

    window.postMessage(
      {
        type: 'MOTOR_PAGOS_CLOSE_MODAL'
      },
      window.location.origin
    );
  }

  private esCodigoError(codigo: string): boolean {
    if (codigo == null || String(codigo).trim() === '') {
      return true;
    }
    const value = Number(String(codigo).trim());
    return isNaN(value) || value !== 0;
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

  private obtenerBridgeIos(w: any): any {
    if (typeof w.webkit === 'undefined') {
      return null;
    }

    const webkit = w.webkit;

    const messageHandlers = webkit.messageHandlers;

    if (!messageHandlers) {
      return null;
    }

    const listener = messageHandlers.miclaroiOSListener;

    if (!listener) {
      return null;
    }

    return listener;
  }

  private tieneBridgeNativo() {
    const w = window as any;

    if (typeof w.android !== 'undefined' && typeof w.android.closeMobileWebView !== 'undefined') {
      return true;
    }

    const iosListener = this.obtenerBridgeIos(w);

    if (iosListener && typeof iosListener.postMessage !== 'undefined') {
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

    const iosListener = this.obtenerBridgeIos(w);

    if (iosListener && typeof iosListener.postMessage !=='undefined') {
      iosListener.postMessage('closeWebView');
      return;
    }

    window.location.replace(
      Constantes.urlPortal.portalInternetClaro +
      '?cn=' +
      Constantes.CANALES.MICLARO_APP +
      '&listnum=' +
      environment.urlComprasyPAgosMiClaroApp.token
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
