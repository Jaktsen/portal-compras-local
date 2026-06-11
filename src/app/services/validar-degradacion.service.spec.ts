import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ValidarDegradacionService } from './validar-degradacion.service';
import { WefClientService } from '../core/http/wef-client.service';
import { environment } from 'src/environments/environment';

describe('ValidarDegradacionService', () => {
  let service: ValidarDegradacionService;
  let wefClientServiceMock: any;

  beforeEach(() => {
    wefClientServiceMock = {
      post: jasmine.createSpy('post')
    };

    TestBed.configureTestingModule({
      providers: [
        ValidarDegradacionService,
        { provide: WefClientService, useValue: wefClientServiceMock }
      ]
    });

    service = TestBed.inject(ValidarDegradacionService);
  });

  it('debe crearse y tener la estructura inicial de respuesta', () => {
    expect(service).toBeTruthy();
    expect(service.validarDegradacionResponse).toEqual({
      idRespuesta: null,
      idSesion: null,
      idTransaccional: null,
      mensaje: null,
      degradado: null,
      IdentificadorUsuarioToBeRequestType: {
        idContrato: '',
        coIdPub: '',
        csId: '',
        contractIdPub: ''
      }
    });
  });

  it('validarDegradacionServ debe consumir el endpoint configurado y mapear respuesta exitosa con identificador', () => {
    const callback = jasmine.createSpy('callback');
    const data = {
      tipoLinea: '1',
      codTipoLinea: '1',
      idProductoServicio: '51999999999'
    };

    const responseMock = {
      defaultServiceResponse: {
        idRespuesta: '0',
        idSesion: 'SESSION_TEST',
        idTransaccional: 'TRANS_TEST',
        mensaje: 'OK'
      },
      degradacion: {
        degradado: true,
        identificadorUsuarioToBeRequest: {
          idContrato: 'IC01',
          coIdPub: 'CO01',
          csId: 'CS01',
          contractIdPub: 'CP01'
        }
      }
    };

    wefClientServiceMock.post.and.returnValue(of(responseMock));

    service.validarDegradacionServ(callback, data);

    expect(wefClientServiceMock.post).toHaveBeenCalledWith(
      environment.urlComprasyPAgosWef.validarDegradacion,
      data
    );
    expect(service.validarDegradacionResponse.idRespuesta).toBe('0');
    expect(service.validarDegradacionResponse.idSesion).toBe('SESSION_TEST');
    expect(service.validarDegradacionResponse.idTransaccional).toBe('TRANS_TEST');
    expect(service.validarDegradacionResponse.mensaje).toBe('OK');
    expect(service.validarDegradacionResponse.degradado).toBeTrue();
    expect(service.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType).toEqual({
      idContrato: 'IC01',
      coIdPub: 'CO01',
      csId: 'CS01',
      contractIdPub: 'CP01'
    });
    expect(callback).toHaveBeenCalled();
  });

  it('validarDegradacionServ debe manejar respuesta exitosa sin identificadorUsuarioToBeRequest', () => {
    const callback = jasmine.createSpy('callback');
    const responseMock = {
      defaultServiceResponse: {
        idRespuesta: '0',
        idSesion: 'SESSION_NO_IDENTIFIER',
        idTransaccional: 'TRANS_NO_IDENTIFIER',
        mensaje: 'OK'
      },
      degradacion: {
        degradado: false,
        identificadorUsuarioToBeRequest: null
      }
    };

    wefClientServiceMock.post.and.returnValue(of(responseMock));

    service.validarDegradacionServ(callback, { idProductoServicio: '1' });

    expect(service.validarDegradacionResponse.idRespuesta).toBe('0');
    expect(service.validarDegradacionResponse.idSesion).toBe('SESSION_NO_IDENTIFIER');
    expect(service.validarDegradacionResponse.idTransaccional).toBe('TRANS_NO_IDENTIFIER');
    expect(service.validarDegradacionResponse.mensaje).toBe('OK');
    expect(service.validarDegradacionResponse.degradado).toBeFalse();
    expect(service.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType).toEqual({
      idContrato: '',
      coIdPub: '',
      csId: '',
      contractIdPub: ''
    });
    expect(callback).toHaveBeenCalled();
  });

  it('validarDegradacionServ debe mapear respuesta no exitosa e invocar callback', () => {
    const callback = jasmine.createSpy('callback');
    const responseMock = {
      defaultServiceResponse: {
        idRespuesta: '2',
        idSesion: 'SESSION_ERROR',
        idTransaccional: 'TRANS_ERROR',
        mensaje: 'No OK'
      },
      degradacion: {
        degradado: null,
        identificadorUsuarioToBeRequest: null
      }
    };

    wefClientServiceMock.post.and.returnValue(of(responseMock));

    service.validarDegradacionServ(callback, { any: 'data' });

    expect(service.validarDegradacionResponse.idRespuesta).toBe('2');
    expect(service.validarDegradacionResponse.idSesion).toBe('SESSION_ERROR');
    expect(service.validarDegradacionResponse.idTransaccional).toBe('TRANS_ERROR');
    expect(service.validarDegradacionResponse.mensaje).toBe('No OK');
    expect(callback).toHaveBeenCalled();
  });

  it('validarDegradacionServ debe invocar callback cuando el post falla', () => {
    const callback = jasmine.createSpy('callback');

    wefClientServiceMock.post.and.returnValue(throwError({ status: 500 }));

    service.validarDegradacionServ(callback, { any: 'data' });

    expect(callback).toHaveBeenCalled();
    expect(service.validarDegradacionResponse.idRespuesta).toBeNull();
  });
});