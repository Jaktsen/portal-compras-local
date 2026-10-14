import { CallbackPagoComponent } from './callback-pago.component';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Constantes } from 'src/app/services/constants';
import { MotorPagosGatewayService } from 'src/app/services/motor-pagos-gateway.service';

describe('CallbackPagoComponent', () => {
  let component: CallbackPagoComponent;
  let routerMock: jasmine.SpyObj<Router>;
  let routeMock: any;
  let motorPagosMock: jasmine.SpyObj<MotorPagosGatewayService>;

  const respuestaMotorCallback = {
    responseAudit: {
      idTransaccion: '5c3d043b-84be-428a-885e-08410d8792c1',
      codigoRespuesta: '0',
      mensajeRespuesta: 'Operacion Exitosa'
    },
    responseData: {
      respuestaPasarela: {
        code: '000',
        codeAuthorization: '142237',
        message: 'Aprobado y completado con exito',
        fechaTransaccion: '260921170711'
      },
      respuestaNotificacion: JSON.stringify({
        numeroOperacion: '9019570',
        codigoAutorizacion: '142237',
        importePagado: 10.0,
        simboloMoneda: 'S/',
        horaCompra: '2026-09-21T17:07:16.147-05:00',
        nroDocumentoAutorizado: '',
        vigenciaProducto: '5',
        defaultServiceResponse: {
          idRespuesta: '0',
          mensaje: 'Proceso Exitoso.'
        }
      })
    }
  };

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
    
    routerMock = jasmine.createSpyObj('Router', ['navigate']);
    routeMock = {
      queryParams: of({})
    };

    spyOnProperty(window, 'parent', 'get').and.returnValue(window);
    spyOn(window, 'postMessage');

    motorPagosMock = jasmine.createSpyObj(
      'MotorPagosGatewayService',
      ['callbackPago']
    );
    motorPagosMock.callbackPago.and.returnValue(of(null));

    component = new CallbackPagoComponent(
      routeMock as ActivatedRoute,
      routerMock,
      motorPagosMock
    );
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('en top-level debe ir a confirma sin llamar pagarDocumento', () => {
    routeMock.queryParams = of({
      token: 'TOK-OK',
      nroOrden: 'ORD9',
      idTransaccion: 'TX-1'
    });

    component.ngOnInit();

    expect(motorPagosMock.callbackPago).not.toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {
        nroOrden: 'ORD9',
        idTransaccion: 'TX-1',
        token: 'TOK-OK'
      },
      replaceUrl: true
    });
    expect(component.mostrarLoading).toBeTrue();
    expect(component.nroOrden).toBe('ORD9');
    expect(component.token).toBe('TOK-OK');
  });

  it('en top-level debe volver a confirmar compra cuando el pago falla', () => {
    routeMock.queryParams = of({
      token: 'TOK-ERR',
      nroOrden: 'ORD8',
      codigo: '11',
      mensaje: 'Fondos insuficientes'
    });

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA)).toBe('1');
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.codigo).toBe('11');
  });

  it('codigo distinto de 0 vuelve a confirmar compra', () => {
    routeMock.queryParams = of({
      nroOrden: '10051737',
      idTransaccion: 'cb63-test',
      codigo: '-3',
      mensaje: 'Error inesperado: null'
    });

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.codigo).toBe('-3');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
  });

  it('codigo no numerico vuelve a confirmar compra', () => {
    routeMock.queryParams = of({
      nroOrden: 'ORD-ERROR',
      codigo: 'ERROR'
    });

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.codigo).toBe('ERROR');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
  });

  it('debe completar token desde objeto en sessionStorage si no viene en query', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ objeto: 'TOK-SESS' })
    );
    routeMock.queryParams = of({ nroOrden: 'ORD9' });

    component.ngOnInit();

    expect(component.token).toBe('TOK-SESS');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {
        nroOrden: 'ORD9',
        token: 'TOK-SESS'
      },
      replaceUrl: true
    });
  });

  it('debe completar token desde isPaymentEngine si objeto no existe', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ isPaymentEngine: 'TOK-ENGINE' })
    );
    routeMock.queryParams = of({ nroOrden: 'ORD10' });

    component.ngOnInit();

    expect(component.token).toBe('TOK-ENGINE');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {
        nroOrden: 'ORD10',
        token: 'TOK-ENGINE'
      },
      replaceUrl: true
    });
  });

  it('debe continuar sin token cuando el request de cierre es invalido', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      '{json-invalido'
    );
    routeMock.queryParams = of({ nroOrden: 'ORD11' });

    component.ngOnInit();

    expect(component.token).toBe('');
    expect(motorPagosMock.callbackPago).not.toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: { nroOrden: 'ORD11' },
      replaceUrl: true
    });
  });

  it('debe guardar el JSON del motor del callback y extraer numeroOperacion', () => {
    routeMock.queryParams = of({
      respuestaMotor: JSON.stringify(respuestaMotorCallback)
    });

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.respuestaMotor.responseAudit.codigoRespuesta).toBe('0');
    expect(stored.nroOrden).toBe('9019570');
    expect(stored.idTransaccion).toBe('5c3d043b-84be-428a-885e-08410d8792c1');
    expect(component.mensaje).toBe('Operacion Exitosa');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {
        nroOrden: '9019570',
        idTransaccion: '5c3d043b-84be-428a-885e-08410d8792c1',
        codigo: '0',
        mensaje: 'Operacion Exitosa'
      },
      replaceUrl: true
    });
  });

  it('debe extraer respuesta del motor desde response', () => {
    const resultado = component.extraerRespuestaMotorPagos({
      response: JSON.stringify(respuestaMotorCallback)
    });

    expect(resultado).toEqual(respuestaMotorCallback);
  });

  it('debe extraer respuesta del motor desde payload', () => {
    const resultado = component.extraerRespuestaMotorPagos({
      payload: JSON.stringify(respuestaMotorCallback)
    });

    expect(resultado).toEqual(respuestaMotorCallback);
  });

  it('debe extraer respuesta del motor desde jsonBody', () => {
    const resultado = component.extraerRespuestaMotorPagos({
      jsonBody: JSON.stringify(respuestaMotorCallback)
    });

    expect(resultado).toEqual(respuestaMotorCallback);
  });

  it('debe extraer responseAudit y responseData separados', () => {
    const audit = {
      idTransaccion: 'TX-SEPARADO',
      codigoRespuesta: '0',
      mensajeRespuesta: 'Operacion Exitosa'
    };
    const data = {
      respuestaPasarela: { code: '000' },
      respuestaNotificacion: JSON.stringify({ numeroOperacion: 'ORD-SEPARADA' })
    };

    const resultado = component.extraerRespuestaMotorPagos({
      responseAudit: JSON.stringify(audit),
      responseData: JSON.stringify(data)
    });

    expect(resultado.responseAudit).toEqual(audit);
    expect(resultado.responseData).toEqual(data);
  });

  it('debe armar respuestaMotor desde campos planos del callback', () => {
    routeMock.queryParams = of({
      numeroOperacion: '9019570',
      importePagado: '10.0',
      horaCompra: '2026-09-21T17:07:16.147-05:00',
      vigenciaProducto: '5',
      codigoRespuesta: '0',
      idTransaccion: '5c3d043b-84be-428a-885e-08410d8792c1'
    });

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.respuestaMotor.responseData.respuestaNotificacion.numeroOperacion).toBe('9019570');
    expect(stored.respuestaMotor.responseData.respuestaNotificacion.importePagado).toBe('10.0');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], jasmine.objectContaining({
      queryParams: jasmine.objectContaining({
        nroOrden: '9019570',
        idTransaccion: '5c3d043b-84be-428a-885e-08410d8792c1'
      })
    }));
  });

  it('debe construir pasarela desde campos planos', () => {
    const resultado = component.extraerRespuestaMotorPagos({
      respuestaNotificacion: JSON.stringify({ numeroOperacion: 'ORD-PLANA' }),
      code: '000',
      codeAuthorization: 'AUTH-1',
      message: 'Aprobado',
      fechaTransaccion: '20261013185804',
      codigoRespuesta: '0'
    });

    expect(resultado.responseData.respuestaPasarela).toEqual({
      code: '000',
      codeAuthorization: 'AUTH-1',
      message: 'Aprobado',
      fechaTransaccion: '20261013185804'
    });
  });

  it('debe devolver respuesta guardada en sessionStorage como ultimo recurso', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      JSON.stringify({ respuestaMotor: respuestaMotorCallback })
    );

    const resultado = component.extraerRespuestaMotorPagos({});

    expect(resultado).toEqual(respuestaMotorCallback);
  });

  it('debe devolver respuesta guardada en localStorage cuando sessionStorage esta vacio', () => {
    localStorage.setItem(
      Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      JSON.stringify({ respuestaMotor: respuestaMotorCallback })
    );

    const resultado = component.extraerRespuestaMotorPagos({});

    expect(resultado).toEqual(respuestaMotorCallback);
  });

  it('debe devolver null cuando no existe respuesta del motor', () => {
    const resultado = component.extraerRespuestaMotorPagos({});

    expect(resultado).toBeNull();
  });

  it('debe consultar callback con el request de cierre y usar su respuesta', () => {
    const requestFin = {
      numeroOrden: '82242535',
      objeto: 'TOKEN_MOTOR',
      idMetodoPago: '3'
    };
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify(requestFin)
    );
    motorPagosMock.callbackPago.and.returnValue(of(respuestaMotorCallback));
    routeMock.queryParams = of({});

    component.ngOnInit();

    expect(motorPagosMock.callbackPago).toHaveBeenCalledWith(requestFin);
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.respuestaMotor.responseAudit.codigoRespuesta).toBe('0');
    expect(stored.codigo).toBe('0');
    expect(stored.nroOrden).toBe('9019570');
  });

  it('debe normalizar respuesta API en formato string', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: 'ORD-STRING' })
    );
    motorPagosMock.callbackPago.and.returnValue(
      of(JSON.stringify(respuestaMotorCallback))
    );

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.codigo).toBe('0');
    expect(stored.nroOrden).toBe('9019570');
  });

  it('debe normalizar respuesta API envuelta en respuestaMotor', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: 'ORD-WRAPPER' })
    );
    motorPagosMock.callbackPago.and.returnValue(
      of({ respuestaMotor: respuestaMotorCallback })
    );

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.codigo).toBe('0');
    expect(stored.respuestaMotor.responseAudit.idTransaccion)
      .toBe('5c3d043b-84be-428a-885e-08410d8792c1');
  });

  it('debe marcar error cuando el callback responde codigo 6 y responseData null', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: '1' })
    );
    motorPagosMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: '59aa5262-d023-4fc3-a5dd-8f2b21d46dbf',
        codigoRespuesta: '6',
        mensajeRespuesta: 'Error en el proceso de pago 10052384 - 6. Anular Pago.'
      },
      responseData: null
    }));

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.codigo).toBe('6');
    expect(stored.respuestaMotor.responseData).toBeNull();
  });

  it('codigo 0 con mensaje de anulacion y sin datos vuelve a confirmar compra', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: '1' })
    );
    motorPagosMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: '9da7dd31-df9d-45f7-b666-469f2213dc69',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Error en el proceso de pago 100526936 - Anular Pago.'
      },
      responseData: {
        respuestaPasarela: null,
        respuestaNotificacion: null
      }
    }));

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.mensaje).toContain('Anular Pago');
  });

  it('codigo 0 con mensaje de rechazo debe marcar error', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: '1' })
    );
    motorPagosMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: 'TX-RECHAZADO',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Pago rechazado por la pasarela'
      },
      responseData: {
        respuestaPasarela: { code: '05' },
        respuestaNotificacion: null
      }
    }));

    component.ngOnInit();

    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
  });

  it('debe usar defaultServiceResponse cuando audit no contiene codigo ni mensaje', () => {
    routeMock.queryParams = of({
      respuestaMotor: JSON.stringify({
        responseAudit: {},
        responseData: {
          respuestaPasarela: { code: '000' },
          respuestaNotificacion: JSON.stringify({
            numeroOperacion: 'ORD-DEFAULT',
            defaultServiceResponse: {
              idRespuesta: '0',
              mensaje: 'Proceso Exitoso.'
            }
          })
        }
      })
    });

    component.ngOnInit();

    expect(component.codigo).toBe('0');
    expect(component.mensaje).toBe('Proceso Exitoso.');
    expect(component.nroOrden).toBe('ORD-DEFAULT');
  });

  it('debe conservar los parametros query por encima de los datos del motor', () => {
    routeMock.queryParams = of({
      nroOrden: 'ORD-QUERY',
      idTransaccion: 'TX-QUERY',
      codigo: '0',
      mensaje: 'Mensaje query',
      respuestaMotor: JSON.stringify(respuestaMotorCallback)
    });

    component.ngOnInit();

    expect(component.nroOrden).toBe('ORD-QUERY');
    expect(component.idTransaccion).toBe('TX-QUERY');
    expect(component.codigo).toBe('0');
    expect(component.mensaje).toBe('Mensaje query');
  });

  it('debe seguir con el query si el callback del motor falla', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({ numeroOrden: '1' })
    );
    motorPagosMock.callbackPago.and.returnValue(throwError('down'));
    routeMock.queryParams = of({
      nroOrden: 'ORD9',
      codigo: '0'
    });

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {
        nroOrden: 'ORD9',
        codigo: '0'
      },
      replaceUrl: true
    });
  });

  it('debe guardar resultado en sessionStorage y localStorage', () => {
    routeMock.queryParams = of({
      nroOrden: 'ORD-STORAGE',
      codigo: '0'
    });

    component.ngOnInit();

    const sessionResult = JSON.parse(
      sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT)
    );
    const localResult = JSON.parse(
      localStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT)
    );
    expect(sessionResult.nroOrden).toBe('ORD-STORAGE');
    expect(localResult.nroOrden).toBe('ORD-STORAGE');
    expect(sessionResult.status).toBe('ok');
  });

  it('debe notificar el cierre del modal a la ventana actual usando su origen', () => {
    routeMock.queryParams = of({nroOrden: 'ORD-CLOSE'});

    component.ngOnInit();

    expect(window.postMessage).toHaveBeenCalledWith(
      {
        type: 'MOTOR_PAGOS_CLOSE_MODAL'
      },
      window.location.origin
    );
  });

  it('debe navegar a confirma sin parametros vacios', () => {
    routeMock.queryParams = of({});

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], {
      queryParams: {},
      replaceUrl: true
    });
  });

  it('parseJsonSeguro debe procesar objetos, JSON valido y valores invalidos', () => {
    const parseJsonSeguro = (component as any).parseJsonSeguro.bind(component);
    const objeto = { valor: 'test' };

    expect(parseJsonSeguro(objeto)).toBe(objeto);
    expect(parseJsonSeguro('{"valor":"json"}')).toEqual({ valor: 'json' });
    expect(parseJsonSeguro(null)).toBeNull();
    expect(parseJsonSeguro('')).toBeNull();
    expect(parseJsonSeguro('{invalido')).toBeNull();
  });

  it('debe construir pasarela vacia cuando no existen campos', () => {
    expect(
      (component as any).construirPasarelaDesdeParams({})
    ).toEqual({});
  });

  it('debe construir notificacion null cuando no existen campos principales', () => {
    expect(
      (component as any).construirNotificacionDesdeParams({})
    ).toBeNull();
  });

  it('esCodigoError debe identificar valores exitosos y fallidos', () => {
    const esCodigoError = (component as any).esCodigoError.bind(component);

    expect(esCodigoError(null)).toBeTrue();
    expect(esCodigoError('')).toBeTrue();
    expect(esCodigoError('ERROR')).toBeTrue();
    expect(esCodigoError('1')).toBeTrue();
    expect(esCodigoError('0')).toBeFalse();
  });

  it('buildQueryString debe devolver vacio sin parametros', () => {
    expect((component as any).buildQueryString()).toBe('');
  });

  it('buildQueryString debe codificar los parametros disponibles', () => {
    component.nroOrden = 'ORD 1';
    component.idTransaccion = 'TX/1';
    component.codigo = '0';
    component.mensaje = 'Operacion exitosa';
    component.token = 'TOKEN+1';

    const query = (component as any).buildQueryString();

    expect(query).toContain('nroOrden=ORD%201');
    expect(query).toContain('idTransaccion=TX%2F1');
    expect(query).toContain('codigo=0');
    expect(query).toContain('mensaje=Operacion%20exitosa');
    expect(query).toContain('token=TOKEN%2B1');
  });

  it('volverInicio debe navegar a home cuando no existe bridge nativo', () => {
    component.volverInicio();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('completarDatosDesdeRespuestaMotor no debe modificar datos cuando no existe respuesta', () => {
    component.nroOrden = 'ORD-QUERY';
    component.idTransaccion = 'TX-QUERY';
    component.codigo = '0';
    component.mensaje = 'Mensaje query';

    (component as any).completarDatosDesdeRespuestaMotor(null);

    expect(component.nroOrden).toBe('ORD-QUERY');
    expect(component.idTransaccion).toBe('TX-QUERY');
    expect(component.codigo).toBe('0');
    expect(component.mensaje).toBe('Mensaje query');
  });

  it('completarDatosDesdeRespuestaMotor debe completar datos desde audit y notificacion', () => {
    (component as any).completarDatosDesdeRespuestaMotor(
      respuestaMotorCallback
    );

    expect(component.idTransaccion).toBe(
      '5c3d043b-84be-428a-885e-08410d8792c1'
    );
    expect(component.codigo).toBe('0');
    expect(component.mensaje).toBe('Operacion Exitosa');
    expect(component.nroOrden).toBe('9019570');
  });

  it('completarDatosDesdeRespuestaMotor debe conservar codigo vacio si audit y default no lo informan', () => {
    (component as any).completarDatosDesdeRespuestaMotor({
      responseAudit: {},
      responseData: {
        respuestaNotificacion: JSON.stringify({
          numeroOperacion: 'ORD-SIN-CODIGO'
        })
      }
    });

    expect(component.codigo).toBe('');
    expect(component.nroOrden).toBe('ORD-SIN-CODIGO');
  });

  it('obtenerRespuestaMotorDirecta debe devolver null cuando no hay respuesta directa', () => {
    expect(
      (component as any).obtenerRespuestaMotorDirecta(null)
    ).toBeNull();
  });

  it('esRespuestaMotorValida debe reconocer audit o data y rechazar valores vacios', () => {
    const validar =
      (component as any).esRespuestaMotorValida.bind(component);

    expect(validar(null)).toBeFalse();
    expect(validar({})).toBeFalse();
    expect(validar({ responseAudit: {} })).toBeTrue();
    expect(validar({ responseData: {} })).toBeTrue();
  });

  it('obtenerRespuestaMotorSeparada debe devolver null sin parametros de respuesta', () => {
    expect(
      (component as any).obtenerRespuestaMotorSeparada(null)
    ).toBeNull();

    expect(
      (component as any).obtenerRespuestaMotorSeparada({})
    ).toBeNull();
  });

  it('obtenerRespuestaMotorSeparada debe conservar objetos ya parseados', () => {
    const audit = {
      codigoRespuesta: '0'
    };
    const data = {
      respuestaPasarela: {
        code: '000'
      }
    };

    const resultado =
      (component as any).obtenerRespuestaMotorSeparada({
        responseAudit: audit,
        responseData: data
      });

    expect(resultado.responseAudit).toBe(audit);
    expect(resultado.responseData).toBe(data);
  });

  it('obtenerRespuestaMotorEstructurada debe devolver null sin datos estructurados', () => {
    expect(
      (component as any).obtenerRespuestaMotorEstructurada({})
    ).toBeNull();
  });

  it('construirAuditDesdeParams debe usar codigo y mensaje como fallback', () => {
    const audit =
      (component as any).construirAuditDesdeParams({
        idTransaccion: 'TX-FALLBACK',
        codigo: '7',
        mensaje: 'Mensaje fallback'
      });

    expect(audit).toEqual({
      idTransaccion: 'TX-FALLBACK',
      codigoRespuesta: '7',
      mensajeRespuesta: 'Mensaje fallback'
    });
  });

  it('redirigirCallbackEnIframe debe devolver false cuando se ejecuta en top-level', () => {
    expect(
      (component as any).redirigirCallbackEnIframe()
    ).toBeFalse();
  });

  it('obtenerOrigenDestinoMensaje debe usar el origen actual sin URL de portal', () => {
    sessionStorage.removeItem(
      Constantes.MOTOR_PAGOS_PORTAL_URL
    );

    expect(
      (component as any).obtenerOrigenDestinoMensaje()
    ).toBe(window.location.origin);
  });

  it('obtenerOrigenDestinoMensaje debe extraer el origen de la URL del portal', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_PORTAL_URL,
      'https://portal.ejemplo.pe/comprasclaro/#/inicio'
    );

    expect(
      (component as any).obtenerOrigenDestinoMensaje()
    ).toBe('https://portal.ejemplo.pe');
  });

  it('obtenerOrigenDestinoMensaje debe usar el origen actual para una URL invalida', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_PORTAL_URL,
      '://url-invalida'
    );

    expect(
      (component as any).obtenerOrigenDestinoMensaje()
    ).toBe(window.location.origin);
  });

  it('obtenerBridgeIos debe devolver listener cuando existe el bridge iOS', () => {
    const listener = {
      postMessage: jasmine.createSpy('postMessage')
    };

    expect(
      (component as any).obtenerBridgeIos({
        webkit: {
          messageHandlers: {
            miclaroiOSListener: listener
          }
        }
      })
    ).toBe(listener);
  });

  it('obtenerBridgeIos debe devolver null cuando el bridge iOS esta incompleto', () => {
    expect(
      (component as any).obtenerBridgeIos({})
    ).toBeNull();

    expect(
      (component as any).obtenerBridgeIos({
        webkit: {}
      })
    ).toBeNull();

    expect(
      (component as any).obtenerBridgeIos({
        webkit: {
          messageHandlers: {}
        }
      })
    ).toBeNull();
  });
});
