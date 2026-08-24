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

      this.mostrarLoading = false;

      if (this.codigo) {
        this.esError = true;
      } else {
        this.esExito = true;
      }
    });
  }

  volverInicio() {
    const canal = sessionStorage.getItem('canal');
    const isEmbedded = sessionStorage.getItem('isEmbeddedChannel') === '1';
    const isApp = (canal === '3' || canal === '23') && isEmbedded;

    if (isApp) {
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
    }

    if (isApp) {
      window.location.replace(
        Constantes.urlPortal.portalInternetClaro +
        '?cn=' + Constantes.CANALES.MICLARO_APP +
        '&listnum=' + environment.urlComprasyPAgosMiClaroApp.token
      );
    } else {
      this.router.navigate(['/home']);
    }
  }
}
