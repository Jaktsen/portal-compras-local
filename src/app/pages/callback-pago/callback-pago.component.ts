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

      const status = this.codigo ? 'error' : 'ok';

      // Guardar resultado en localStorage para que el webapp principal lo lea
      const resultado = {
        status,
        nroOrden: this.nroOrden,
        idTransaccion: this.idTransaccion,
        codigo: this.codigo,
        mensaje: this.mensaje
      };
      try {
        localStorage.setItem('MOTOR_PAGOS_CALLBACK_RESULT', JSON.stringify(resultado));
      } catch (e) { }

      // Si estamos dentro del iframe del modal, mover al webapp principal a callback-pago
      const isIframe = window.parent && window.parent !== window;
      if (isIframe) {
        try {
          const query = this.buildQueryString();
          window.parent.location.hash = '#/callback-pago' + query;
          return;
        } catch (e) { }
      }

      // Si estamos en webview de app, cerrarlo y el webapp principal escuchará localStorage
      const canal = sessionStorage.getItem('canal');
      const isEmbedded = sessionStorage.getItem('isEmbeddedChannel') === '1';
      const isApp = (canal === '3' || canal === '23') && isEmbedded;

      if (isApp) {
        this.cerrarWebview();
        return;
      }

      // Caso top-level (navegador normal o Izipay con target _top): mostrar vista
      this.mostrarLoading = false;
      if (this.codigo) {
        this.esError = true;
      } else {
        this.esExito = true;
      }
    });
  }

  private buildQueryString() {
    const p: any = {};
    if (this.nroOrden) { p.nroOrden = this.nroOrden; }
    if (this.idTransaccion) { p.idTransaccion = this.idTransaccion; }
    if (this.codigo) { p.codigo = this.codigo; }
    if (this.mensaje) { p.mensaje = this.mensaje; }

    const keys = Object.keys(p);
    if (keys.length === 0) { return ''; }
    return '?' + keys.map(k => encodeURIComponent(k) + '=' + encodeURIComponent(p[k])).join('&');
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

    // Fallback
    window.location.replace(
      Constantes.urlPortal.portalInternetClaro +
      '?cn=' + Constantes.CANALES.MICLARO_APP +
      '&listnum=' + environment.urlComprasyPAgosMiClaroApp.token
    );
  }

  volverInicio() {
    const canal = sessionStorage.getItem('canal');
    const isEmbedded = sessionStorage.getItem('isEmbeddedChannel') === '1';
    const isApp = (canal === '3' || canal === '23') && isEmbedded;

    if (isApp) {
      this.cerrarWebview();
      return;
    }

    this.router.navigate(['/home']);
  }
}
