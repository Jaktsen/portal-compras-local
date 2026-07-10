import { throwError, of } from 'rxjs';

import { ProductosRecomendadosService } from './productos-recomendados.service';
import { WefClientService } from '../core/http/wef-client.service';
import { ServicioCompartidoService } from './../core/services/servicio-compartido.service';
import { MethodsService } from 'src/app/services/methods.service';
import { WcmService } from '../services/wcm.service';
import { Constantes } from './constants';
import { environment } from 'src/environments/environment';

describe('ProductosRecomendadosService', () => {
  let service: ProductosRecomendadosService;
  let wcsMock: jasmine.SpyObj<WefClientService>;
  let methodsMock: jasmine.SpyObj<MethodsService>;
  let servicioCompartidoMock: any;
  let wcmServiceMock: any;

  beforeEach(() => {
    wcsMock = jasmine.createSpyObj('WefClientService', ['post']);
    methodsMock = jasmine.createSpyObj('MethodsService', ['converToArray']);
    methodsMock.converToArray.and.callFake((value: any) => Array.isArray(value) ? value : [value]);

    servicioCompartidoMock = {
      msisdn: '999999999'
    };

    wcmServiceMock = {
      whitelistConfig: []
    };

    if (console.log) {
      spyOn(console, 'log');
    }
    if (console.groupCollapsed) {
      spyOn(console, 'groupCollapsed');
    }
    if (console.error) {
      spyOn(console, 'error');
    }
    if (console.groupEnd) {
      spyOn(console, 'groupEnd');
    }

    service = new ProductosRecomendadosService(
      wcsMock,
      servicioCompartidoMock as ServicioCompartidoService,
      methodsMock,
      wcmServiceMock as WcmService
    );
  });

  function buildRequestRecomendado(overrides: any = {}): any {
    return {
      msisdn: '999999999',
      codigocaptcha: '',
      fuenteIngreso: '',
      autenticado: '1',
      tipoLinea: '1',
      tipoCliente: '1',
      idCuenta: '134',
      idRecibo: '134',
      idSesion: 'SESSION_TEST',
      tipoPermiso: '1',
      ...overrides
    };
  }

  function buildProducto(overrides: any = {}) {
    return {
      idProductoDeCompra: '1001',
      nombreProducto: 'Producto Test',
      catvCodCategoria: '1',
      ...overrides
    };
  }

  function buildResponse(overrides: any = {}) {
    return {
      defaultServiceResponse: {
        idRespuesta: '0'
      },
      listaProductosDeCompra: [
        buildProducto({ idProductoDeCompra: '1001', catvCodCategoria: '1' }),
        buildProducto({ idProductoDeCompra: '1002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas })
      ],
      ...overrides
    };
  }

  it('debe crearse correctamente con estado inicial esperado', (done) => {
    expect(service).toBeTruthy();
    expect(service.obtenerRecomendadosResponse).toEqual({
      idRespuesta: null,
      listaProductosCompra: [],
      errorService: false
    });

    service.actualShowRecommended$.subscribe(value => {
      expect(value).toBeTrue();
      done();
    });
  });

  it('applyWhitelist no debe eliminar elementos si la línea autenticada está en whitelist', () => {
    const productos = [
      buildProducto({ idProductoDeCompra: '1001', catvCodCategoria: '1' }),
      buildProducto({ idProductoDeCompra: '1002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas })
    ];

    wcmServiceMock.whitelistConfig[1] = {
      prestame: {
        state: '1',
        allowedNumbers: ['999999999']
      }
    };

    service.applyWhitelist(productos, 1, 'prestame', 'catvCodCategoria', Constantes.WPSCategoriasDeCompra.prestameMegas);

    expect(productos.length).toBe(2);
  });

  it('applyWhitelist debe eliminar elementos filtrados si la línea no está en whitelist', () => {
    const productos = [
      buildProducto({ idProductoDeCompra: '1001', catvCodCategoria: '1' }),
      buildProducto({ idProductoDeCompra: '1002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas }),
      buildProducto({ idProductoDeCompra: '1003', catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas })
    ];

    wcmServiceMock.whitelistConfig[1] = {
      prestame: {
        state: '1',
        allowedNumbers: ['111111111']
      }
    };

    service.applyWhitelist(productos, 1, 'prestame', 'catvCodCategoria', Constantes.WPSCategoriasDeCompra.prestameMegas);

    expect(productos.length).toBe(1);
    expect(productos[0].idProductoDeCompra).toBe('1001');
  });

  it('applyWhitelist no debe eliminar elementos si la configuración no aplica', () => {
    const productos = [
      buildProducto({ idProductoDeCompra: '1001', catvCodCategoria: '1' }),
      buildProducto({ idProductoDeCompra: '1002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas })
    ];

    wcmServiceMock.whitelistConfig[1] = {
      prestame: {
        state: '0',
        allowedNumbers: ['111111111']
      }
    };

    service.applyWhitelist(productos, 1, 'prestame', 'catvCodCategoria', Constantes.WPSCategoriasDeCompra.prestameMegas);

    expect(productos.length).toBe(2);
  });

  it('getProductosRecomendados debe poblar listaProductosCompra cuando idRespuesta es 0', (done) => {
    const requestRecomendado = buildRequestRecomendado();

    wcsMock.post.and.returnValue(of(buildResponse()));

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(wcsMock.post).toHaveBeenCalledWith(
        environment.urlComprasyPAgosWef.obtenerPaquetesSugeridos,
        requestRecomendado
      );
      expect(service.obtenerRecomendadosResponse.idRespuesta).toBe('0');
      expect(service.obtenerRecomendadosResponse.listaProductosCompra.length).toBe(2);
      expect(methodsMock.converToArray).toHaveBeenCalled();
      done();
    });
  });

  it('getProductosRecomendados debe convertir un objeto único a arreglo', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    const producto = buildProducto({ idProductoDeCompra: '2001', catvCodCategoria: '1' });

    wcsMock.post.and.returnValue(of(buildResponse({ listaProductosDeCompra: producto })));

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.listaProductosCompra.length).toBe(1);
      expect(service.obtenerRecomendadosResponse.listaProductosCompra[0].idProductoDeCompra).toBe('2001');
      done();
    });
  });

  it('getProductosRecomendados debe aplicar whitelist y remover prestame si la línea no está permitida', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    wcmServiceMock.whitelistConfig[1] = {
      prestame: {
        state: '1',
        allowedNumbers: ['111111111']
      }
    };

    wcsMock.post.and.returnValue(of(buildResponse()));

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.listaProductosCompra.length).toBe(1);
      expect(service.obtenerRecomendadosResponse.listaProductosCompra[0].catvCodCategoria).toBe('1');
      done();
    });
  });

  it('getProductosRecomendados debe dejar la lista vacía si idRespuesta es diferente de 0', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    wcsMock.post.and.returnValue(of(buildResponse({
      defaultServiceResponse: { idRespuesta: '1' }
    })));

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.idRespuesta).toBe('1');
      expect(service.obtenerRecomendadosResponse.listaProductosCompra).toEqual([]);
      done();
    });
  });

  it('getProductosRecomendados debe dejar lista vacía si listaProductosDeCompra es undefined', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    wcsMock.post.and.returnValue(of(buildResponse({
      listaProductosDeCompra: undefined
    })));

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.idRespuesta).toBe('0');
      expect(service.obtenerRecomendadosResponse.listaProductosCompra).toEqual([]);
      done();
    });
  });

  it('getProductosRecomendados debe entrar al catch de procesamiento si la respuesta viene mal formada', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    wcsMock.post.and.returnValue(of({} as any));

    service.obtenerRecomendadosResponse.idRespuesta = 'PREVIO';
    service.obtenerRecomendadosResponse.listaProductosCompra = ['algo'];

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.idRespuesta).toBeNull();
      expect(service.obtenerRecomendadosResponse.listaProductosCompra).toEqual([]);
      done();
    });
  });

  it('getProductosRecomendados debe marcar errorService cuando el servicio falla', (done) => {
    const requestRecomendado = buildRequestRecomendado();
    wcsMock.post.and.returnValue(throwError({ status: 500 }));

    service.obtenerRecomendadosResponse.errorService = false;

    service.getProductosRecomendados(requestRecomendado, () => {
      expect(service.obtenerRecomendadosResponse.errorService).toBeTrue();
      done();
    });
  });

  it('actualShowRecommended$ debe reflejar el valor actualizado por setActualShowRecommended$', (done) => {
    const emittedValues: boolean[] = [];
    let sub: any;
    sub = service.actualShowRecommended$.subscribe(value => {
      emittedValues.push(value);
      if (emittedValues.length === 2) {
        expect(emittedValues[0]).toBeTrue();
        expect(emittedValues[1]).toBeFalse();
        sub.unsubscribe();
        done();
      }
    });

    service.setActualShowRecommended$(false);
  });
});