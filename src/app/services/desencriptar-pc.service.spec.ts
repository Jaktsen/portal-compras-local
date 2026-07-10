import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { DesencriptarPcService } from './desencriptar-pc.service';
import { WefClientService } from '../core/http/wef-client.service';
import { environment } from 'src/environments/environment';

describe('DesencriptarPcService', () => {
  let service: DesencriptarPcService;
  let wefClientServiceMock: any;

  beforeEach(() => {
    wefClientServiceMock = {
      get: jasmine.createSpy('get')
    };

    TestBed.configureTestingModule({
      providers: [
        DesencriptarPcService,
        { provide: WefClientService, useValue: wefClientServiceMock }
      ]
    });

    service = TestBed.get(DesencriptarPcService);
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('desencriptarPC debe consumir la URL configurada y devolver el número desencriptado cuando textoDecrypt es válido', () => {
    const callback = jasmine.createSpy('callback');
    const listnum = 'abc123==';
    const cn = '3';
    const responseMock = {
      textoDecrypt: 'foo|ms999999999|bar'
    };

    wefClientServiceMock.get.and.returnValue(of(responseMock));

    service.desencriptarPC(listnum, cn, callback);

    expect(wefClientServiceMock.get).toHaveBeenCalledWith(
      environment.urlComprasyPAgosWef.desencriptarPC +
        '?listnum=' + encodeURIComponent(listnum) + '&cn=' + cn
    );
    expect(callback).toHaveBeenCalledWith('999999999');
  });

  it('desencriptarPC debe devolver null cuando textoDecrypt no existe', () => {
    const callback = jasmine.createSpy('callback');

    wefClientServiceMock.get.and.returnValue(of({}));

    service.desencriptarPC('encoded', '1', callback);

    expect(callback).toHaveBeenCalledWith(null);
  });

  it('desencriptarPC debe devolver null cuando textoDecrypt no tiene el formato esperado', () => {
    const callback = jasmine.createSpy('callback');

    wefClientServiceMock.get.and.returnValue(of({ textoDecrypt: 'sin-separador' }));

    service.desencriptarPC('encoded', '1', callback);

    expect(callback).toHaveBeenCalledWith(null);
  });

  it('desencriptarPC debe devolver una cadena vacía cuando la segunda parte existe pero no tiene contenido después del prefijo', () => {
    const callback = jasmine.createSpy('callback');

    wefClientServiceMock.get.and.returnValue(of({ textoDecrypt: 'foo|ms|bar' }));

    service.desencriptarPC('encoded', '1', callback);

    expect(callback).toHaveBeenCalledWith('');
  });

  it('desencriptarPC debe devolver null cuando el servicio GET responde con error', () => {
    const callback = jasmine.createSpy('callback');

    wefClientServiceMock.get.and.returnValue(throwError({ status: 500 }));

    service.desencriptarPC('encoded', '1', callback);

    expect(callback).toHaveBeenCalledWith(null);
  });
});