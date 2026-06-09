import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { WefClientService } from '../core/http/wef-client.service';
import {
  RegistrarTrazabilidadOfertaService,
  RegistrarTrazabilidadOfertaRequest
} from './registrar-trazabilidad-oferta.service';

describe('RegistrarTrazabilidadOfertaService', () => {
  let service: RegistrarTrazabilidadOfertaService;
  let wefClientSpy: jasmine.SpyObj<WefClientService>;

  const requestMock: RegistrarTrazabilidadOfertaRequest = {
    idSesion: 'SESSION_123',
    idProducto: 1001,
    linea: '999999999',
    canal: 2,
    idTipoLinea: 1,
    autenticado: true
  };

  beforeEach(() => {
    const spy = jasmine.createSpyObj('WefClientService', ['post']);

    TestBed.configureTestingModule({
      providers: [
        RegistrarTrazabilidadOfertaService,
        { provide: WefClientService, useValue: spy }
      ]
    });

    service = TestBed.get(RegistrarTrazabilidadOfertaService);
    wefClientSpy = TestBed.get(WefClientService) as jasmine.SpyObj<WefClientService>;
  });

  beforeEach(() => {
    service.registrarTrazabilidadResponse = {
      codigoRespuesta: null,
      idTransaccion: null,
      mensajeRespuesta: null,
      errorService: false
    };
    wefClientSpy.post.calls.reset();
  });

  it('should registrar trazabilidad correctamente', () => {
    const mockResponse = {
      registrarTrazabilidadResponse: {
        responseAudit: {
          codigoRespuesta: '0',
          idTransaccion: 'TX123456',
          mensajeRespuesta: 'Transacción exitosa'
        }
      }
    };

    wefClientSpy.post.and.returnValue(of(mockResponse));

    service.registrarTrazabilidadOferta(requestMock, () => {
      expect(wefClientSpy.post).toHaveBeenCalled();
      expect(service.registrarTrazabilidadResponse.codigoRespuesta).toEqual('0');
      expect(service.registrarTrazabilidadResponse.idTransaccion).toEqual('TX123456');
      expect(service.registrarTrazabilidadResponse.mensajeRespuesta).toEqual('Transacción exitosa');
      expect(service.registrarTrazabilidadResponse.errorService).toBe(false);
    });
  });

  it('should manejar error del servicio al registrar trazabilidad', () => {
    wefClientSpy.post.and.returnValue(throwError({ status: 500 }));

    service.registrarTrazabilidadOferta(requestMock, () => {
      expect(wefClientSpy.post).toHaveBeenCalled();
      expect(service.registrarTrazabilidadResponse.codigoRespuesta).toBeNull();
      expect(service.registrarTrazabilidadResponse.idTransaccion).toBeNull();
      expect(service.registrarTrazabilidadResponse.mensajeRespuesta).toBeNull();
      expect(service.registrarTrazabilidadResponse.errorService).toBe(true);
    });
  });
});