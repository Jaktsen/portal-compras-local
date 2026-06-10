import { of, throwError } from 'rxjs';

import { ObtenerMetodosPagoService } from './obtener-metodos-pago.service';
import { Constantes } from './constants';
import { WefClientService } from '../core/http/wef-client.service';
import { MethodsService } from './methods.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { ObtenerSaldoGEService } from './obtener-saldo-ge.service';
import { environment } from 'src/environments/environment';

describe('ObtenerMetodosPagoService', () => {
  let service: ObtenerMetodosPagoService;

  let wefClientMock: jasmine.SpyObj<WefClientService>;
  let methodsMock: jasmine.SpyObj<MethodsService>;
  let goMock: jasmine.SpyObj<GlobalObjectService>;
  let scMock: any;
  let ocspMock: any;

  const mockConfigBloqueoWCM = [
    {
      Codigos: [
        {},
        {
          M2: [
            { codigo: 'BLOQ_COB', descripcion: 'Bloqueo por cobranzas' }
          ]
        },
        {
          M3: [
            { codigo: 'BLOQ_LC', descripcion: 'Bloqueo por límite de crédito' }
          ]
        }
      ]
    },
    {
      Mensajes: [
        {},
        {
          titulo: '',
          mensaje: 'No puedes cargar la compra a tu recibo debido&lt;br&gt;a que tienes una deuda pendiente'
        },
        {
          titulo: '',
          mensaje: 'No puedes cargar la compra a tu recibo debido&lt;br&gt;a que superaste tu límite de crédito'
        }
      ]
    }
  ];

  const mockOrdenMetodos = [
    {
      tipoCliente: 'POSTPAGO',
      star: 'STAR_POST',
      listaMetodosDePago: { 4: 1, 3: 2, 2: 3, 1: 4 }
    },
    {
      tipoCliente: 'PREPAGO',
      star: 'STAR_PRE',
      listaMetodosDePago: { 3: 1, 2: 2, 4: 3, 1: 4 }
    }
  ];

  beforeEach(() => {
    wefClientMock = jasmine.createSpyObj('WefClientService', ['post']);
    methodsMock = jasmine.createSpyObj('MethodsService', [
      'converToArray',
      'isProductCanjeEventos',
      'isFlowPortalRecargas'
    ]);
    goMock = jasmine.createSpyObj('GlobalObjectService', ['getObject']);

    methodsMock.converToArray.and.callFake((value: any) => {
      return Array.isArray(value) ? value : [value];
    });
    methodsMock.isProductCanjeEventos.and.returnValue(false);
    methodsMock.isFlowPortalRecargas.and.returnValue(false);

    goMock.getObject.and.callFake((key: string) => {
      if (key === 'configBloqueos') {
        return mockConfigBloqueoWCM;
      }
      if (key === 'ordenarMetodos') {
        return mockOrdenMetodos;
      }
      return null;
    });

    scMock = {
      isIFILTE: false,
      isAdmin: false,
      codigoBloqueo: null,
      isblockCR: false,
      msisdn: '999999999',
      tipoLinea: '1',
      tipoCliente: '1',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      idSesion: 'SESSION_TEST',
      canal: '1',
      pivot: '0',
      codigoPlanTarifario: 'PLAN001',
      codigoPlanComercial: 'COM001'
    };

    ocspMock = {};

    service = new ObtenerMetodosPagoService(
      wefClientMock,
      methodsMock,
      scMock as ServicioCompartidoService,
      ocspMock as ObtenerSaldoGEService,
      goMock
    );
  });

  function buildMetodoPago(overrides: any = {}) {
    return {
      idMetodoPago: '1',
      tipoMetodoPago: '1',
      nombre: 'Claro Puntos',
      fechaVigencia: '2099-12-31 00:00:00.0',
      fechaCompra: '2099-12-01 00:00:00.0',
      precioMoneda: '10',
      simboloMoneda: 'S/',
      cantidad: '10',
      unidadCantidad: 'MB',
      estado: '1',
      totalClaroPuntos: '100',
      flagMuestraTerminosCondiciones: false,
      ...overrides
    };
  }

  function buildProducto(overrides: any = {}) {
    return {
      idProductoDeCompra: '1001',
      codTipoLinea: '1',
      catvCodCategoria: '1',
      idTipoLinea: '',
      codigoProducto: 'COD001',
      dynamicProductFlux: false,
      precioMoneda: '10',
      vigencia: 5,
      ...overrides
    };
  }

  function buildResponse(listaMetodoPago: any[], idRespuesta: string = '0', flagPaqueteIlimitado: boolean = false) {
    return {
      defaultServiceResponse: {
        idRespuesta,
        flagPaqueteIlimitado
      },
      listaMetodoPago
    };
  }

  it('debe crear el servicio y cargar configBloqueos y ordenarMetodos desde GlobalObjectService', () => {
    expect(service).toBeTruthy();
    expect(goMock.getObject).toHaveBeenCalledWith('configBloqueos');
    expect(goMock.getObject).toHaveBeenCalledWith('ordenarMetodos');
    expect(service.configBloqueos).toEqual(mockConfigBloqueoWCM);
    expect(service.listaOrdenadaMetodoPago).toEqual(mockOrdenMetodos);
  });

  it('debe ordenar metodos de pago y dejar deshabilitados al final', () => {
    const listMetodoPago = [
      { nombre: 'Claro Puntos', tipoMetodoPago: '1', estado: '1' },
      { nombre: 'Saldo de Recarga', tipoMetodoPago: '4', estado: '1' },
      { nombre: 'Tarjeta', tipoMetodoPago: '3', estado: '1' },
      { nombre: 'Cargo en Recibo', tipoMetodoPago: '2', estado: '0' }
    ];

    const ordered = service.ordenarMetodosPago(listMetodoPago, { 3: 1, 2: 2, 4: 3, 1: 4 });

    expect(ordered[0].tipoMetodoPago).toBe('3');
    expect(ordered[1].tipoMetodoPago).toBe('4');
    expect(ordered[2].tipoMetodoPago).toBe('1');
    expect(ordered[3].tipoMetodoPago).toBe('2');
  });

  it('debe retornar error generico cuando post falla', (done) => {
    wefClientMock.post.and.returnValue(throwError({ status: 500 }));

    service.obtenerMetodosDePago(buildProducto(), '100').subscribe((res: any) => {
      expect(res.idRespuesta).toBe(Constantes.obtenerMegodosPago_GenericErrorCode);
      expect(res.listMetodoPago).toEqual([]);
      expect(res.flagPaqueteIlimitado).toBe(false);
      expect(res.tipoMetodoPagoStar).toBe('');
      done();
    });
  });

  it('debe obtener y ordenar metodos de pago con respuesta exitosa y flagPaqueteIlimitado', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        idMetodoPago: '21',
        tipoMetodoPago: Constantes.WPSMediosDePago.puntosClaro.codigo,
        nombre: 'Claro Puntos',
        totalClaroPuntos: '100',
        cantidad: '10'
      }),
      buildMetodoPago({
        idMetodoPago: '2',
        tipoMetodoPago: Constantes.WPSMediosDePago.cargarEnRecibo.codigo,
        nombre: 'Cargo en Recibo',
        flagMuestraTerminosCondiciones: true
      }),
      buildMetodoPago({
        idMetodoPago: '3',
        tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
        nombre: 'Tarjeta'
      }),
      buildMetodoPago({
        idMetodoPago: '4',
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga',
        precioMoneda: '5'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago, '0', true)));

    service.obtenerMetodosDePago(buildProducto({ idTipoLinea: '' }), '100').subscribe((res: any) => {
      expect(res.idRespuesta).toBe('0');
      expect(res.flagPaqueteIlimitado).toBe('true');
      expect(res.listMetodoPago.length).toBe(4);

      expect(res.listMetodoPago[0].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.tarjetaCredito.codigo);
      expect(res.listMetodoPago[1].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.cargarEnRecibo.codigo);
      expect(res.listMetodoPago[2].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.saldoPrepago.codigo);
      expect(res.listMetodoPago[3].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.puntosClaro.codigo);

      done();
    });
  });

  it('debe filtrar solo saldo prepago para productos pontis', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.puntosClaro.codigo,
        nombre: 'Claro Puntos'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
        nombre: 'Tarjeta'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(
      buildProducto({ catvCodCategoria: Constantes.WPSCategoriasDeCompra.pontis }),
      '100'
    ).subscribe((res: any) => {
      expect(res.listMetodoPago.length).toBe(1);
      expect(res.listMetodoPago[0].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.saldoPrepago.codigo);
      done();
    });
  });

  it('debe filtrar solo claro puntos para productos canje eventos', (done) => {
    methodsMock.isProductCanjeEventos.and.returnValue(true);

    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.puntosClaro.codigo,
        nombre: 'Claro Puntos'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
        nombre: 'Tarjeta'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(buildProducto(), '100').subscribe((res: any) => {
      expect(res.listMetodoPago.length).toBe(1);
      expect(res.listMetodoPago[0].tipoMetodoPago).toBe(Constantes.WPSMediosDePago.puntosClaro.codigo);
      done();
    });
  });

  it('debe eliminar cargo en recibo para paquetes exclusivos online prepago', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.cargarEnRecibo.codigo,
        nombre: 'Cargo en Recibo'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
        nombre: 'Tarjeta'
      }),
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(
      buildProducto({
        catvCodCategoria: Constantes.WPSCategoriasDeCompra.paquetesExclusivosOnline,
        codTipoLinea: '1'
      }),
      '100'
    ).subscribe((res: any) => {
      expect(res.listMetodoPago.some((m) => m.tipoMetodoPago === Constantes.WPSMediosDePago.cargarEnRecibo.codigo)).toBeFalse();
      done();
    });
  });

  it('debe ordenar por idTipoLinea y devolver tipoMetodoPagoStar', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: '1',
        nombre: 'Claro Puntos'
      }),
      buildMetodoPago({
        tipoMetodoPago: '4',
        nombre: 'Saldo de Recarga'
      }),
      buildMetodoPago({
        tipoMetodoPago: '3',
        nombre: 'Tarjeta'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(
      buildProducto({ idTipoLinea: 'PREPAGO' }),
      '100'
    ).subscribe((res: any) => {
      expect(res.tipoMetodoPagoStar).toBe('STAR_PRE');
      expect(res.listMetodoPago[0].tipoMetodoPago).toBe('3');
      done();
    });
  });

  it('debe deshabilitar saldo prepago cuando el credito no alcanza', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga',
        precioMoneda: '20',
        estado: '1'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(buildProducto(), '10').subscribe((res: any) => {
      const metodo = res.listMetodoPago[0];
      expect(metodo.estado).toBe('0');
      expect(metodo.mostrarMensajeSaldoPrepagoInsuficiente).toBeTrue();
      done();
    });
  });

  it('debe mantener saldo prepago habilitado cuando el credito alcanza', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.saldoPrepago.codigo,
        nombre: 'Saldo de Recarga',
        precioMoneda: '5',
        estado: '1'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(buildProducto(), '10').subscribe((res: any) => {
      const metodo = res.listMetodoPago[0];
      expect(metodo.estado).toBe('1');
      expect(metodo.mostrarMensajeSaldoPrepagoInsuficiente).toBeFalse();
      done();
    });
  });

  it('debe deshabilitar claro puntos cuando no alcanza la cantidad de puntos', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.puntosClaro.codigo,
        nombre: 'Claro Puntos',
        totalClaroPuntos: '5',
        cantidad: '10',
        estado: '1'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(buildProducto(), '100').subscribe((res: any) => {
      const metodo = res.listMetodoPago[0];
      expect(metodo.estado).toBe('0');
      expect(metodo.mostrarMensajeClaroPuntosInsuficiente).toBeTrue();
      done();
    });
  });

  it('debe deshabilitar cargo en recibo por codigo de deuda pendiente', (done) => {
    scMock.codigoBloqueo = 'BLOQ_COB';

    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.cargarEnRecibo.codigo,
        nombre: 'Cargo en Recibo',
        estado: '1'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(buildProducto(), '100').subscribe((res: any) => {
      const metodo = res.listMetodoPago[0];
      expect(metodo.estado).toBe('0');
      expect(metodo.medioPagarRecibo.mensaje).toContain('deuda pendiente');
      done();
    });
  });

  it('debe preparar customErrorPopup para tarjeta cuando backend la devuelve bloqueada por paquete ilimitado', (done) => {
    const fieldCode = Constantes.WPSPaqueteIlimitadoConstantes.value.PaqueteIlimitadoCodeField;
    const fieldMessage = Constantes.WPSPaqueteIlimitadoConstantes.value.PaqueteIlimitadoMessageField;

    const tarjeta = buildMetodoPago({
      tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
      nombre: 'Tarjeta',
      estado: '0'
    });

    tarjeta[fieldCode] = '1';
    tarjeta[fieldMessage] = 'Paquete ilimitado activo';

    wefClientMock.post.and.returnValue(of(buildResponse([tarjeta])));

    service.obtenerMetodosDePago(buildProducto(), '100').subscribe((res: any) => {
      const metodo = res.listMetodoPago[0];
      expect(metodo.estado).toBe('0');
      expect(metodo.customErrorPopup.showError).toBeTrue();
      expect(metodo.customErrorPopup.messageTitle).toBe(Constantes.WPSMensajeError.value.atencion);
      expect(metodo.customErrorPopup.message).toBe('Paquete ilimitado activo');
      done();
    });
  });

  it('debe ajustar precioMoneda en dynamicProductFlux', (done) => {
    const listaMetodoPago = [
      buildMetodoPago({
        tipoMetodoPago: Constantes.WPSMediosDePago.tarjetaCredito.codigo,
        nombre: 'Tarjeta',
        precioMoneda: '1'
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(listaMetodoPago)));

    service.obtenerMetodosDePago(
      buildProducto({
        dynamicProductFlux: true,
        precioMoneda: '25'
      }),
      '100'
    ).subscribe((res: any) => {
      expect(res.listMetodoPago[0].precioMoneda).toBe('25');
      done();
    });
  });

  it('debe marcar isIFILTE en servicio compartido cuando codTipoLinea es 6', (done) => {
    wefClientMock.post.and.returnValue(of(buildResponse([])));

    service.obtenerMetodosDePago(
      buildProducto({ codTipoLinea: '6' }),
      '100'
    ).subscribe(() => {
      expect(scMock.isIFILTE).toBeTrue();
      done();
    });
  });

  it('debe usar request con dataLineaTobe cuando se envia dataLineaTobe', (done) => {
    wefClientMock.post.and.returnValue(of(buildResponse([])));

    const dataLineaTobe = {
      idContrato: 'ID_CONTRATO',
      coIdPub: 'CO_ID_PUB',
      csId: 'CS_ID',
      contractIdPub: 'CONTRACT_ID_PUB'
    };

    service.obtenerMetodosDePago(
      buildProducto(),
      '100',
      dataLineaTobe
    ).subscribe(() => {
      expect(wefClientMock.post).toHaveBeenCalled();
      done();
    });
  });

  it('debe verificar codigos de bloqueo de deuda y limite de credito', () => {
    service.confBloqueosCodigos2WCM = mockConfigBloqueoWCM[0].Codigos[1].M2;
    service.confBloqueosCodigos3WCM = mockConfigBloqueoWCM[0].Codigos[2].M3;

    expect(service.verificaCodigoDeudaPendiente('BLOQ_COB')).toBeTrue();
    expect(service.verificaCodigoDeudaPendiente('NO_EXISTE')).toBeFalse();

    expect(service.verificaCodigoLimiteCredito('BLOQ_LC')).toBeTrue();
    expect(service.verificaCodigoLimiteCredito('NO_EXISTE')).toBeFalse();
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para categoria SMS', () => {
    expect(
      service.getMetodosPagoProductoInformacionLink(Constantes.WPSCategoriasDeCompra.smsmms)
    ).toBe('https://www.claro.com.pe/personas/movil/beneficios-adicionales/sms-ilimitado-1sol/');
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para linea corporativa', () => {
    scMock.tipoCliente = '2';
    scMock.tipoLinea = '2';

    expect(service.getMetodosPagoProductoInformacionLink('categoria')).toBe(
      'https://www.claro.com.pe/negocios/movil/recargas/?tab=internet'
    );
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para flow recargas prepago', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(true);
    scMock.tipoCliente = '1';
    scMock.tipoLinea = '1';

    expect(service.getMetodosPagoProductoInformacionLink('categoria')).toBe(
      'https://www.claro.com.pe/personas/movil/prepago/?tab=recarga5'
    );
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para flow recargas postpago', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(true);
    scMock.tipoCliente = '1';
    scMock.tipoLinea = '2';

    expect(service.getMetodosPagoProductoInformacionLink('categoria')).toBe(
      'https://www.claro.com.pe/personas/movil/beneficios-adicionales/?tab=postpago'
    );
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para flujo normal prepago', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(false);
    scMock.tipoCliente = '1';
    scMock.tipoLinea = '1';

    expect(service.getMetodosPagoProductoInformacionLink('categoria')).toBe(
      'https://www.claro.com.pe/personas/movil/prepago/paquetes/#megas'
    );
  });

  it('debe resolver getMetodosPagoProductoInformacionLink para flujo normal postpago', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(false);
    scMock.tipoCliente = '1';
    scMock.tipoLinea = '2';

    expect(service.getMetodosPagoProductoInformacionLink('categoria')).toBe(
      'https://www.claro.com.pe/personas/beneficios/movil/paquetes-internet/'
    );
  });
});