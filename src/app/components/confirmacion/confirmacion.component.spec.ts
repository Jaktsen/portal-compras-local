import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe, SlicePipe } from '@angular/common';
import { Router } from '@angular/router';

import { ConfirmacionComponent } from './confirmacion.component';
import { ServicioCompartidoService } from '../../core/services/servicio-compartido.service';
import { WcmService } from '../../services/wcm.service';
import { ConfirmarAdelantoService } from 'src/app/services/confirmar-adelanto.service';
import { ServiciosPagosService } from 'src/app/services/servicios-pagos.service';
import { PopupService } from './../../services/popup.service';
import { PagarProductoCompraService } from 'src/app/services/pagar-producto-compra.service';
import { MethodsService } from 'src/app/services/methods.service';
import { ObtenerMetodosPagoService } from './../../services/obtener-metodos-pago.service';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { EnviarTokenService } from 'src/app/services/enviar-token.service';
import { RegistrarLogService } from './../../services/registrar-log.service';
import { UiServiceService } from './../../services/ui-service.service';
import { DataLayerService } from '../../services/data-layer.service';
import { WefClientService } from 'src/app/core/http/wef-client.service';
import { SessionService } from 'src/app/services/session';
import { Constantes } from 'src/app/services/constants';

describe('ConfirmacionComponent', () => {
  let component: ConfirmacionComponent;
  let fixture: ComponentFixture<ConfirmacionComponent>;

  let servicioCompartidoMock: any;
  let wcmServiceMock: any;
  let methodsServiceMock: any;
  let ompMock: any;
  let dataLayerMock: any;
  let sessionServiceMock: any;

  beforeEach(async(() => {
    servicioCompartidoMock = {
      msisdn: '966789703',
      autenticado: true,
      isIFILTE: true,
      emailNotificacion: 'test@correo.com',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      codigoPlanTarifario: 'TM01',
      codigoPlanComercial: 'PP01',
      idProductoServicio: '51966789703',
      canal: '3',
      pivot: '1',
      codCliente: 'COD001',
      csIdPub: 'PUB001',
      contractNumber: 'CT001',
      idCuenta: 'CUENTA001',
      idRecibo: 'REC001',
      codigoTipoLinea: '1',
      custCode: 'CUST001',
      tipoCliente: '1',
      origen: 'WEB',
      idSesion: 'SESSION001',
      tipoVal: '',
      isRecargas: jasmine.createSpy('isRecargas').and.returnValue(false)
    };

    wcmServiceMock = {
      terminos: {
        cargo_recibo: 'cargo_recibo'
      },
      whitelistConfig: {}
    };

    methodsServiceMock = {
      isCurrentCategoryGiftCard: jasmine.createSpy('isCurrentCategoryGiftCard').and.returnValue(false),
      isPortalEmbedded: jasmine.createSpy('isPortalEmbedded').and.returnValue(true),
      isFlowPortalRecargas: jasmine.createSpy('isFlowPortalRecargas').and.returnValue(false),
      isProductCanjeEventos: jasmine.createSpy('isProductCanjeEventos').and.returnValue(false)
    };

    ompMock = {
      medioSeleccionado: {
        tipoMetodoPago: '2',
        codigo: '2',
        nombre: 'Cargo al recibo',
        simboloMoneda: 'S/',
        fechaCompra: '2099-12-01 00:00:00.0',
        idMetodoPago: '2'
      }
    };

    dataLayerMock = {
      gtm_add_payment_info: jasmine.createSpy('gtm_add_payment_info'),
      gtm_Event_term: jasmine.createSpy('gtm_Event_term'),
      gtm_Event_check_express: jasmine.createSpy('gtm_Event_check_express'),
      gtm_Event_check: jasmine.createSpy('gtm_Event_check'),
      gtm_Event_recargar: jasmine.createSpy('gtm_Event_recargar'),
      gtm_event_RecargarC: jasmine.createSpy('gtm_event_RecargarC'),
      gtm_Event_compra_2: jasmine.createSpy('gtm_Event_compra_2'),
      gtm_Event_pagoSucces: jasmine.createSpy('gtm_Event_pagoSucces'),
      gtm_Event_pago: jasmine.createSpy('gtm_Event_pago'),
      gtm_event_cargoRecibo: jasmine.createSpy('gtm_event_cargoRecibo')
    };

    sessionServiceMock = {
      getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST')
    };

    TestBed.configureTestingModule({
      declarations: [ConfirmacionComponent],
      imports: [ReactiveFormsModule],
      providers: [
        DatePipe,
        DecimalPipe,
        SlicePipe,
        { provide: Router, useValue: { navigateByUrl: jasmine.createSpy('navigateByUrl') } },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock },
        { provide: WcmService, useValue: wcmServiceMock },
        { provide: ConfirmarAdelantoService, useValue: { confirmarAdelanto: jasmine.createSpy('confirmarAdelanto') } },
        { provide: ServiciosPagosService, useValue: { regInicioTransaccionPagoTC: jasmine.createSpy('regInicioTransaccionPagoTC') } },
        { provide: PopupService, useValue: { changeResetActionMessage: jasmine.createSpy('changeResetActionMessage'), changeMessage: jasmine.createSpy('changeMessage') } },
        { provide: PagarProductoCompraService, useValue: { pagarProductoCompra: jasmine.createSpy('pagarProductoCompra') } },
        { provide: MethodsService, useValue: methodsServiceMock },
        { provide: ObtenerMetodosPagoService, useValue: ompMock },
        { provide: GlobalObjectService, useValue: { callbackUrl: '', savePortalComprasMotorPagosCallbackUrl: jasmine.createSpy('savePortalComprasMotorPagosCallbackUrl') } },
        { provide: EnviarTokenService, useValue: { validarTokenxSMS: jasmine.createSpy('validarTokenxSMS') } },
        { provide: RegistrarLogService, useValue: { registrarLogSP: jasmine.createSpy('registrarLogSP') } },
        { provide: UiServiceService, useValue: { openPopup: jasmine.createSpy('openPopup') } },
        { provide: DataLayerService, useValue: dataLayerMock },
        { provide: WefClientService, useValue: {} },
        { provide: SessionService, useValue: sessionServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .overrideComponent(ConfirmacionComponent, {
        set: { template: '' }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmacionComponent);
    component = fixture.componentInstance;

    component.seleccionData = {
      metodoSeleccionada: {
        tipoMetodoPago: '2',
        codigo: '2',
        nombre: 'Cargo al recibo',
        simboloMoneda: 'S/',
        fechaCompra: '2099-12-01 00:00:00.0',
        idMetodoPago: '2'
      },
      productoSeleccionado: {
        idProductoDeCompra: '1001',
        idMetodoPago: '2',
        precioMoneda: '10',
        codTipoLinea: '1',
        catvCodCategoria: '1',
        catvTitulo: 'Paquetes',
        nombreProducto: 'Producto Test',
        lblCosto: 'S/10',
        cantidad: '10',
        simboloMoneda: 'S/',
        vigencia: '7',
        isProductPrestame: false
      },
      categoriaSeleccionada: {
        codCategoria: '1',
        idCategoriaDeCompra: '1'
      },
      giftCardPersonalizationData: {
        de: '',
        mensaje: '',
        para: '',
        conCopia: false
      }
    };

    component.creditoSaldo = {};
    component.primerPago = '2';
    component.tipoSeccion = 'compras';
    component.isDeepLink = false;
    component.isExpress = false;
    component.isRecarga = false;
  });

  it('debe inicializar valores base en ngOnInit', () => {
    fixture.detectChanges();

    expect(component.terminosCargoRecibo).toEqual('cargo_recibo');
    expect(component.showFooter).toBe(true);
    expect(component.isIFILTE).toBe(true);
    expect(component.tipoMetodo).toEqual('2');
    expect(component.segundoPago).toEqual('2');
    expect(component.numeroCelular).toEqual('966789703');
    expect(dataLayerMock.gtm_add_payment_info).toHaveBeenCalled();
  });

  it('debe calcular correctamente el costo con IGV', () => {
    const value = (component as any).getCostoConIGVValue();
    expect(value).toEqual('S/10.00');
  });

  it('debe retornar el numero de paso 4 cuando no es recarga ni roaming', () => {
    const value = (component as any).getNumeroPaso();
    expect(value).toEqual('4');
  });

  it('debe construir getrequestFinTransaccion con datos de sesion y pivot', () => {
    const request = component.getrequestFinTransaccion('ORD001', 'TOKEN001', 'correo@test.com');

    expect(request.numeroOrden).toEqual('ORD001');
    expect(request.objeto).toEqual('TOKEN001');
    expect(request.emailNotificacion).toEqual('test@correo.com');
    expect(request.flagPivot).toEqual('1');
    expect(request.idSesion).toEqual('SESSION_TEST');
    expect(request.productoServicioBeneficiario).toEqual('51966789703');
    expect(request.identificadorUsuarioRequest.tipoDocumento).toEqual('DNI');
    expect(request.identificadorUsuarioRequest.numeroDocumento).toEqual('12345678');
    expect(request.notificacionBeneficiario.emailBeneficiario).toEqual('test@correo.com');
  });

  it('debe construir getrequestComprasyPagos para otras compras', () => {
    const request = component.getrequestComprasyPagos(
      Constantes.WPSIndicadorRequest.value.indicadorOtrasCompras,
      ''
    );

    expect(request.codigoCategoria).toEqual('1');
    expect(request.idCategoriaDeCompra).toEqual('1');
    expect(request.idProductoDeCompra).toEqual('1001');
    expect(request.idMetodoPago).toEqual('2');
    expect(request.codTipoLinea).toEqual('1');
    expect(request.identificadorUsuarioRequest.email).toEqual('test@correo.com');
    expect(request.identificadorUsuarioRequest.tipoDocumento).toEqual('DNI');
    expect(request.identificadorUsuarioRequest.numeroDocumento).toEqual('12345678');
  });
});