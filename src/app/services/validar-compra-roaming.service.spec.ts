import { of, throwError } from 'rxjs';

import { ValidarCompraRoamingService } from './validar-compra-roaming.service';
import { WefClientService } from '../core/http/wef-client.service';
import { ServicioCompartidoService } from './../core/services/servicio-compartido.service';
import { Constantes } from './constants';
import { environment } from 'src/environments/environment';

describe('ValidarCompraRoamingService', () => {
  let service: ValidarCompraRoamingService;
  let wcsMock: jasmine.SpyObj<WefClientService>;
  let servicioCompartidoMock: any;

  beforeEach(() => {
    wcsMock = jasmine.createSpyObj('WefClientService', ['post']);
    servicioCompartidoMock = {
      isAdmin: true,
      msisdn: '999999999',
      isONE: false
    };

    spyOn(console, 'log');

    service = new ValidarCompraRoamingService(
      wcsMock,
      servicioCompartidoMock as ServicioCompartidoService
    );

    sessionStorage.clear();
  });

  function buildParmRoaming(overrides: any = {}) {
    return {
      tipoVal: Constantes.WPSTipoClic.value.clicCategoria,
      zone_code: '7',
      tipoRoming: null,
      vigenciaProducto: null,
      idProductoDeCompra: '1001',
      idProductoServicio: '999999999',
      email: 'test@correo.com',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      tipoLinea: '1',
      tipoCliente: '1',
      idCuenta: '134',
      idRecibo: '134',
      flagPivot: '0',
      idSesion: 'SESSION_TEST',
      tipoPermiso: '1',
      ...overrides
    };
  }

  it('debe crear el servicio y mantener estructuras iniciales', () => {
    expect(service).toBeTruthy();
    expect(service.validarRoamingResponse).toEqual({
      idRespuesta: null,
      mensaje: null,
      errorService: false
    });
    expect(service.validarRoamingActivoResponse).toEqual({
      idRespuesta: null,
      listServiciosAdicionales: [],
      status: false
    });
  });

  it('debe construir request para clicCategoria', () => {
    sessionStorage.setItem(Constantes.flagFav, 'FAV');

    const request = service.getrequestValidarRoaming(
      buildParmRoaming({ tipoVal: Constantes.WPSTipoClic.value.clicCategoria })
    );

    expect(request.admin).toBeTrue();
    expect(request.flagFavorito).toBe('FAV');
    expect(request.tipoValidacion).toBe(Constantes.WPSTipoClic.value.clicCategoria);
    expect(request.idCategoriaDeCompra).toBeNull();
    expect(request.idProductoServicio).toBe('999999999');
    expect(request.idSesion).toBe('SESSION_TEST');
  });

  it('debe construir request para clicPaises sin vigencia y con vigencia', () => {
    let request = service.getrequestValidarRoaming(
      buildParmRoaming({
        tipoVal: Constantes.WPSTipoClic.value.clicPaises,
        zone_code: '96',
        tipoRoming: '',
        vigenciaProducto: '30'
      })
    );

    expect(request.tipoValidacion).toBe(Constantes.WPSTipoClic.value.clicPaises);
    expect(request.idCategoriaDeCompra).toBe('96');
    expect(request.vigenciaProducto).toBeNull();

    request = service.getrequestValidarRoaming(
      buildParmRoaming({
        tipoVal: Constantes.WPSTipoClic.value.clicPaises,
        zone_code: '96',
        tipoRoming: 'MENSUAL',
        vigenciaProducto: '30'
      })
    );

    expect(request.idCategoriaDeCompra).toBe('96');
    expect(request.vigenciaProducto).toBe('30');
  });

  it('debe construir request para clicOfertas u otros tipos usando idProductoDeCompra', () => {
    const request = service.getrequestValidarRoaming(
      buildParmRoaming({
        tipoVal: Constantes.WPSTipoClic.value.clicOfertas,
        idProductoDeCompra: '5555'
      })
    );

    expect(request.tipoValidacion).toBe(Constantes.WPSTipoClic.value.clicOfertas);
    expect(request.idProductoDeCompra).toBe('5555');
  });

  it('debe llamar validarProductodeCompraRoaming y guardar respuesta exitosa', (done) => {
    const parmRoaming = buildParmRoaming({
      tipoVal: Constantes.WPSTipoClic.value.clicCategoria
    });

    wcsMock.post.and.returnValue(
      of({
        defaultServiceResponse: {
          idRespuesta: '0',
          mensaje: 'OK'
        }
      })
    );

    service.validarProductodeCompraRoaming(parmRoaming, () => {
      expect(wcsMock.post).toHaveBeenCalledWith(
        environment.urlComprasyPAgosWef.validarProductoCompra,
        jasmine.objectContaining({
          tipoValidacion: Constantes.WPSTipoClic.value.clicCategoria,
          idProductoServicio: '999999999'
        })
      );
      expect(service.validarRoamingResponse.idRespuesta).toBe('0');
      expect(service.validarRoamingResponse.mensaje).toBe('OK');
      expect(service.validarRoamingResponse.errorService).toBeFalse();
      done();
    });
  });

  it('debe convertir clicMensual y clicDiario a clicPaises antes de enviar', (done) => {
    wcsMock.post.and.returnValue(
      of({
        defaultServiceResponse: {
          idRespuesta: '0',
          mensaje: 'OK'
        }
      })
    );

    const parmMensual = buildParmRoaming({
      tipoVal: Constantes.WPSTipoClic.value.clicMensual
    });

    service.validarProductodeCompraRoaming(parmMensual, () => {
      const requestMensual = wcsMock.post.calls.mostRecent().args[1];
      expect(parmMensual.tipoVal).toBe(Constantes.WPSTipoClic.value.clicPaises);
      expect(requestMensual.tipoValidacion).toBe(Constantes.WPSTipoClic.value.clicPaises);

      const parmDiario = buildParmRoaming({
        tipoVal: Constantes.WPSTipoClic.value.clicDiario
      });

      service.validarProductodeCompraRoaming(parmDiario, () => {
        const requestDiario = wcsMock.post.calls.mostRecent().args[1];
        expect(parmDiario.tipoVal).toBe(Constantes.WPSTipoClic.value.clicPaises);
        expect(requestDiario.tipoValidacion).toBe(Constantes.WPSTipoClic.value.clicPaises);
        done();
      });
    });
  });

  it('debe marcar errorService cuando validarProductodeCompraRoaming falla', (done) => {
    wcsMock.post.and.returnValue(throwError({ status: 500 }));

    service.validarRoamingResponse.errorService = false;

    service.validarProductodeCompraRoaming(buildParmRoaming(), () => {
      expect(service.validarRoamingResponse.errorService).toBeTrue();
      done();
    });
  });

  it('debe llamar validarRoamingActivo con flagPivot 0 y guardar status cuando idRespuesta es 0', (done) => {
    servicioCompartidoMock.isONE = false;

    const parmRoaming = buildParmRoaming({
      idProductoServicio: '999999999',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      tipoLinea: '1',
      tipoCliente: '1'
    });

    wcsMock.post.and.returnValue(
      of({
        defaultServiceResponse: {
          idRespuesta: '0'
        },
        listado: [
          {
            status: true,
            nombre: 'Roaming Activo'
          }
        ]
      })
    );

    service.validarRoamingActivo(parmRoaming, () => {
      expect(wcsMock.post).toHaveBeenCalledWith(
        environment.urlComprasyPAgosWef.validarRoaming,
        jasmine.objectContaining({
          email: '999999999',
          tipoDocumento: 'DNI',
          numeroDocumento: '12345678',
          msisdn: '999999999',
          tipoLinea: '1',
          tipoCliente: '1',
          flagPivot: '0',
          idProductoServicio: '999999999'
        })
      );

      expect(service.validarRoamingActivoResponse.idRespuesta).toBe('0');
      expect(service.validarRoamingActivoResponse.listServiciosAdicionales).toEqual({
        status: true,
        nombre: 'Roaming Activo'
      });
      expect(service.validarRoamingActivoResponse.status).toBeTrue();
      done();
    });
  });

  it('debe usar flagPivot 1 cuando servicioCompartido.isONE es true', (done) => {
    servicioCompartidoMock.isONE = true;

    wcsMock.post.and.returnValue(
      of({
        defaultServiceResponse: {
          idRespuesta: '1'
        },
        listado: []
      })
    );

    service.validarRoamingActivo(buildParmRoaming(), () => {
      const request = wcsMock.post.calls.mostRecent().args[1];
      expect(request.flagPivot).toBe('1');
      expect(service.validarRoamingActivoResponse.idRespuesta).toBe('1');
      expect(service.validarRoamingActivoResponse.status).toBeFalse();
      done();
    });
  });

  it('debe ejecutar callback en validarRoamingActivo aunque ocurra error', (done) => {
    wcsMock.post.and.returnValue(throwError({ status: 500 }));

    service.validarRoamingActivo(buildParmRoaming(), () => {
      expect(wcsMock.post).toHaveBeenCalled();
      done();
    });
  });
});