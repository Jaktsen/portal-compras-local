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
import { ButtonBehavior } from './../../components/dialog/dialog.component';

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
          defaultServiceResponse: {
            idRespuesta: '0'
          },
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
          defaultServiceResponse: {
            idRespuesta: '0',
            mensaje: 'OK'
          },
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

    expect(component.htmlEntities('&amp;amp;aacute;')).toEqual('á');
    expect(component.htmlEntities('&amp;amp;Aacute;')).toEqual('Á');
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

  it('extraerQueryString debe retornar null cuando no existe y el valor decodificado cuando sí existe', () => {
    createComponent();
    const originalHref = window.location.href;

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'https://test.local/portal?token=ABC123&foo=bar' }
    });
    expect(component.extraerQueryString('token')).toBe('ABC123');
    expect(component.extraerQueryString('otro')).toBeNull();

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: originalHref }
    });
  });

  it('inicioConfirma debe disparar dataLayer de compra normal y poblar datos base', () => {
    createComponent();
    spyOn(component, 'tipoFechaFunc');
    spyOn(component, 'infoCompra');
    spyOn(component, 'inicioExito');
    componenteSinEventosGiftPrestamo();

    component.inicioConfirma();

    expect(dataLayerMock.gtm_purchase).toHaveBeenCalledWith(servicioCompartidoExitoMock);
    expect(component.productoSeleccionado).toBe('Paquete Test');
    expect(component.tipoProducto).toBe('Producto');
    expect(component.paqueteSeleccionado).toBe('Categoria Test');
    expect(component.paqueteMetodo).toBe('Saldo');
    expect(component.correroUsuario).toBe('actual@correo.com');
    expect(component.tipoFechaFunc).toHaveBeenCalled();
    expect(component.infoCompra).toHaveBeenCalled();
    expect(component.inicioExito).toHaveBeenCalled();
  });

  it('inicioConfirma debe disparar dataLayer de recarga y llenar cajas de confirmación', () => {
    createComponent();
    (component as any).datePipe.transform = jasmine.createSpy('transform').and.returnValue('01 de diciembre 2099');
    servicioCompartidoExitoMock.idCategoria = 4;
    servicioCompartidoExitoMock.valorVenta = '10.00';
    servicioCompartidoExitoMock.igv = '1.80';
    servicioCompartidoExitoMock.ruc = 'RUC1';
    servicioCompartidoExitoMock.nroDocumentoAutorizado = 'DOC1';
    servicioCompartidoExitoMock.razonSocial = 'Razon Social';

    component.inicioConfirma();

    expect(dataLayerMock.gtm_purchase_recarga).toHaveBeenCalledWith(servicioCompartidoExitoMock);
    expect(component.infoBoxPairsFirstBox.length).toBeGreaterThan(0);
    expect(component.infoBoxPairs.length).toBeGreaterThan(0);
    expect(component.tipoProducto).toBe('Operación');
  });

  it('tipoFechaFunc debe manejar recarga, videos, gift card y prestame', () => {
    createComponent();
    (component as any).datePipe.transform = jasmine.createSpy('transform').and.returnValue('fecha formateada');

    servicioCompartidoExitoMock.idCategoria = '4';
    component.esEventos = false;
    component.esGiftCard = false;
    component.esPrestamo = false;
    component.tipoFechaFunc();
    expect(component.tipoFecha).toBe('Fecha de recarga');
    expect(component.fechaVigencia).toBe('fecha formateada');

    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.videos;
    component.tipoFechaFunc();
    expect(component.tipoFecha).toBe('Vigencia');
    expect(component.paqueteFecha).toBe('30 días');

    servicioCompartidoExitoMock.idCategoria = '1';
    component.esGiftCard = true;
    component.tipoFechaFunc();
    expect(component.tipoFecha).toBe('Vigencia');
    expect(component.paqueteFecha).toBe('7 días');

    component.esGiftCard = false;
    component.esPrestamo = true;
    component.tipoFechaFunc();
    expect(component.tipoFecha).toBe('Vigencia');
    expect(component.paqueteFecha).toBe('7 días');
  });

  it('infoCompra debe construir mensaje según categoría y prestamo', () => {
    createComponent();
    servicioCompartidoMock.msisdn = '999999999';
    servicioCompartidoExitoMock.numeroCompra = '777888999';
    servicioCompartidoExitoMock.idCategoria = '1';
    component.esPrestamo = false;
    component.infoCompra();
    expect(component.numeroLinea).toBe('777888999');
    expect(component.mensajeCompraRecarga).toContain('777888999');

    component.esPrestamo = true;
    servicioCompartidoExitoMock.constanciaPrestamoSubTitle = 'Texto prestamo';
    component.infoCompra();
    expect(component.mensajeCompraRecarga).toBe('Texto prestamo');

    component.esPrestamo = false;
    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.videos;
    component.infoCompra();
    expect(component.mensajeCompraRecarga).toContain(servicioCompartidoExitoMock.descripcion);
  });

  it('abrirPopupConstancia y cerrarPopUp deben actualizar estado del popup', () => {
    createComponent();
    servicioCompartidoExitoMock.idCategoria = '4';
    component.esEventos = true;

    component.abrirPopupConstancia();
    expect(dataLayerMock.gtm_Event_recargaEtiosa).toHaveBeenCalled();
    expect(component.popConstancia).toBeTrue();
    expect(component.nombrePopUp).toBe('Constancia');
    expect(component.infoPopUp.idCategoria).toBe('4');

    component.cerrarPopUp({ state: false, email: 'nuevo@correo.com' });
    expect(component.correroUsuario).toBe('nuevo@correo.com');
    expect(component.correoActualizado).toBeFalse();
    expect(component.popConstancia).toBeFalse();
  });

  it('puedeCategoriaFavorita y esFavorito deben responder según flags y sessionStorage', () => {
    createComponent();
    servicioCompartidoExitoMock.idCategoria = '1';
    servicioCompartidoExitoMock.flagPontis = '0';
    component.esEventos = false;
    component.esGiftCard = false;
    expect(component.puedeCategoriaFavorita()).toBeTrue();

    window.sessionStorage.setItem(Constantes.allowedFavorites, '1');
    window.sessionStorage.setItem(Constantes.CANT_ACTUAL_label, '0');
    window.sessionStorage.setItem(Constantes.CANT_FAVORITOS_label, '5');
    expect(component.esFavorito()).toBeTrue();

    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.videos;
    expect(component.puedeCategoriaFavorita()).toBeFalse();
  });

  it('consultarFavorito debe consultar mantenimiento y actualizar flags cuando readyFavorites es 4', fakeAsync(() => {
    productosFavoritosMock.mantenimientoFavorito.and.returnValue(
      of({ defaultServiceResponse: { idRespuesta: '4' } })
    );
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
    expect(productosFavoritosMock.mantenimientoFavorito).toHaveBeenCalledWith(
      jasmine.objectContaining({ accion: 'A', idMetodoPago: '4' })
    );
    expect(component.esFav).toBeTrue();
    expect(snackBarMock.openFromComponent).toHaveBeenCalled();

    component.esFavAct = false;
    component.primerMedio = '2';
    component.estadoFavAct();
    tick();
    expect(productosFavoritosMock.mantenimientoFavorito).toHaveBeenCalledWith(
      jasmine.objectContaining({ accion: 'M', idMetodoPago: '4' })
    );
    expect(component.esFavAct).toBeTrue();
  }));

  it('inicioExito debe abrir popup según código de error del motor de pagos', () => {
    createComponent();
    servicioCompartidoExitoMock.esCompraMP = true;
    servicioCompartidoExitoMock.esExitoMP = false;
    servicioCompartidoExitoMock.idRespuesta = Constantes.REG_FIN_TRANSACCION.IDF_ERROR_CONSULTAR_MOTORPAGOS_SALDOS_INSUFICIENTES;

    component.inicioExito();

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      mainButtonBehavior: ButtonBehavior.Reload
    }));
    expect(component.mostrarLoading).toBeFalse();
  });

  it('isPrestamoFun, isEventosFunc e isGiftCardFun deben activar flags correspondientes', () => {
    createComponent();
    spyOn(component, 'consultarFavorito');

    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.prestameMegas;
    component.isPrestamoFun();
    expect(component.esPrestamo).toBeTrue();

    sessionStorage.setItem('eventoEsc', JSON.stringify({ id: 'EV1' }));
    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.canjeEventosSub1;
    component.isEventosFunc();
    expect(component.esEventos).toBeTrue();
    expect(component.eventoCompra).toEqual({ id: 'EV1' } as any);

    servicioCompartidoExitoMock.idCategoria = Constantes.WPSCategoriasDeCompra.gifCard;
    component.isGiftCardFun();
    expect(component.esGiftCard).toBeTrue();
    expect(component.consultarFavorito).toHaveBeenCalled();
  });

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
    expect(dataLayerMock.gtm_Event_recargaEtiosa).toHaveBeenCalled();
    expect(goMock.reloadUrl).toHaveBeenCalled();
  });

  it('getRequestAuto debe devolver request base y request de eventos', () => {
    createComponent();
    component.emailForm.controls.mail.setValue('test@correo.com');
    component.esEventos = false;
    let request = component.getRequestAuto();
    expect(request.email).toBe('test@correo.com');
    expect(request.idTransaccionCompra).toBe('TRX123');

    component.esEventos = true;
    servicioCompartidoExitoMock.canjeEventosNotificacionUrl = 'https://img.test';
    request = component.getRequestAuto();
    expect(request.notificacionURLImage).toBe('https://img.test');
    expect(request.asuntoCorreoCanje).toBe('Asunto');
  });

  function componenteSinEventosGiftPrestamo() {
    component.esEventos = false;
    component.esGiftCard = false;
    component.esPrestamo = false;
  }
});