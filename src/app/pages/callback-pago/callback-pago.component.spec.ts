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
    try { localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT); } catch (e) { }
    routerMock = jasmine.createSpyObj('Router', ['navigate']);
    routeMock = {
      queryParams: of({})
    };
    spyOnProperty(window, 'parent', 'get').and.returnValue(window);
    spyOn(window, 'postMessage');
    motorPagosMock = jasmine.createSpyObj('MotorPagosGatewayService', ['callbackPago']);
    motorPagosMock.callbackPago.and.returnValue(of(null));
    component = new CallbackPagoComponent(
      routeMock as ActivatedRoute,
      routerMock,
      motorPagosMock
    );
  });

  it('en top-level debe ir a confirma sin llamar pagarDocumento', () => {
    routeMock.queryParams = of({
      token: 'TOK-OK',
      nroOrden: 'ORD9',
      idTransaccion: 'TX-1'
    });

    component.ngOnInit();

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

  it('debe completar token desde sessionStorage si no viene en query', () => {
    sessionStorage.setItem('registrarFinTXMotorPagos', JSON.stringify({ objeto: 'TOK-SESS' }));
    routeMock.queryParams = of({
      nroOrden: 'ORD9'
    });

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

  it('debe consultar /api/motorpagos/callback/pago con el request de cierre y usar su respuesta', () => {
    const requestFin = { numeroOrden: '82242535', objeto: 'TOKEN_MOTOR', idMetodoPago: '3' };
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify(requestFin));
    motorPagosMock.callbackPago.and.returnValue(of(respuestaMotorCallback));
    routeMock.queryParams = of({});

    component.ngOnInit();

    expect(motorPagosMock.callbackPago).toHaveBeenCalledWith(requestFin);
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.respuestaMotor.responseAudit.codigoRespuesta).toBe('0');
    expect(stored.codigo).toBe('0');
    expect(stored.nroOrden).toBe('9019570');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], jasmine.objectContaining({
      queryParams: jasmine.objectContaining({
        nroOrden: '9019570',
        codigo: '0',
        mensaje: 'Operacion Exitosa'
      })
    }));
  });

  it('debe marcar error cuando el callback responde codigo 6 y responseData null', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify({ numeroOrden: '1' }));
    motorPagosMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: '59aa5262-d023-4fc3-a5dd-8f2b21d46dbf',
        codigoRespuesta: '6',
        mensajeRespuesta: 'Error en el proceso de pago 10052384 - 6. Anular Pago.'
      },
      responseData: null
    }));
    routeMock.queryParams = of({});

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.codigo).toBe('6');
    expect(stored.respuestaMotor.responseData).toBeNull();
  });

  it('codigo 0 con mensaje de anulación y sin datos vuelve a confirmar compra', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify({ numeroOrden: '1' }));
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
    routeMock.queryParams = of({});

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/inicio'], { replaceUrl: true });
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.status).toBe('error');
    expect(stored.mensaje).toContain('Anular Pago');
  });

  it('debe seguir con el query si el callback del motor falla', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify({ numeroOrden: '1' }));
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
});
