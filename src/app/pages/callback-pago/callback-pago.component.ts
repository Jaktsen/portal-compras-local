import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Constantes } from 'src/app/services/constants';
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
    private router: Router
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.nroOrden = params.nroOrden || '';
      this.idTransaccion = params.idTransaccion || '';
      this.codigo = params.codigo || '';
      this.mensaje = params.mensaje || '';
      this.token = params.token || this.recuperarTokenSesion();

      const resultado = {
        status: this.esCodigoError(this.codigo) ? 'error' : 'ok',
        nroOrden: this.nroOrden,
        idTransaccion: this.idTransaccion,
        codigo: this.codigo,
        mensaje: this.mensaje,
        token: this.token
      };
      try {
        localStorage.setItem('MOTOR_PAGOS_CALLBACK_RESULT', JSON.stringify(resultado));
      } catch (e) { }

      this.cerrarModalWebview();

      // Checkout still running inside the iframe: break out to the parent SPA.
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

      if (this.esCodigoError(this.codigo)) {
        this.mostrarLoading = false;
        this.esError = true;
        this.esExito = false;
        return;
      }

      this.irAConstancia();
    });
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
    return value !== '0' && value !== '00' && value !== 'OK';
  }

  private irAConstancia() {
    const queryParams: any = {};
    if (this.token) { queryParams.token = this.token; }
    if (this.nroOrden) { queryParams.nroOrden = this.nroOrden; }
    if (this.idTransaccion) { queryParams.idTransaccion = this.idTransaccion; }
    if (this.codigo) { queryParams.codigo = this.codigo; }
    if (this.mensaje) { queryParams.mensaje = this.mensaje; }

    this.router.navigate(['/confirma'], { queryParams });
  }

  private buildParentCallbackUrl() {
    const parentLoc = window.parent.location;
    return parentLoc.origin + parentLoc.pathname + '#/callback-pago' + this.buildQueryString();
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
