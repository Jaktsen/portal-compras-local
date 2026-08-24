import { GlobalObjectService } from 'src/app/services/global-object.service';
import { WcmService } from './services/wcm.service';
import { MethodsService } from './services/methods.service';
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Constantes } from './services/constants';
import { QueryStringService } from './services/query-string.service';
import { Router } from '@angular/router';
import { SessionService } from './services/session';
import { DesencriptarPcService } from './services/desencriptar-pc.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';

declare var $: any;
declare const window: any;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'webapp-portalrecargas-angular8';
  idleTime = 0;
  showFooter = true;
  urlCanal = null;
  idxp = null;
  mp = null;

  constructor(
    private qss: QueryStringService,
    private wcmService: WcmService,
    private router: Router,
    private go: GlobalObjectService,
    private readonly ms: MethodsService,
    private readonly idSession: SessionService,
    private readonly desencriptarPcService: DesencriptarPcService,
    private readonly queryString: QueryStringService,
    private readonly sc: ServicioCompartidoService,
  ) { }

  ngOnInit() {
    this.qss.extraerQueryStringMultiple([
      'canal',
      'rec',
      'admin',
      'num',
      'root',
      'token',
      'idxp',
      'mp',
      'listnum',
      'nroOrden',
      'codigo',
      'mensaje',
      'idTransaccion'
    ]);

    const adminValue = this.qss.getQueryString('admin') || '0';
    this.sc.isAdmin = adminValue;



    const token = this.qss.getQueryString('listnum')
      || (environment.urlComprasyPAgosMiClaroApp && environment.urlComprasyPAgosMiClaroApp.token);

    if (token && token !== Constantes.EMPTY_STRING) {
      const canal = this.qss.getQueryString('canal') || sessionStorage.getItem('canal') || '';
      this.desencriptarPcService.desencriptarPC(token, canal, (num: string | null) => {
        if (num) {
          this.qss.paramsStore['num'] = num;
        }
        this.continuarInit();
      });
    } else {
      this.continuarInit();
    }
  }

  private setIdxp() {
    this.idxp = this.qss.getQueryString('idxp');
    if (this.idxp == null) {
      this.idxp = 0; // FIX: antes era == (bug)
    }
  }

  private setMp() {
    this.mp = this.qss.getQueryString('mp');
    if (this.mp == null || this.mp === 'null') {
      this.mp = 0; // FIX: antes era == (bug)
    }
  }

  private setCanal() {
    this.urlCanal = this.qss.getQueryString('canal');
    if (!this.urlCanal) {
      this.urlCanal = sessionStorage.getItem('canal');
    }
  }

  private setFooter() {
    const isMCWEmbedded = this.ms.isValueContainedInArray(
      this.urlCanal,
      Constantes.CanalesIntegradosMCW
    );

    this.showFooter = !isMCWEmbedded;

    if (
      this.urlCanal === Constantes.CANALES.MICLARO_CORPO ||
      this.urlCanal === Constantes.CANALES.MICLARO_WEB
    ) {
      this.showFooter = true;
    }
  }

  private persistQueryParams() {
    const canal = this.qss.getQueryString('canal');
    const rec = this.qss.getQueryString('rec');

    sessionStorage.setItem(
      'tCanal',
      canal != null ? canal : sessionStorage.getItem('canal')
    );

    sessionStorage.setItem(
      'tRec',
      rec != null ? rec : sessionStorage.getItem('recarga')
    );
  }

  private isMotorPagosCallbackRoute(): boolean {
    try {
      const hash = window.location.hash || '';
      return hash.indexOf('callback-pago') !== -1 || hash.indexOf('/confirma') !== -1;
    } catch (e) {
      return false;
    }
  }

  private navigateToConfirma(token: string) {
    this.router.navigateByUrl('/confirma', {
      queryParams: { token: token },
      skipLocationChange: true
    });
  }

  private handleEmbeddedChannel() {
    const config = environment.urlComprasyPAgosMiClaroApp;

    if (config && config.token !== Constantes.EMPTY_STRING) {
      sessionStorage.setItem('isEmbeddedChannel', '1');
      sessionStorage.setItem('embeddedToken', config.token);
      return;
    }

    const num = this.queryString.getQueryString('num');
    if (num != null && num !== '') {
      sessionStorage.setItem('flagNum', '1');
    }

    sessionStorage.setItem('isEmbeddedChannel', '0');
    sessionStorage.setItem('embeddedToken', '');
  }

  private continuarInit() {
    this.setIdxp();
    this.setMp();
    this.setCanal();
    this.setFooter();

    this.go.savePortalComprasMotorPagosCallbackUrl();
    this.wcmService.loadContent();

    this.persistQueryParams();
    this.iniciarTimeoutSesion();

    // Motor Pagos already landed on #/callback-pago?... — do not steal the route.
    if (this.isMotorPagosCallbackRoute()) {
      this.handleEmbeddedChannel();
      return;
    }

    const mpToken = this.qss.getQueryString('token');
    const nroOrdenMp = this.qss.getQueryString('nroOrden');
    const codigoMp = this.qss.getQueryString('codigo');

    if (mpToken) {
      this.navigateToConfirma(mpToken);
      return;
    }

    if (nroOrdenMp || codigoMp) {
      this.router.navigate(['/callback-pago'], {
        queryParams: {
          nroOrden: nroOrdenMp || '',
          token: mpToken || '',
          codigo: codigoMp || '',
          mensaje: this.qss.getQueryString('mensaje') || '',
          idTransaccion: this.qss.getQueryString('idTransaccion') || ''
        }
      });
      return;
    }

    this.handleEmbeddedChannel();

    this.router.navigateByUrl('/inicio', { skipLocationChange: true });
  }

  iniciarTimeoutSesion() {
    window.idleTime = 0;
    setInterval(this.timerIncrement, 1000 * 60); // 1 minuto

    // si se realiza alguna accion se reinicia
    $(window.document).mousemove(e => {
      window.idleTime = 0;
    });
    $(window.document).on('touchstart', e => {
      window.idleTime = 0;
    });
    $(window.document).click(e => {
      window.idleTime = 0;
    });
    $(window.document).keypress(e => {
      window.idleTime = 0;
    });
    $(window.document).on('scroll', e => {
      window.idleTime = 0;
    });
  }

  timerIncrement() {
    window.idleTime += 1;
    setTimeout(() => {
      if (window.idleTime >= Constantes.WPSSessionTimeout.threshold) {
        let reloadUrl = '';
        if (
          environment.urlComprasyPAgosMiClaroApp &&
          environment.urlComprasyPAgosMiClaroApp.token != ''
        ) {
          reloadUrl =
            Constantes.urlPortal.portalInternetClaro +
            '?cn=' +
            sessionStorage.getItem('canal') +
            '&listnum=' +
            environment.urlComprasyPAgosMiClaroApp.token;
        } else if (Constantes.PORTAL_FLOW.RECARGAS_CANALES.indexOf(sessionStorage.getItem('tCanal')) > -1
          && sessionStorage.getItem('tRec') == '1') {
          const tCanal = sessionStorage.getItem('tCanal');
          reloadUrl = `${Constantes.urlPortal.portalInternetClaro}?cn=${tCanal}&rec=1`;
        } else if (sessionStorage.getItem('canal') == '2' || sessionStorage.getItem('canal') == '3'
          || sessionStorage.getItem('canal') == '9') {
          reloadUrl =
            Constantes.urlPortal.portalInternetClaro +
            '?cn=' +
            sessionStorage.getItem('canal') +
            '&listnum=' +
            environment.urlComprasyPAgosMiClaroApp.token;
        } else {
          reloadUrl = Constantes.urlPortal.portalInternetClaro;
        }
        window.location.href = reloadUrl;
      }
    }, 2 * 1000);
  }
}
