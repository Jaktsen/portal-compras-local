import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, Pipe, PipeTransform } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material';

import { CompraConfirmaComponent } from './compra-confirma.component';
import { RegistrarLogService } from './../../services/registrar-log.service';
import { MethodsService } from 'src/app/services/methods.service';
import { ProductosFavoritosService } from 'src/app/services/productos-favoritos.service';
import { CorreoEnviarService } from 'src/app/services/correo-enviar.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { ServicioCompartidoExitoService } from 'src/app/core/services/servicio-compartido-exito.service';
import { ServiciosPagosService } from 'src/app/services/servicios-pagos.service';
import { UiServiceService } from './../../services/ui-service.service';
import { DataLayerService } from '../../services/data-layer.service';
import { QueryStringService } from 'src/app/services/query-string.service';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { SessionService } from 'src/app/services/session';
import { Constantes } from 'src/app/services/constants';

@Pipe({ name: 'safeHTML' })
class SafeHtmlPipeStub implements PipeTransform {
  transform(value: any): any {
    return value;
  }
}

describe('CompraConfirmaComponent', () => {
  let component: CompraConfirmaComponent;
  let fixture: ComponentFixture<CompraConfirmaComponent>;

  let servicioCompartidoMock: any;
  let servicioCompartidoExitoMock: any;
  let correoEnviarMock: any;
  let methodsServiceMock: any;
  let serviciosPagosMock: any;
  let productosFavoritosMock: any;
  let snackBarMock: any;
  let uiServiceMock: any;
  let dataLayerMock: any;
  let goMock: any;
  let sessionServiceMock: any;
  let routerMock: any;
  let queryStringMock: any;

  beforeEach(async () => {
    servicioCompartidoMock = {
      msisdn: '',
      idSesion: 'SESSION_TEST',
      idProductoServicio: '51999999999',
      autenticado: '',
      isIFILTE: false,
      isRecargas: jasmine.createSpy('isRecargas').and.returnValue(false)
    };

    servicioCompartidoExitoMock = {
      idCategoria: '1',
      esCompraMP: false,
      esExitoMP: true,
      idRespuesta: '0',
      nombreProd: 'Paquete Test',
      codigo: '1',
      nombreCat: 'Categoria Test',
      metodoPago: 'Saldo',
      emailNotificacion: 'actual@correo.com',
      tiempoActualizacion: 'Inmediato',
      numeroOperacion: 'OP123',
      razonSocial: 'Razón &amp;amp;amp;ntilde;',
      fecVigProd: '2099-12-31 00:00:00.0',
      fechaCompra: '2099-12-01 00:00:00.0',
      descripcion: 'Compra OK',
      idTransaccionCompra: 'TRX123',
      pdfBite: '',
      numeroCompra: '999999999',
      simboloMoneda: 'S/',
      tipoMetodoPago: '4',
      idProducto: '1001',
      vigencia: '7 días',
      mensajeBackend: 'OK',
      flagPontis: '0',
      nombreMetodoPago: 'Saldo',
      idTransaccion: 'ITX1',
      canjeEventosNotificacionUrl: '',
      canjeFechaSorteo: '2099-12-05 00:00:00.0',
      canjeAsuntoCorreo: 'Asunto',
      canjeTextoNotificacionCorreo: 'Texto',
      linkCondicionesCanje: 'https://example.com/condiciones',
      constanciaPrestamoSubTitle: 'Prestamo subtitle',
      fechaVigencia: '2099-12-31 00:00:00.0',
      numeroLinea: '999999999'
    };

    correoEnviarMock = {
      enviarNotificacion: jasmine.createSpy('enviarNotificacion').and.returnValue(
        of({
          defaultServiceResponse: { idRespuesta: '0' },
          email: 'nuevo@correo.com'
        })
      )
    };

    methodsServiceMock = {
      isValueContainedInArray: jasmine.createSpy('isValueContainedInArray')
        .and.callFake((value, array) => Array.isArray(array) && array.indexOf(value) > -1),
      isFlowPortalRecargas: jasmine.createSpy('isFlowPortalRecargas').and.returnValue(false)
    };

    serviciosPagosMock = {
      regFinTransaccionPagoTC: jasmine.createSpy('regFinTransaccionPagoTC').and.returnValue(
        of({
          defaultServiceResponse: { idRespuesta: '0', mensaje: 'OK' },
          fechaCompra: '2099-12-01 00:00:00.0',
          descripcionResultadoOperacion: 'Compra exitosa',
          tiempoActualizacion: 'Inmediato',
          emailNotificacion: 'actual@correo.com',
          idTransaccionCompra: 'TRX999',
          numeroOperacion: 'NOP1',
          pincodeEncriptado: 'PIN',
          archivoPdfClaro: 'PDF64',
          flagCopiaComprador: '1',
          nroDocumentoAutorizado: 'DOC1',
          ruc: 'RUC1',
          valorVenta: '10.00',
          igv: '1.80',
          razonSocial: 'RAZON',
          horaCompra: '2099-12-01 10:00:00.0'
        })
      )
    };

    productosFavoritosMock = {
      mantenimientoFavorito: jasmine.createSpy('mantenimientoFavorito').and.returnValue(
        of({ defaultServiceResponse: { idRespuesta: '0' } })
      )
    };

    snackBarMock = { openFromComponent: jasmine.createSpy('openFromComponent') };
    uiServiceMock = { openPopup: jasmine.createSpy('openPopup') };
    dataLayerMock = {
      gtm_purchase_recarga: jasmine.createSpy('gtm_purchase_recarga'),
      gtm_purchase: jasmine.createSpy('gtm_purchase'),
      gtm_Event_recargaEtiosa: jasmine.createSpy('gtm_Event_recargaEtiosa'),
      gtm_Event_compra_exitosa_cambiar_volver: jasmine.createSpy('gtm_Event_compra_exitosa_cambiar_volver'),
      gtm_Event_compra_exitosa: jasmine.createSpy('gtm_Event_compra_exitosa')
    };
    goMock = { reloadUrl: jasmine.createSpy('reloadUrl') };
    sessionServiceMock = { getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST') };
    routerMock = {};
    queryStringMock = {};

    await TestBed.configureTestingModule({
      declarations: [CompraConfirmaComponent, SafeHtmlPipeStub],
      imports: [ReactiveFormsModule],
      providers: [
        DecimalPipe,
        DatePipe,
        { provide: Router, useValue: routerMock },
        { provide: RegistrarLogService, useValue: {} },
        { provide: MethodsService, useValue: methodsServiceMock },
        { provide: ProductosFavoritosService, useValue: productosFavoritosMock },
        { provide: CorreoEnviarService, useValue: correoEnviarMock },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock },
        { provide: ServicioCompartidoExitoService, useValue: servicioCompartidoExitoMock },
        { provide: ServiciosPagosService, useValue: serviciosPagosMock },
        { provide: MatSnackBar, useValue: snackBarMock },
        { provide: UiServiceService, useValue: uiServiceMock },
        { provide: DataLayerService, useValue: dataLayerMock },
        { provide: QueryStringService, useValue: queryStringMock },
        { provide: GlobalObjectService, useValue: goMock },
        { provide: SessionService, useValue: sessionServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    sessionStorage.clear();
    try { localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT); } catch (e) { }
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(CompraConfirmaComponent);
    component = fixture.componentInstance;
  }

  it('debe rehidratar SERVICIO_COMPARTIDO_DATA en el constructor', () => {
    sessionStorage.setItem('SERVICIO_COMPARTIDO_DATA', JSON.stringify({
      msisdn: '987654321', idSesion: 'SESSION_REHYDRATED', idProductoServicio: '51987654321'
    }));

    createComponent();

    expect(component).toBeTruthy();
    expect(component.servicioCompartido.msisdn).toEqual('987654321');
    expect(component.servicioCompartido.idSesion).toEqual('SESSION_REHYDRATED');
    expect(component.emailForm).toBeTruthy();
  });

  it('debe construir buildPortalReloadUrl con num cuando isEmbeddedChannel es 1', () => {
    createComponent();
    (component as any).servCompartido.msisdn = '999999999';
    sessionStorage.setItem('isEmbeddedChannel', '1');
    sessionStorage.setItem('canal', '3');

    const url = (component as any).buildPortalReloadUrl(true);

    expect(url).toContain('root=1');
    expect(url).toContain('num=999999999');
    expect(url).toContain('canal=3');
    expect(url).toContain('rec=1');
  });

  it('debe construir buildPortalReloadUrl con num cuando isEmbeddedChannel es 0 y flagNum es 1', () => {
    createComponent();
    (component as any).servCompartido.msisdn = '111222333';
    sessionStorage.setItem('isEmbeddedChannel', '0');
    sessionStorage.setItem('flagNum', '1');
    sessionStorage.setItem('canal', '5');

    const url = (component as any).buildPortalReloadUrl(false);

    expect(url).toContain('num=111222333');
    expect(url).toContain('canal=5');
    expect(url).toContain('rec=0');
  });

  it('debe decodificar htmlEntities cuando recibe entidades soportadas por el método', () => {
    createComponent();
    expect(component.htmlEntities('&amp;aacute;')).toEqual('á');
    expect(component.htmlEntities('&amp;Aacute;')).toEqual('Á');
    expect(component.htmlEntities('&amp;ntilde;')).toEqual('ñ');
  });

  it('debe sumar correctamente con fnSumarTotal', () => {
    createComponent();
    expect(component.fnSumarTotal('10.5', '2.3')).toEqual(12.8);
  });

  it('debe actualizar correo correctamente cuando el servicio responde idRespuesta 0', async () => {
    createComponent();
    component.emailForm.controls.mail.setValue('nuevo@correo.com');
    servicioCompartidoExitoMock.idTransaccionCompra = 'TRX999';
    servicioCompartidoExitoMock.emailNotificacion = 'anterior@correo.com';

    component.actualizarCorreo();
    await fixture.whenStable();

    expect(correoEnviarMock.enviarNotificacion).toHaveBeenCalled();
    expect(component.correroUsuario).toEqual('nuevo@correo.com');
    expect(component.correoNoConfirmado).toBe(false);
    expect(component.servicioCorreoActualizado).toBe(true);
  });

  it('codigo distinto de 0 no muestra la compra exitosa', () => {
    createComponent();
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA, JSON.stringify({
      idCategoria: '4',
      nombreProd: 'Recarga de S/3',
      metodoPago: 'Tarjeta de Crédito/Débito o Yape',
      numeroCompra: '953162411'
    }));
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'nroOrden') {
        return '10051737';
      }
      if (name === 'idTransaccion') {
        return 'cb63a948-23fd-46bd-8a29-8ea69f3998d1';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(serviciosPagosMock.regFinTransaccionPagoTC).not.toHaveBeenCalled();
    expect(component.servicioCompartidoExito.esCompraMP).toBe(true);
    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.nombreProd).toBe('Recarga de S/3');
    expect(component.servicioCompartidoExito.numeroOperacion).toBe('10051737');
    expect(component.servicioCompartidoExito.ruc).toBe('20467534026');
    expect(component.servicioCompartidoExito.razonSocial).toBe('América Móvil Perú S.A.C');
    expect(component.inicioConfirma).toHaveBeenCalled();
  });

  it('debe mostrar fallo Motor Pagos cuando codigo no es de exito', () => {
    createComponent();
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'nroOrden') {
        return '10051737';
      }
      if (name === 'codigo') {
        return '11';
      }
      if (name === 'mensaje') {
        return 'Fondos insuficientes';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(serviciosPagosMock.regFinTransaccionPagoTC).not.toHaveBeenCalled();
    expect(component.servicioCompartidoExito.esCompraMP).toBe(true);
    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.mensajeBackend).toBe('Fondos insuficientes');
    expect(component.inicioConfirma).toHaveBeenCalled();
  });

  it('no debe tratar un callback vacio como exito si codigo es error', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      status: 'ok',
      nroOrden: '10051737'
    }));
    createComponent();
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'nroOrden') {
        return '10051737';
      }
      if (name === 'codigo') {
        return '11';
      }
      if (name === 'mensaje') {
        return 'Fondos insuficientes';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.mensajeBackend).toBe('Fondos insuficientes');
  });

  it('debe abrir el popup de error cuando el callback trae codigo -3 y datos nulos', () => {
    createComponent();
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      status: 'error',
      codigo: '-3',
      mensaje: 'Error inesperado: null',
      idTransaccion: '58ff8c29-1fd1-4153-a9a4-b6ebf080b079',
      respuestaMotor: {
        responseAudit: {
          idTransaccion: '58ff8c29-1fd1-4153-a9a4-b6ebf080b079',
          codigoRespuesta: '-3',
          mensajeRespuesta: 'Error inesperado: null'
        },
        responseData: {
          respuestaPasarela: null,
          respuestaNotificacion: null
        }
      }
    }));
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'codigo') {
        return '-3';
      }
      if (name === 'mensaje') {
        return 'Error inesperado: null';
      }
      if (name === 'idTransaccion') {
        return '58ff8c29-1fd1-4153-a9a4-b6ebf080b079';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(component.servicioCompartidoExito.esExito).toBe(false);
    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.idRespuesta).toBe('-3');
    component.inicioExito();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
  });

  it('debe extraer respuestaNotificacion del callback y mostrarla en confirma', () => {
    const callbackResponse = {
      respuestaMotor: {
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
      }
    };
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify(callbackResponse));
    createComponent();
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'nroOrden') {
        return '10052245';
      }
      if (name === 'idTransaccion') {
        return '5c3d043b-84be-428a-885e-08410d8792c1';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(serviciosPagosMock.regFinTransaccionPagoTC).not.toHaveBeenCalled();
    expect(component.servicioCompartidoExito.esExitoMP).toBe(true);
    expect(component.servicioCompartidoExito.numeroOperacion).toBe('9019570');
    expect(component.servicioCompartidoExito.idTransaccionCompra).toBe('5c3d043b-84be-428a-885e-08410d8792c1');
    expect(component.servicioCompartidoExito.fechaCompra).toBe('2026-09-21 17:07:16.0');
    expect(component.servicioCompartidoExito.simboloMoneda).toBe('S/');
    expect(component.servicioCompartidoExito.precioMoneda).toBe('10.00');
    expect(component.servicioCompartidoExito.valorVenta).toBe('8.47');
    expect(component.servicioCompartidoExito.igv).toBe('1.53');
    expect(component.servicioCompartidoExito.vigencia).toBe('5 días');
    expect(component.servicioCompartidoExito.fecVigProd).toBe('2026-09-26 00:00:00.0');
    expect(component.servicioCompartidoExito.descripcion).toBe('Aprobado y completado con exito');
    expect(component.servicioCompartidoExito.ruc).toBe('20467534026');
    expect(component.servicioCompartidoExito.razonSocial).toBe('América Móvil Perú S.A.C');
    expect(component.inicioConfirma).toHaveBeenCalled();
  });

  it('debe usar igv, valor de venta e id de compra del callback nuevo', () => {
    const notificacion = {
      numeroOperacion: '9019449',
      importePagado: 118.0,
      simboloMoneda: 'S/',
      horaCompra: '2026-08-31T15:57:30.556+0000',
      emailNotificacion: 'csar@example.com',
      idTransaccionCompra: 'MjAyMQ==',
      razonSocial: 'Am&eacute;rica M&oacute;vil Per&uacute; S.A.C',
      ruc: '20467534026',
      igv: 0.76,
      valorVenta: 4.24,
      vigenciaProducto: '365',
      defaultServiceResponse: { idRespuesta: '0', mensaje: 'ProcesoExitoso.' }
    };
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      respuestaMotor: {
        responseAudit: {
          idTransaccion: '503028321940',
          codigoRespuesta: '0',
          mensajeRespuesta: 'OperacionExitosa'
        },
        responseData: {
          respuestaPasarela: {
            code: '000',
            codeAuthorization: '142237',
            message: 'Aprobadoycompletadoconexito',
            fechaTransaccion: '260831105726'
          },
          respuestaNotificacion: JSON.stringify(notificacion)
        }
      }
    }));
    createComponent();
    spyOn(component, 'extraerQueryString').and.returnValue(null);
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(component.servicioCompartidoExito.esExitoMP).toBe(true);
    expect(component.servicioCompartidoExito.numeroOperacion).toBe('9019449');
    expect(component.servicioCompartidoExito.idTransaccionCompra).toBe('MjAyMQ==');
    expect(component.servicioCompartidoExito.emailNotificacion).toBe('csar@example.com');
    expect(component.servicioCompartidoExito.precioMoneda).toBe('118.00');
    expect(component.servicioCompartidoExito.valorVenta).toBe('4.24');
    expect(component.servicioCompartidoExito.igv).toBe('0.76');
    expect(component.servicioCompartidoExito.ruc).toBe('20467534026');
    expect(component.servicioCompartidoExito.razonSocial).toBe('América Móvil Perú S.A.C');
    expect(component.servicioCompartidoExito.vigencia).toBe('365 días');
    expect(component.servicioCompartidoExito.fechaCompra).toBe('2026-08-31 15:57:30.0');
  });

  it('debe armar la constancia de recarga como el recibo de tarjeta', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      respuestaMotor: {
        responseAudit: {
          idTransaccion: '503028321940',
          codigoRespuesta: '0',
          mensajeRespuesta: 'OperacionExitosa'
        },
        responseData: {
          respuestaPasarela: { code: '000', message: 'Aprobado y completado con exito' },
          respuestaNotificacion: JSON.stringify({
            numeroOperacion: '72376799',
            importePagado: 3.0,
            simboloMoneda: 'S/',
            horaCompra: '2026-03-27T15:57:30.556-05:00',
            emailNotificacion: 'esg@gmail.com',
            nroDocumentoAutorizado: '8052494945',
            razonSocial: 'Am&eacute;rica M&oacute;vil Per&uacute; S.A.C',
            ruc: '20467534026',
            igv: 0.46,
            valorVenta: 2.54,
            vigenciaProducto: '30',
            defaultServiceResponse: { idRespuesta: '0', mensaje: 'Proceso Exitoso.' }
          })
        }
      }
    }));
    createComponent();
    component.servicioCompartidoExito.idCategoria = '4';
    component.servicioCompartidoExito.nombreProd = 'Recarga de S/3';
    component.servicioCompartidoExito.metodoPago = 'Tarjeta de Crédito/Débito o Yape';
    component.servicioCompartidoExito.numeroCompra = '953162411';
    component.servicioCompartidoExito.tipoMetodoPago = '23';

    component.ngOnInit();

    expect(component.esConstanciaTarjeta()).toBeTrue();
    expect(component.numeroOperacion).toBe('72376799');
    expect(component.numeroLinea).toBe('953162411');
    expect(component.productoSeleccionado).toBe('Recarga de S/3');
    expect(component.paqueteMetodo).toBe('Tarjeta de Crédito/Débito o Yape');
    expect(component.correroUsuario).toBe('esg@gmail.com');
    expect(component.servicioCompartidoExito.nroDocumentoAutorizado).toBe('8052494945');
    expect(component.servicioCompartidoExito.valorVenta).toBe('2.54');
    expect(component.servicioCompartidoExito.igv).toBe('0.46');
    expect(component.servicioCompartidoExito.ruc).toBe('20467534026');
    expect(component.razonSocial).toBe('América Móvil Perú S.A.C');
    const segundo = component.infoBoxPairs.map((item) => item.label + ':' + item.value);
    expect(segundo).toContain('Código de usuario:953162411');
    expect(segundo).toContain('RUC:20467534026');
    expect(segundo).toContain('Nro documento autorizado:8052494945');
    expect(segundo).toContain('Valor venta:S/ 2.54');
    expect(segundo).toContain('Descuento:S/ 0.00');
    expect(segundo).toContain('I.G.V.:S/ 0.46');
    expect(segundo).toContain('Total:S/ 3.00');
  });

  it('debe tratar codigo 0 con anulación y datos nulos como pago fallido', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      respuestaMotor: {
        responseAudit: {
          idTransaccion: '9da7dd31-df9d-45f7-b666-469f2213dc69',
          codigoRespuesta: '0',
          mensajeRespuesta: 'Error en el proceso de pago 100526936 - Anular Pago.'
        },
        responseData: {
          respuestaPasarela: null,
          respuestaNotificacion: null
        }
      }
    }));
    createComponent();
    spyOn(component, 'extraerQueryString').and.callFake((name: string) => {
      if (name === 'codigo') {
        return '0';
      }
      return null;
    });
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(component.servicioCompartidoExito.esExito).toBe(false);
    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.mensajeBackend).toBe('Error en el proceso de pago 100526936 - Anular Pago.');
  });

  it('debe tratar responseData null y codigo 6 como pago fallido', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({
      respuestaMotor: {
        responseAudit: {
          idTransaccion: '59aa5262-d023-4fc3-a5dd-8f2b21d46dbf',
          codigoRespuesta: '6',
          mensajeRespuesta: 'Error en el proceso de pago 10052384 - 6. Anular Pago.'
        },
        responseData: null
      }
    }));
    createComponent();
    spyOn(component, 'extraerQueryString').and.returnValue(null);
    spyOn(component, 'inicioConfirma');

    component.ngOnInit();

    expect(component.servicioCompartidoExito.esExito).toBe(false);
    expect(component.servicioCompartidoExito.esExitoMP).toBe(false);
    expect(component.servicioCompartidoExito.idRespuesta).toBe('6');
    expect(component.servicioCompartidoExito.mensajeBackend).toBe('Error en el proceso de pago 10052384 - 6. Anular Pago.');
    expect(component.inicioConfirma).toHaveBeenCalled();
  });

  it('inicioConfirma debe disparar dataLayer de compra normal y poblar datos base', () => {
    createComponent();
    spyOn(component, 'tipoFechaFunc');
    spyOn(component, 'infoCompra');
    spyOn(component, 'inicioExito');
    component.esEventos = false;
    component.esGiftCard = false;
    component.esPrestamo = false;

    component.inicioConfirma();

    expect(dataLayerMock.gtm_purchase).toHaveBeenCalled();
    expect(component.productoSeleccionado).toBe('Paquete Test');
    expect(component.tipoProducto).toBe('Producto');
    expect(component.paqueteSeleccionado).toBe('Categoria Test');
    expect(component.paqueteMetodo).toBe('Saldo');
    expect(component.correroUsuario).toBe('actual@correo.com');
    expect(component.tipoFechaFunc).toHaveBeenCalled();
    expect(component.infoCompra).toHaveBeenCalled();
    expect(component.inicioExito).toHaveBeenCalled();
  });

  it('abrirPopupConstancia y cerrarPopUp deben actualizar estado del popup', () => {
    createComponent();
    component.esEventos = true;

    component.abrirPopupConstancia();

    expect(component.popConstancia).toBeTrue();
    expect(component.nombrePopUp).toBe('Constancia');
    expect(component.infoPopUp).toBeTruthy();

    component.cerrarPopUp({ state: false, email: 'nuevo@correo.com' });
    expect(component.correroUsuario).toBe('nuevo@correo.com');
    expect(component.correoActualizado).toBeFalse();
    expect(component.popConstancia).toBeFalse();
  });

  it('consultarFavorito debe consultar mantenimiento y actualizar flags cuando readyFavorites es 4', fakeAsync(() => {
    productosFavoritosMock.mantenimientoFavorito.and.returnValue(of({ defaultServiceResponse: { idRespuesta: '4' } }));
    createComponent();
    spyOn(component, 'esFavorito').and.returnValue(true);
    servicioCompartidoMock.idProductoServicio = '51999999999';

    component.consultarFavorito();
    tick();

    expect(productosFavoritosMock.mantenimientoFavorito).toHaveBeenCalled();
    expect(component.esFav).toBeTrue();
    expect(component.puedeFavorito).toBeTrue();
    expect(component.mostrarLoading).toBeFalse();
  }));

  it('estadoFav y estadoFavAct deben invocar mantenimientoFavorito y mostrar snackbar', fakeAsync(() => {
    createComponent();
    servicioCompartidoMock.idProductoServicio = '51999999999';
    servicioCompartidoMock.idSesion = 'SESSION_TEST';
    servicioCompartidoExitoMock.idProducto = '1001';
    servicioCompartidoExitoMock.tipoMetodoPago = '4';
    component.productoSeleccionado = 'Paquete Test';
    component.esFav = false;

    component.estadoFav();
    tick();
    expect(productosFavoritosMock.mantenimientoFavorito).toHaveBeenCalledWith(jasmine.objectContaining({ accion: 'A', idMetodoPago: '4' }));
    expect(component.esFav).toBeTrue();
    expect(snackBarMock.openFromComponent).toHaveBeenCalled();

    component.esFavAct = false;
    component.primerMedio = '2';
    component.estadoFavAct();
    tick();
    expect(productosFavoritosMock.mantenimientoFavorito).toHaveBeenCalledWith(jasmine.objectContaining({ accion: 'M', idMetodoPago: '4' }));
    expect(component.esFavAct).toBeTrue();
  }));

  it('copiarCodigo, comoVideo/comoMusica sin pdf, irClaroVideo e irClaroMusica deben ejecutar acciones simples', () => {
    createComponent();
    const fakeInput: any = { select: jasmine.createSpy('select') };
    spyOn(document, 'getElementById').and.returnValue(fakeInput);
    spyOn(document, 'execCommand').and.returnValue(true as any);
    const openSpy = spyOn(window, 'open').and.stub();

    component.copiarCodigo();
    expect(fakeInput.select).toHaveBeenCalled();
    expect(document.execCommand).toHaveBeenCalledWith('copy');

    servicioCompartidoExitoMock.pdfBite = '';
    component.comoVideo();
    expect(component.popConstancia).toBeTrue();
    expect(component.nombrePopUp).toBe('Error Mensaje');

    component.popConstancia = false;
    component.comoMusica();
    expect(component.popConstancia).toBeTrue();

    component.irClaroVideo();
    component.irClaroMusica();
    expect(openSpy).toHaveBeenCalledTimes(2);
  });

  it('b64toBlob debe convertir base64 válido a Blob e irDeVuelta debe usar reloadUrl en flujo portal', () => {
    createComponent();
    const blob = component.b64toBlob('SG9sYQ==', 'text/plain');
    expect(blob.size).toBeGreaterThan(0);
    expect(blob.type).toBe('text/plain');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(true);
    sessionStorage.setItem('isEmbeddedChannel', '0');
    sessionStorage.setItem('flagNum', '1');
    sessionStorage.setItem('canal', '3');
    servicioCompartidoExitoMock.idCategoria = '4';
    servicioCompartidoMock.msisdn = '999999999';

    component.irDeVuelta(true);
    expect(goMock.reloadUrl).toHaveBeenCalled();
  });

  it('aplicarRespuestaCallbackMotorPagos debe ignorar valores vacios, JSON invalido y payload sin estructura', () => {
    createComponent();

    component.aplicarRespuestaCallbackMotorPagos(null);
    component.aplicarRespuestaCallbackMotorPagos('{json-invalido');
    component.aplicarRespuestaCallbackMotorPagos({ valor: 'sin estructura motor' });

    expect(component.servicioCompartidoExito.esCompraMP).toBeFalse();
  });

  it('aplicarRespuestaCallbackMotorPagos debe aceptar respuesta directa y usar idTransaccion del audit', () => {
    createComponent();

    component.aplicarRespuestaCallbackMotorPagos({
      responseAudit: {
        idTransaccion: 'TX-AUDIT',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Operacion exitosa'
      },
      responseData: {
        respuestaPasarela: {
          code: '000'
        },
        respuestaNotificacion: {
          numeroOperacion: 'ORD-DIRECTA',
          emailNotificacion: 'directo@correo.com'
        }
      }
    });

    expect(component.servicioCompartidoExito.esCompraMP).toBeTrue();
    expect(component.servicioCompartidoExito.esExitoMP).toBeTrue();
    expect(component.servicioCompartidoExito.numeroOperacion).toBe('ORD-DIRECTA');
    expect(component.servicioCompartidoExito.idTransaccionCompra).toBe('TX-AUDIT');
    expect(component.servicioCompartidoExito.emailNotificacion).toBe('directo@correo.com');
  });

  it('aplicarRespuestaCallbackMotorPagos debe usar codigos alternativos cuando audit falla', () => {
    createComponent();
    component.servicioCompartidoExito.idRespuesta = '';

    component.aplicarRespuestaCallbackMotorPagos({
      responseAudit: {
        codigoRespuesta: '6',
        mensajeRespuesta: 'Error de pago'
      },
      responseData: {
        respuestaPasarela: {
          code: '05'
        },
        respuestaNotificacion: JSON.stringify({
          defaultServiceResponse: {
            idRespuesta: '9',
            mensaje: 'Error funcional'
          }
        })
      }
    });

    expect(component.servicioCompartidoExito.esExito).toBeFalse();
    expect(component.servicioCompartidoExito.esExitoMP).toBeFalse();
    expect(component.servicioCompartidoExito.idRespuesta).toBe('6');
    expect(component.servicioCompartidoExito.mensajeBackend).toBe('Error de pago');
  });

  it('aplicarRespuestaCallbackMotorPagos debe ignorar importe no numerico', () => {
    createComponent();
    component.servicioCompartidoExito.precioMoneda = 'VALOR-ANTERIOR';

    component.aplicarRespuestaCallbackMotorPagos({
      responseAudit: {
        codigoRespuesta: '0'
      },
      responseData: {
        respuestaPasarela: {
          code: '000',
          message: 'Aprobado'
        },
        respuestaNotificacion: JSON.stringify({
          numeroOperacion: 'ORD-IMPORTE',
          importePagado: 'NO-NUMERICO'
        })
      }
    });

    expect(component.servicioCompartidoExito.precioMoneda).toBe('VALOR-ANTERIOR');
  });

  it('normalizarFechaMotorPagos debe aceptar fecha ISO, fecha compacta y texto sin formato', () => {
    createComponent();

    expect(
      (component as any).normalizarFechaMotorPagos('2026-10-13T18:58:09.841-05:00')
    ).toBe('2026-10-13 18:58:09.0');

    expect(
      (component as any).normalizarFechaMotorPagos('261013185804')
    ).toBe('2026-10-13 18:58:04.0');

    expect(
      (component as any).normalizarFechaMotorPagos('fecha-libre')
    ).toBe('fecha-libre');
  });

  it('sumarDiasFecha debe conservar fecha invalida y sumar fecha valida', () => {
    createComponent();

    expect(
      (component as any).sumarDiasFecha('fecha-invalida', 5)
    ).toBe('fecha-invalida');

    expect(
      (component as any).sumarDiasFecha('2026-10-13 18:00:00.0', 5)
    ).toBe('2026-10-18 00:00:00.0');
  });

  it('esCodigoErrorMotorPagos debe identificar codigo cero, vacio, no numerico y distinto de cero', () => {
    createComponent();

    expect(component.esCodigoErrorMotorPagos('0')).toBeFalse();
    expect(component.esCodigoErrorMotorPagos(' 0 ')).toBeFalse();
    expect(component.esCodigoErrorMotorPagos('')).toBeTrue();
    expect(component.esCodigoErrorMotorPagos('ERROR')).toBeTrue();
    expect(component.esCodigoErrorMotorPagos('6')).toBeTrue();
  });

  it('rehidratarCompraCompartida debe ignorar ausencia y JSON invalido', () => {
    createComponent();
    component.servicioCompartidoExito.nombreProd = 'VALOR-INICIAL';

    component.rehidratarCompraCompartida();
    expect(component.servicioCompartidoExito.nombreProd).toBe('VALOR-INICIAL');

    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA,
      '{json-invalido'
    );

    expect(() => component.rehidratarCompraCompartida()).not.toThrow();
    expect(component.servicioCompartidoExito.nombreProd).toBe('VALOR-INICIAL');
  });

  it('leerRespuestaCallbackMotorPagos debe recuperar localStorage cuando sessionStorage esta vacio', () => {
    localStorage.setItem(
      Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      JSON.stringify({
        respuestaMotor: {
          responseAudit: {
            codigoRespuesta: '0'
          }
        }
      })
    );
    createComponent();

    const result = (component as any).leerRespuestaCallbackMotorPagos();

    expect(result.respuestaMotor.responseAudit.codigoRespuesta).toBe('0');
  });

  it('esRetornoMotorPagos debe responder false sin parametros ni callback', () => {
    createComponent();
    spyOn(component, 'extraerQueryString').and.returnValue(null);

    expect(component.esRetornoMotorPagos()).toBeFalse();
  });

  it('esRetornoMotorPagos debe responder true cuando existe callback guardado', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      JSON.stringify({
        status: 'ok'
      })
    );
    createComponent();
    spyOn(component, 'extraerQueryString').and.returnValue(null);

    expect(component.esRetornoMotorPagos()).toBeTrue();
  });

  it('formatearFechaRecibo debe devolver vacio sin fecha y fecha formateada con valor valido', () => {
    createComponent();

    expect((component as any).formatearFechaRecibo(null)).toBe('');
    expect((component as any).formatearFechaRecibo('')).toBe('');
    expect((component as any).formatearFechaRecibo('2026-10-13 00:00:00.0'))
      .toContain('13');
  });

  it('esConstanciaTarjeta debe responder por tipo de metodo o compra Motor de Pagos', () => {
    createComponent();

    component.servicioCompartidoExito.tipoMetodoPago = '3';
    component.servicioCompartidoExito.esCompraMP = false;
    expect(component.esConstanciaTarjeta()).toBeTrue();

    component.servicioCompartidoExito.tipoMetodoPago = '4';
    component.servicioCompartidoExito.esCompraMP = true;
    expect(component.esConstanciaTarjeta()).toBeTrue();

    component.servicioCompartidoExito.esCompraMP = false;
    expect(component.esConstanciaTarjeta()).toBeFalse();
  });

  it('tipoFechaFunc debe ocultar fechas cuando no existen', () => {
    createComponent();
    component.servicioCompartidoExito.fechaCompra = '';
    component.servicioCompartidoExito.fecVigProd = '';

    component.tipoFechaFunc();

    expect(component.showFecha).toBeFalse();
    expect(component.showfechaVigencia).toBeFalse();
  });

  it('puedeCategoriaFavorita debe rechazar recargas, pontis, eventos y gift cards', () => {
    createComponent();

    component.servicioCompartidoExito.idCategoria = Constantes.WPSCategoriasDeCompra.recargas;
    expect(component.puedeCategoriaFavorita()).toBeFalse();

    component.servicioCompartidoExito.idCategoria = '999';
    component.servicioCompartidoExito.flagPontis = '1';
    expect(component.puedeCategoriaFavorita()).toBeFalse();

    component.servicioCompartidoExito.flagPontis = '0';
    component.esEventos = true;
    expect(component.puedeCategoriaFavorita()).toBeFalse();

    component.esEventos = false;
    component.esGiftCard = true;
    expect(component.puedeCategoriaFavorita()).toBeFalse();
  });

  it('esFavorito debe aceptar cupo inicial y cupo disponible', () => {
    createComponent();
    spyOn(component, 'puedeCategoriaFavorita').and.returnValue(true);
    sessionStorage.setItem(Constantes.allowedFavorites, '1');
    sessionStorage.setItem(Constantes.CANT_ACTUAL_label, '0');
    sessionStorage.setItem(Constantes.CANT_FAVORITOS_label, '5');

    expect(component.esFavorito()).toBeTrue();

    sessionStorage.setItem(Constantes.CANT_ACTUAL_label, '2');
    expect(component.esFavorito()).toBeTrue();

    sessionStorage.setItem(Constantes.allowedFavorites, '0');
    expect(component.esFavorito()).toBeFalse();
  });

  it('getRequestAuto debe construir datos adicionales para eventos', () => {
    createComponent();
    component.esEventos = true;
    component.emailForm.controls.mail.setValue('evento@correo.com');
    component.servicioCompartidoExito.canjeEventosNotificacionUrl = 'https://example.com/img';
    component.servicioCompartidoExito.canjeFechaSorteo = '2026-12-01';
    component.servicioCompartidoExito.canjeAsuntoCorreo = 'Asunto Evento';
    component.servicioCompartidoExito.canjeTextoNotificacionCorreo = 'Texto Evento';
    component.servicioCompartidoExito.linkCondicionesCanje = 'https://example.com/condiciones';

    const request = component.getRequestAuto();

    expect(request.email).toBe('evento@correo.com');
    expect(request.notificacionURLImage).toBe('https://example.com/img');
    expect(request.fechaSorteoCanje).toBe('2026-12-01');
    expect(request.asuntoCorreoCanje).toBe('Asunto Evento');
    expect(request.textoNotificacionCorreoCanje).toBe('Texto Evento');
    expect(request.linkCondicionesSorteo).toBe('https://example.com/condiciones');
  });
});
