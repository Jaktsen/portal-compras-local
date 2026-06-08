import { ComponentFixture, TestBed } from '@angular/core/testing';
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
      razonSocial: 'Razón &amp;amp;ntilde;',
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
      mensajeBackend: 'OK'
    };

    correoEnviarMock = {
      enviarNotificacion: jasmine.createSpy('enviarNotificacion').and.returnValue(
        of({
          defaultServiceResponse: {
            idRespuesta: '0'
          },
          email: 'nuevo@correo.com'
        })
      )
    };

    methodsServiceMock = {
      isValueContainedInArray: jasmine.createSpy('isValueContainedInArray')
        .and.callFake((value, array) => array.indexOf(value) > -1),
      isFlowPortalRecargas: jasmine.createSpy('isFlowPortalRecargas').and.returnValue(false)
    };

    serviciosPagosMock = {
      regFinTransaccionPagoTC: jasmine.createSpy('regFinTransaccionPagoTC').and.returnValue(
        of({
          defaultServiceResponse: {
            idRespuesta: '0',
            mensaje: 'OK'
          }
        })
      )
    };

    productosFavoritosMock = {
      mantenimientoFavorito: jasmine.createSpy('mantenimientoFavorito').and.returnValue(
        of({
          defaultServiceResponse: {
            idRespuesta: '0'
          }
        })
      )
    };

    snackBarMock = {
      openFromComponent: jasmine.createSpy('openFromComponent')
    };

    uiServiceMock = {
      openPopup: jasmine.createSpy('openPopup')
    };

    dataLayerMock = {
      gtm_purchase_recarga: jasmine.createSpy('gtm_purchase_recarga'),
      gtm_purchase: jasmine.createSpy('gtm_purchase'),
      gtm_Event_recargaEtiosa: jasmine.createSpy('gtm_Event_recargaEtiosa'),
      gtm_Event_compra_exitosa_cambiar_volver: jasmine.createSpy('gtm_Event_compra_exitosa_cambiar_volver'),
      gtm_Event_compra_exitosa: jasmine.createSpy('gtm_Event_compra_exitosa')
    };

    goMock = {
      reloadUrl: jasmine.createSpy('reloadUrl')
    };

    sessionServiceMock = {
      getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST')
    };

    await TestBed.configureTestingModule({
      declarations: [CompraConfirmaComponent, SafeHtmlPipeStub],
      imports: [ReactiveFormsModule],
      providers: [
        DecimalPipe,
        DatePipe,
        { provide: Router, useValue: {} },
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
        { provide: QueryStringService, useValue: {} },
        { provide: GlobalObjectService, useValue: goMock },
        { provide: SessionService, useValue: sessionServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    sessionStorage.clear();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(CompraConfirmaComponent);
    component = fixture.componentInstance;
  }

  it('debe rehidratar SERVICIO_COMPARTIDO_DATA en el constructor', () => {
    sessionStorage.setItem(
      'SERVICIO_COMPARTIDO_DATA',
      JSON.stringify({
        msisdn: '987654321',
        idSesion: 'SESSION_REHYDRATED',
        idProductoServicio: '51987654321'
      })
    );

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

  it('debe decodificar htmlEntities para entidades individuales', () => {
    createComponent();

    expect(component.htmlEntities('&amp;aacute;')).toEqual('á');
    expect(component.htmlEntities('&amp;Aacute;')).toEqual('Á');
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

  it('debe asignar idSesion al requestFinTx y llamar regFinTransaccionPagoTC cuando existe token', async () => {
    serviciosPagosMock.regFinTransaccionPagoTC.and.returnValue(
      of({
        defaultServiceResponse: {
          idRespuesta: '1',
          mensaje: 'NO_OK'
        }
      })
    );

    createComponent();

    spyOn(component, 'extraerQueryString').and.returnValue('TOKEN123');
    spyOn(component, 'inicioConfirma');

    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      JSON.stringify({
        canalTemporal: null
      })
    );

    sessionStorage.setItem('canal', '1');

    component.ngOnInit();
    await fixture.whenStable();

    expect(sessionServiceMock.getSessionId).toHaveBeenCalled();

    expect(serviciosPagosMock.regFinTransaccionPagoTC).toHaveBeenCalledWith(
      jasmine.objectContaining({
        objeto: 'TOKEN123',
        idSesion: 'SESSION_TEST'
      })
    );

    expect(component.inicioConfirma).toHaveBeenCalled();
  });
});