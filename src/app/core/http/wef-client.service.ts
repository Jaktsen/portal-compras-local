import { Constantes } from './../../services/constants';
import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { uuidv4 } from 'src/app/shared/utils/uuid';
import { QueryStringService } from '../../services/query-string.service';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
    // 'Access-Control-Allow-Origin': "*"
  })
};



@Injectable({
  providedIn: 'root'
})
export class WefClientService {

  public sessionId: string;

  constructor(private readonly http: HttpClient, private readonly qss: QueryStringService) {
    this.sessionId = this.generateSessionId();
  }


  private generateSessionId(): string {
    const randomValues = new Uint8Array(1);
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      window.crypto.getRandomValues(randomValues);
      const r = randomValues[0] & 0x0f;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }


  private buildJsonHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'idTransaccion': uuidv4(),
      'msgid': 'DPS01-' + uuidv4(),
      'timestamp': new Date().toISOString().split('.')[0],
      'userId': this.qss.getQueryString('canal')
    });
  }

  private buildJsonHeadersOnlyMotor(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'idTransaccion': uuidv4(),
      'msgid': 'DPS01-' + uuidv4(),
      'timestamp': new Date().toISOString().split('.')[0],
      'userId': sessionStorage.getItem('canal')
    });
  }


  get(url: string): Observable<any> {
    const urlFullServ = this.obtieneURLServidor(url);

    if (environment.production) {
      const jsonHeaders = this.buildJsonHeaders();

      return this.http.get(urlFullServ, { headers: jsonHeaders })
        .pipe(catchError(error => throwError(error)));

    } else {
      url = this.prepararMockUrl(url, null);
      return this.http.get(url);
    }
  }


  getTextJs(url: string): Observable<any> {
    return this.http.get(url, {
      headers: new HttpHeaders({
        Accept: 'text/js',
        'Content-Type': 'text/js'
      }),
      responseType: 'text'
    });
  }

  post(url: string, body: any): Observable<any> {
    url = this.convivenceUri(url);
    const urlFullServ = this.obtieneURLServidor(url);
    if (environment.production) {
      let jsonHeaders;
      if (urlFullServ.includes(environment.urlComprasyPAgosWef.regInicioTransaccionPagoTC) || urlFullServ.includes(environment.urlComprasyPAgosWef.regFinTransaccionPagoTC) || urlFullServ.includes(environment.urlComprasyPAgosWef.registrarRecargaTC) || urlFullServ.includes(environment.urlComprasyPAgosWef.finalizarRecargaTC)){
        jsonHeaders = this.buildJsonHeadersOnlyMotor();
      }
      else{
        jsonHeaders = this.buildJsonHeaders();
      }

      return this.http.post(urlFullServ, body, { headers: jsonHeaders });

    } else {
      url = this.prepararMockUrl(url, body);
      return this.http.get(url);
    }
  }


  private prepararMockUrl(url: string, body: any) {
    if (url.indexOf('obtenerOfertaporCategoria') > -1) {
      if (body.codigoCategoria.indexOf(Constantes.PREFIJO_PERU) > -1 && body.codigoCategoria.length >= 7) {
        url = 'assets/mocks/obtenerOfertaporCategoriaFav.json';
      } else {
        switch (body.codigoCategoria) {
          case Constantes.WPSCategoriasDeCompra.recargas:
            url = 'assets/mocks/obtenerProductos/obtenerProductosOfertaRecarga.json';
            break;
          case Constantes.WPSCategoriasDeCompra.gifCard1:
            url = 'assets/mocks/obtenerProductos/giftcard/giftcard-gb.json';
            break;
          case Constantes.WPSCategoriasDeCompra.gifCard2:
            url = 'assets/mocks/obtenerProductos/giftcard/giftcard-redes.json';
            break;
          case Constantes.WPSCategoriasDeCompra.canjeEventosSub1:
          case Constantes.WPSCategoriasDeCompra.canjeEventosSub2:
          case Constantes.WPSCategoriasDeCompra.canjeEventosSub3:
          case Constantes.WPSCategoriasDeCompra.canjeEventosSub4:
          case Constantes.WPSCategoriasDeCompra.canjeEventosSub5:
            url = 'assets/mocks/obtenerProductos/obtenerProductosEventos.json';
            break;
          case Constantes.WPSCategoriasDeCompra.internetRoaming:
            url = 'assets/mocks/obtenerProductos/internet-roaming.json';
            break;
          case Constantes.WPSCategoriasDeCompra.paquetesExclusivosOnline:
            url = 'assets/mocks/obtenerProductos/exclusivo_online/obtenerProductosExclusivoOnline.json';
            break;
          case '8':
            url = 'assets/mocks/obtenerProductos/obtenerOfertaxCategoriaRoaming.json';
            break;
          case Constantes.WPSCategoriasDeCompra.claroMusica:
            url = 'assets/mocks/obtenerOfertaxCategoriaClaroMusica.json';
            break;
          case Constantes.WPSCategoriasDeCompra.paquetesGamer:
            url = 'assets/mocks/obtenerOfertaxCategoriaPaquetesGamer.json';
            break;
          case Constantes.WPSCategoriasDeCompra.coberturaInternacional:
            url = 'assets/mocks/obtenerOfertaxCategoriaCoberturaInternacional.json';
            break;
          case Constantes.WPSCategoriasDeCompra.videos:
            url = 'assets/mocks/obtenerProductos/obtenerProductosOfertaClaroVideo.json';
            break;
          case Constantes.WPSCategoriasDeCompra.recuperaTuVelocidad:
            url = 'assets/mocks/obtenerProductos/obtenerProductosOfertaRecuperaTuVelocidad.json';
            break;
          case Constantes.WPSCategoriasDeCompra.velocidad:
            url = 'assets/mocks/obtenerProductos/obtenerProductosOfertaAltaVelocidad.json';
            break;
          case Constantes.WPSCategoriasDeCompra.llamadasIlimitadas:
          case Constantes.WPSCategoriasDeCompra.minutosInternacionales:
            url = 'assets/mocks/obtenerProductos/obtenerProductosSMSyMinutos.json';
            break;
          case Constantes.WPSCategoriasDeCompra.recuperaTuVelocidad:
            url = 'assets/mocks/obtenerProductos/obtenerProductosOfertaRecuperaTuVelocidad.json';
            break;
          default:
            break;
        }
      }

    }
    return url;
  }

  obtieneURLServidor(urlParam: any) {
    return urlParam;
  }


  postCommentData(url: string, comment: any, data: any): Observable<any> {
    const urlFullServ = this.obtieneURLServidor(url);
    const request = { data: JSON.stringify(data), comentario: JSON.stringify(comment) };

    const isMock = url.startsWith('assets/');

    if (isMock) {
      // Los archivos estáticos solo aceptan GET
      return this.http.get(url);
    }

    // Real endpoint: usar POST
    let dataPost = new HttpParams().set('requestJson', JSON.stringify(request));
    return this.http.post(urlFullServ, dataPost, httpOptions);
  }

  private convivenceUri(url: string) {
    // Don't mutate environment.production - causes POST to mock files (405 error)
    environment.production = false;
    if (url.indexOf('comprasypagos') > -1) {
      environment.production = true;
    }
    return url;
  }

}
