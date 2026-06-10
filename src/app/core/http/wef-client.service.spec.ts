import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { WefClientService } from './wef-client.service';
import { QueryStringService } from '../../services/query-string.service';
import { environment } from 'src/environments/environment';
import { Constantes } from './../../services/constants';

describe('WefClientService', () => {
  let service: WefClientService;
  let httpMock: jasmine.SpyObj<HttpClient>;
  let qssMock: jasmine.SpyObj<QueryStringService>;
  let originalProduction: boolean;
  let originalRegInicioTransaccionPagoTC: any;

  beforeEach(() => {
    httpMock = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    qssMock = jasmine.createSpyObj('QueryStringService', ['getQueryString']);
    qssMock.getQueryString.and.returnValue('3');

    service = new WefClientService(httpMock, qssMock);
    originalProduction = environment.production;
    originalRegInicioTransaccionPagoTC = environment.urlComprasyPAgosWef.regInicioTransaccionPagoTC;

    sessionStorage.clear();
  });

  afterEach(() => {
    environment.production = originalProduction;
    environment.urlComprasyPAgosWef.regInicioTransaccionPagoTC = originalRegInicioTransaccionPagoTC;
    sessionStorage.clear();
  });

  it('debe crearse y generar un sessionId con formato UUID', () => {
    expect(service).toBeTruthy();
    expect(service.sessionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('buildJsonHeaders debe devolver headers JSON con userId desde QueryStringService', () => {
    const headers: HttpHeaders = (service as any).buildJsonHeaders();

    expect(headers.get('Content-Type')).toBe('application/json');
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('userId')).toBe('3');
    expect(headers.get('idTransaccion')).toBeTruthy();
    expect(headers.get('msgid')).toContain('DPS01-');
    expect(headers.get('timestamp')).toBeTruthy();
  });

  it('buildJsonHeadersOnlyMotor debe devolver headers JSON con userId desde sessionStorage', () => {
    sessionStorage.setItem('canal', '8');

    const headers: HttpHeaders = (service as any).buildJsonHeadersOnlyMotor();

    expect(headers.get('Content-Type')).toBe('application/json');
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('userId')).toBe('8');
    expect(headers.get('idTransaccion')).toBeTruthy();
    expect(headers.get('msgid')).toContain('DPS01-');
    expect(headers.get('timestamp')).toBeTruthy();
  });

  it('obtieneURLServidor debe retornar la misma URL recibida', () => {
    expect(service.obtieneURLServidor('http://prueba/test')).toBe('http://prueba/test');
  });

  it('get debe usar http.get con headers JSON cuando environment.production es true', (done) => {
    environment.production = true;
    httpMock.get.and.returnValue(of({ ok: true }));

    service.get('http://api/test').subscribe((res) => {
      expect(res).toEqual({ ok: true });
      expect(httpMock.get).toHaveBeenCalled();

      const args = httpMock.get.calls.mostRecent().args;
      const options = args[1] as { headers: HttpHeaders };

      expect(args[0]).toBe('http://api/test');
      expect(options.headers.get('Content-Type')).toBe('application/json');
      expect(options.headers.get('Accept')).toBe('application/json');
      done();
    });
  });

  it('get debe propagar error cuando environment.production es true y http.get falla', (done) => {
    environment.production = true;
    httpMock.get.and.returnValue(throwError({ status: 500 }));

    service.get('http://api/error').subscribe({
      next: () => fail('No debía entrar en next'),
      error: (err) => {
        expect(err.status).toBe(500);
        done();
      }
    });
  });

  it('get debe usar mock URL cuando environment.production es false', (done) => {
    environment.production = false;
    httpMock.get.and.returnValue(of({ mock: true }));

    service.get('assets/mocks/test.json').subscribe((res) => {
      expect(res).toEqual({ mock: true });
      expect(httpMock.get).toHaveBeenCalledWith('assets/mocks/test.json');
      done();
    });
  });

  it('getTextJs debe solicitar texto JS con headers correctos', (done) => {
    httpMock.get.and.returnValue(of('console.log("ok");'));

    service.getTextJs('http://cdn/script.js').subscribe((res) => {
      expect(res).toBe('console.log("ok");');
      expect(httpMock.get).toHaveBeenCalled();

      const args = httpMock.get.calls.mostRecent().args;
      const options = args[1] as { headers: HttpHeaders; responseType: string };

      expect(args[0]).toBe('http://cdn/script.js');
      expect(options.responseType).toBe('text');
      expect(options.headers.get('Accept')).toBe('text/js');
      expect(options.headers.get('Content-Type')).toBe('text/js');
      done();
    });
  });

  it('post debe usar http.post y headers normales en produccion para endpoint no motor', (done) => {
    httpMock.post.and.returnValue(of({ ok: true }));

    service.post('https://comprasypagos/otro-endpoint', { a: 1 }).subscribe((res) => {
      expect(res).toEqual({ ok: true });
      expect(httpMock.post).toHaveBeenCalled();

      const args = httpMock.post.calls.mostRecent().args;
      const options = args[2] as { headers: HttpHeaders };

      expect(args[0]).toBe('https://comprasypagos/otro-endpoint');
      expect(args[1]).toEqual({ a: 1 });
      expect(options.headers.get('Content-Type')).toBe('application/json');
      expect(options.headers.get('Accept')).toBe('application/json');
      expect(options.headers.get('userId')).toBe('3');
      done();
    });
  });

  it('post debe usar headers OnlyMotor para endpoints del motor en produccion', (done) => {
    sessionStorage.setItem('canal', '23');

    const motorUrl = 'https://miapp/comprasypagos/regInicioTransaccionPagoTC';
    environment.urlComprasyPAgosWef.regInicioTransaccionPagoTC = motorUrl;

    httpMock.post.and.returnValue(of({ ok: true }));

    service.post(motorUrl, { compra: true }).subscribe((res) => {
      expect(res).toEqual({ ok: true });
      expect(httpMock.post).toHaveBeenCalled();

      const args = httpMock.post.calls.mostRecent().args;
      const options = args[2] as { headers: HttpHeaders };

      expect(args[0]).toBe(motorUrl);
      expect(options.headers.get('userId')).toBe('23');
      expect(options.headers.get('Content-Type')).toBe('application/json');
      done();
    });
  });

  it('post debe usar mock URL en no produccion para obtener ofertas de recargas', (done) => {
    httpMock.get.and.returnValue(of({ mock: true }));

    service.post('obtenerOfertaporCategoria', {
      codigoCategoria: Constantes.WPSCategoriasDeCompra.recargas
    }).subscribe((res) => {
      expect(res).toEqual({ mock: true });
      expect(httpMock.get).toHaveBeenCalledWith('assets/mocks/obtenerProductos/obtenerProductosOfertaRecarga.json');
      done();
    });
  });

  it('post debe usar mock fav cuando codigoCategoria contiene prefijo PERU y longitud >= 7', (done) => {
    httpMock.get.and.returnValue(of({ mock: 'fav' }));

    service.post('obtenerOfertaporCategoria', {
      codigoCategoria: Constantes.PREFIJO_PERU + '9999999'
    }).subscribe((res) => {
      expect(res).toEqual({ mock: 'fav' });
      expect(httpMock.get).toHaveBeenCalledWith('assets/mocks/obtenerOfertaporCategoriaFav.json');
      done();
    });
  });

  it('prepararMockUrl debe resolver distintas rutas conocidas y dejar intacta una no reconocida', () => {
    expect((service as any).prepararMockUrl('obtenerOfertaporCategoria', {
      codigoCategoria: Constantes.WPSCategoriasDeCompra.gifCard1
    })).toBe('assets/mocks/obtenerProductos/giftcard/giftcard-gb.json');

    expect((service as any).prepararMockUrl('obtenerOfertaporCategoria', {
      codigoCategoria: Constantes.WPSCategoriasDeCompra.canjeEventosSub1
    })).toBe('assets/mocks/obtenerProductos/obtenerProductosEventos.json');

    expect((service as any).prepararMockUrl('obtenerOfertaporCategoria', {
      codigoCategoria: Constantes.WPSCategoriasDeCompra.videos
    })).toBe('assets/mocks/obtenerProductos/obtenerProductosOfertaClaroVideo.json');

    expect((service as any).prepararMockUrl('url-sin-match', {
      codigoCategoria: '999'
    })).toBe('url-sin-match');
  });

  it('postCommentData debe usar GET cuando el endpoint es un mock assets/', (done) => {
    httpMock.get.and.returnValue(of({ ok: 'mock' }));

    service.postCommentData('assets/mocks/comentario.json', { a: 1 }, { b: 2 }).subscribe((res) => {
      expect(res).toEqual({ ok: 'mock' });
      expect(httpMock.get).toHaveBeenCalledWith('assets/mocks/comentario.json');
      done();
    });
  });

  it('postCommentData debe usar POST con HttpParams para endpoint real', (done) => {
    httpMock.post.and.returnValue(of({ ok: true }));

    service.postCommentData('https://api/comentario', { comentario: 'hola' }, { data: 123 }).subscribe((res) => {
      expect(res).toEqual({ ok: true });
      expect(httpMock.post).toHaveBeenCalled();

      const args = httpMock.post.calls.mostRecent().args;
      const options = args[2] as { headers: HttpHeaders };

      expect(args[0]).toBe('https://api/comentario');
      expect(args[1] instanceof HttpParams).toBeTrue();

      const requestJson = (args[1] as HttpParams).get('requestJson');
      expect(requestJson).toContain('comentario');
      expect(requestJson).toContain('data');

      expect(options.headers.get('Content-Type')).toBe('application/x-www-form-urlencoded;charset=utf-8');
      done();
    });
  });

  it('convivenceUri debe activar production cuando la URL contiene comprasypagos y desactivarlo en otro caso', () => {
    environment.production = true;

    expect((service as any).convivenceUri('url-sin-match')).toBe('url-sin-match');
    expect(environment.production).toBeFalse();

    expect((service as any).convivenceUri('https://miapp/comprasypagos/test')).toBe('https://miapp/comprasypagos/test');
    expect(environment.production).toBeTrue();
  });
});