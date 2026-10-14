import { FormBuilder } from '@angular/forms';
import { DatePipe, DecimalPipe, SlicePipe } from '@angular/common';
import { fakeAsync, tick, discardPeriodicTasks } from '@angular/core/testing';
import { of } from 'rxjs';

import { ConfirmacionComponent } from './confirmacion.component';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { ConfirmarAdelantoService } from 'src/app/services/confirmar-adelanto.service';
import { ServiciosPagosService } from 'src/app/services/servicios-pagos.service';
import { WcmService } from 'src/app/services/wcm.service';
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
import { ServicioCompartidoExitoService } from 'src/app/core/services/servicio-compartido-exito.service';
import { MotorPagosGatewayService } from 'src/app/services/motor-pagos-gateway.service';
import { Router } from '@angular/router';
import { Constantes } from 'src/app/services/constants';
import { ButtonBehavior } from '../dialog/dialog.component';

describe('ConfirmacionComponent', () => {
  let component: ConfirmacionComponent;
  let routerMock: jasmine.SpyObj<Router>;
  let servicioCompartidoMock: any;
  let confirmarAdelantoServiceMock: any;
  let popupServiceMock: any;
  let pagarProductoCompraServiceMock: any;
  let wcmServiceMock: any;
  let servicioPagoMock: any;
  let servicioCompartidoExitoMock: any;
  let methodsServiceMock: any;
  let ompMock: any;
  let goMock: any;
  let enviarTokenServiceMock: any;
  let logSPMock: any;
  let uiServiceMock: any;
  let dataLayerMock: any;
  let sessionServiceMock: any;
  let pagoMock: any;
  let motorPagosGatewayMock: any;
  let sanitizerMock: any;

  beforeEach(() => {
    routerMock = jasmine.createSpyObj('Router', ['navigateByUrl', 'navigate']);

    servicioCompartidoMock = {
      msisdn: '966789703',
      autenticado: true,
      isIFILTE: true,
      emailNotificacion: 'test@correo.com',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      tipoDocumentoEnc: 'DNI_ENC',
      numeroDocumentoEnc: 'DOC_ENC',
      getTipoDocumentoEnc() {
        return this.tipoDocumentoEnc
          || window.sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC)
          || '';
      },
      getNumeroDocumentoEnc() {
        return this.numeroDocumentoEnc
          || window.sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC)
          || '';
      },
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
      isAdmin: false,
      isRecargas: jasmine.createSpy('isRecargas').and.returnValue(false)
    };

    confirmarAdelantoServiceMock = {
      confirmarAdelanto: jasmine.createSpy('confirmarAdelanto')
    };

    popupServiceMock = {
      changeResetActionMessage: jasmine.createSpy('changeResetActionMessage'),
      changeMessage: jasmine.createSpy('changeMessage')
    };

    pagarProductoCompraServiceMock = {
      pagarProductoCompra: jasmine.createSpy('pagarProductoCompra')
    };

    wcmServiceMock = {
      terminos: {
        cargo_recibo: 'cargo_recibo'
      },
      whitelistConfig: {},
      getMensajeDegradacionesMovil: jasmine.createSpy('getMensajeDegradacionesMovil')
    };

    servicioPagoMock = {
      regInicioTransaccionPagoTC: jasmine.createSpy('regInicioTransaccionPagoTC')
    };

    servicioCompartidoExitoMock = {
      actualizarDatos: jasmine.createSpy('actualizarDatos')
    };

    methodsServiceMock = {
      isCurrentCategoryGiftCard: jasmine.createSpy('isCurrentCategoryGiftCard').and.returnValue(false),
      isPortalEmbedded: jasmine.createSpy('isPortalEmbedded').and.returnValue(true),
      isFlowPortalRecargas: jasmine.createSpy('isFlowPortalRecargas').and.returnValue(false),
      isProductCanjeEventos: jasmine.createSpy('isProductCanjeEventos').and.returnValue(false),
      converToArray: jasmine.createSpy('converToArray').and.callFake((value: any) => Array.isArray(value) ? value : [value]),
      enviarSMSToken: jasmine.createSpy('enviarSMSToken'),
      requestTokenSMS: jasmine.createSpy('requestTokenSMS').and.returnValue({})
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

    goMock = {
      callbackUrl: '',
      savePortalComprasMotorPagosCallbackUrl: jasmine.createSpy('savePortalComprasMotorPagosCallbackUrl').and.callFake(function () {
        goMock.callbackUrl = 'https://callback.test/portal';
      })
    };

    enviarTokenServiceMock = {
      validarTokenxSMS: jasmine.createSpy('validarTokenxSMS').and.returnValue(of(true))
    };

    logSPMock = {
      registrarLogSP: jasmine.createSpy('registrarLogSP')
    };

    uiServiceMock = {
      openPopup: jasmine.createSpy('openPopup')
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

    pagoMock = {
      flujoPago: jasmine.createSpy('flujoPago')
    };
    (window as any).pago = pagoMock;

    motorPagosGatewayMock = {
      iniciar: jasmine.createSpy('iniciar').and.returnValue(of('<html>mock</html>')),
      callbackPago: jasmine.createSpy('callbackPago').and.returnValue(of(null))
    };

    sanitizerMock = {
      bypassSecurityTrustHtml: jasmine.createSpy('bypassSecurityTrustHtml').and.callFake((v: string) => v),
      bypassSecurityTrustResourceUrl: jasmine.createSpy('bypassSecurityTrustResourceUrl').and.callFake((v: string) => v)
    };

    sessionStorage.clear();

    component = new ConfirmacionComponent(
      new FormBuilder(),
      routerMock,
      servicioCompartidoMock as ServicioCompartidoService,
      confirmarAdelantoServiceMock as ConfirmarAdelantoService,
      popupServiceMock as PopupService,
      pagarProductoCompraServiceMock as PagarProductoCompraService,
      wcmServiceMock as WcmService,
      servicioPagoMock as ServiciosPagosService,
      servicioCompartidoExitoMock as ServicioCompartidoExitoService,
      methodsServiceMock as MethodsService,
      new DatePipe('es-PE'),
      new SlicePipe(),
      new DecimalPipe('es-PE'),
      ompMock as ObtenerMetodosPagoService,
      goMock as GlobalObjectService,
      enviarTokenServiceMock as EnviarTokenService,
      logSPMock as RegistrarLogService,
      uiServiceMock as UiServiceService,
      dataLayerMock as DataLayerService,
      {} as WefClientService,
      sessionServiceMock as SessionService,
      motorPagosGatewayMock as MotorPagosGatewayService,
      sanitizerMock as any
    );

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
        isProductPrestame: false,
        flagPontis: '0'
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

    component.creditoSaldo = {} as any;
    component.primerPago = '2';
    component.tipoSeccion = 'compras';
    component.isDeepLink = false;
    component.isExpress = false;
    component.isRecarga = false;
  });

  afterEach(() => {
    if (component) {
      component.ngOnDestroy();
    }
  });

  it('debe inicializar valores base en ngOnInit', () => {
    component.ngOnInit();

    expect(component.terminosCargoRecibo).toBe('cargo_recibo');
    expect(component.showFooter).toBeTrue();
    expect(component.isIFILTE).toBeTrue();
    expect(component.tipoMetodo).toBe('2');
    expect(component.segundoPago).toBe('2');
    expect(component.numeroCelular).toBe('966789703');
    expect(component.esCargoRecibo).toBeTrue();
    expect(dataLayerMock.gtm_add_payment_info).toHaveBeenCalled();
  });

  it('ngOnInit debe configurar gift card, recarga y título especial', () => {
    methodsServiceMock.isCurrentCategoryGiftCard.and.returnValue(true);
    methodsServiceMock.isFlowPortalRecargas.and.returnValue(true);
    component.seleccionData.categoriaSeleccionada.codCategoria = '10';
    component.seleccionData.productoSeleccionado.dedicatoria = {
      nombre_solicitante: 'Ana',
      mensaje_opc: 'Hola',
      nombre_destinatario: 'ana@test.com'
    };
    component.seleccionData.metodoSeleccionada = {
      tipoMetodoPago: '3',
      codigo: '3',
      nombre: 'Tarjeta',
      simboloMoneda: 'S/',
      fechaCompra: '2099-12-01 00:00:00.0',
      idMetodoPago: '3'
    };

    component.ngOnInit();

    expect(component.title).toBe('Confirma tu recarga');
    expect(component.labelComprarTC).toBe('Recargar');
    expect(component.infoBoxPairs.length).toBe(4);
    expect(component.seleccionData.giftCardPersonalizationData.de).toBe('Ana');
    expect(component.seleccionData.giftCardPersonalizationData.mensaje).toBe('Hola');
    expect(component.seleccionData.giftCardPersonalizationData.para).toBe('ana@test.com');
  });

  it('getCostoConIGVValue debe formatear precio con dos decimales', () => {
    const value = (component as any).getCostoConIGVValue();
    expect(value).toBe('S/10.00');
  });

  it('getTipoRoaming y getNumeroPaso deben retornar valores correctos', () => {
    expect((component as any).getTipoRoaming()).toBe('');
    expect((component as any).getNumeroPaso()).toBe('4');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(true);
    expect((component as any).getNumeroPaso()).toBe('3');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(false);
    component.seleccionData.categoriaSeleccionada.idCategoriaDeCompra = '7';
    component.seleccionData.productoSeleccionado.vigencia = '30';
    expect((component as any).getTipoRoaming()).toBe('30');
    expect((component as any).getNumeroPaso()).toBe('6');
  });

  it('volver debe resetear métodos de pago y emitir cierre', () => {
    spyOn(component.cerrarConfirmacion, 'emit');

    component.volver();

    expect(popupServiceMock.changeResetActionMessage).toHaveBeenCalledWith('reset_metodo');
    expect(component.cerrarConfirmacion.emit).toHaveBeenCalledWith(false);
  });

  it('abreTerminos, abreTerminosCargo, aceptarTYC y cerrarTYC deben actualizar flags', () => {
    servicioCompartidoMock.isRecargas.and.returnValue(true);
    component.abreTerminos();
    expect(dataLayerMock.gtm_Event_term).toHaveBeenCalledWith('recargas_confirmacion_pago_click', 'terminos y condiciones');
    expect(component.mostrarTYC).toBeTrue();

    component.abreTerminosCargo();
    expect(component.mostrarTYCCargoRecibo).toBeTrue();

    component.aceptarTYC();
    expect(component.terminosAceptados).toBeTrue();
    expect(component.mostrarTYC).toBeFalse();
    expect(component.mostrarTYCCargoRecibo).toBeFalse();

    component.mostrarTYC = true;
    component.cerrarTYC();
    expect(component.mostrarTYC).toBeFalse();
  });

  it('estadoTermino debe alternar término y enviar eventos según origen', () => {
    component.isExpress = true;
    component.estadoTermino();
    expect(dataLayerMock.gtm_Event_check_express).toHaveBeenCalledWith(
      'compras_confirmacion_pago_change',
      'acepto los terminos y condiciones',
      'on',
      'express'
    );
    expect(component.terminosAceptados).toBeTrue();

    component.estadoTermino();
    expect(dataLayerMock.gtm_Event_check_express).toHaveBeenCalledWith(
      'compras_confirmacion_pago_change',
      'acepto los terminos y condiciones',
      'off',
      'express'
    );

    component.isExpress = false;
    component.isDeepLink = true;
    component.terminosAceptados = false;
    component.estadoTermino();
    expect(dataLayerMock.gtm_Event_check_express).toHaveBeenCalledWith(
      'compras_confirmacion_pago_change',
      'acepto los terminos y condiciones',
      'on',
      'deeplink'
    );

    component.isDeepLink = false;
    servicioCompartidoMock.isRecargas.and.returnValue(true);
    component.terminosAceptados = false;
    component.estadoTermino();
    expect(dataLayerMock.gtm_Event_check).toHaveBeenCalledWith(
      'recargas_confirmacion_pago_change',
      'acepto los terminos y condiciones',
      'on'
    );
  });

  it('mostrarPopupUps y abrirUps deben abrir popup y resetear loading', () => {
    component.mostrarLoading = true;
    component.mostrarPopupUps('Mensaje error', 'Titulo error');

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: 'Mensaje error',
      title: 'Titulo error',
      mainButtonBehavior: ButtonBehavior.Reload
    }));
    expect(component.mostrarLoading).toBeFalse();

    component.abrirUps();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
  });

  it('requesConfirmarCompraExitosa debe delegar datos al servicio compartido de éxito', () => {
    component.requesConfirmarCompraExitosa({ numeroOperacion: 'OP1' } as any);

    expect(servicioCompartidoExitoMock.actualizarDatos).toHaveBeenCalled();
  });

  it('getrequestFinTransaccion debe construir request con datos de sesión, notificación y pivot', () => {
    const request = component.getrequestFinTransaccion('ORD001', 'TOKEN001', 'correo@test.com');

    expect(request.numeroOrden).toBe('ORD001');
    expect(request.objeto).toBe('TOKEN001');
    expect(request.emailNotificacion).toBe('test@correo.com');
    expect(request.flagPivot).toBe('1');
    expect(request.idSesion).toBe('SESSION_TEST');
    expect(request.productoServicioBeneficiario).toBe('51966789703');
    expect(request.identificadorUsuarioRequest.tipoDocumento).toBe('DNI');
    expect(request.identificadorUsuarioRequest.numeroDocumento).toBe('12345678');
    expect(request.notificacionBeneficiario.emailBeneficiario).toBe('test@correo.com');
    expect(request.channelCode).toBe('23');
    expect(request.codigoCanal).toBe('3');
  });

  it('getMarketActivity y catHasWCM deben responder según datos', () => {
    expect((component as any).getMarketActivity()).toBeNull();
    component.seleccionData.productoSeleccionado.flagPontis = '1';
    expect((component as any).getMarketActivity()).toBe('1');

    expect((component as any).catHasWCM()).toBeFalsy();
    component.seleccionData.categoriaSeleccionada.wcm = { urlNotificacion: 'x' };
    expect((component as any).catHasWCM()).toEqual(component.seleccionData.categoriaSeleccionada.wcm);
  });

  it('getrequestComprasyPagos debe construir request para ofertas, favoritos, roaming, compraTC y otras compras', () => {
    let request = component.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorOfertas, 'Z1');
    expect(request.idCategoria).toBe('1');
    expect(request.codigoCategoria).toBe('Z1');

    request = component.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorFavoritos, '');
    expect(request.idCategoria).toBe('966789703');
    expect(request.codigoCategoria).toBe('51966789703');

    servicioCompartidoMock.tipoVal = Constantes.WPSTipoClic.value.clicPaises;
    component.seleccionData.categoriaSeleccionada.idCategoriaDeCompra = '7';
    component.seleccionData.productoSeleccionado.catnId = '8';
    component.seleccionData.productoSeleccionado.vigencia = '30';
    component.tipoRoaming = '30';
    sessionStorage.setItem('zone_pais', 'PERU');
    request = component.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorRoaming, '');
    expect(request.idCategoriaDeCompra).toBe('8');
    expect(request.idProductoDeCompra).toBe('1001');
    expect(request.asuntoCorreoCanje).toBe('PERU');
    expect(request.vigenciaProducto).toBe('30');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(true);
    component.seleccionData.metodoSeleccionada.codigo = Constantes.WPSMediosDePago.tarjetaCredito.codigo;
    request = component.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorCompraTC, '');
    expect(request.idProductoDeCompra).toBe('1001');
    expect(request.idMetodoPago).toBe('2');
    expect(request.channelCode).toBe('23');
    expect(request.endpointURI).toBe('/gestionrecargasrs/resources/recargas/registros');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(false);
    component.seleccionData.categoriaSeleccionada.wcm = {
      urlNotificacion: 'url',
      fechaSorteo: 'fecha',
      asuntoCorreo: 'asunto',
      textoNotificacion: 'texto',
      LinkCondicionesSorteo: 'link'
    };
    request = component.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorOtrasCompras, '');
    expect(request.codigoCategoria).toBe(component.seleccionData.categoriaSeleccionada.codCategoria);
    expect(request.idProductoDeCompra).toBe('1001');
    expect(request.notificacionURLImage).toBe('url');
    expect(request.identificadorUsuarioRequest.email).toBe('test@correo.com');
  });

  it('getMotorPagosTipoCompra, formatPriceTwoDecimals e isEventosFunc deben cubrir ramas importantes', () => {
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.internet)).toBe('10');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.voz)).toBe('11');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.sms)).toBe('12');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.roaming)).toBe('13');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.sociales)).toBe('14');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.videos)).toBe('15');
    expect(component.getMotorPagosTipoCompra(Constantes.PC_CATEGORIAS_COMPRA.gifCard)).toBe('16');
    expect(component.getMotorPagosTipoCompra('999')).toBe('17');

    expect(component.formatPriceTwoDecimals('10')).toBe('10.00');
    expect(component.formatPriceTwoDecimals('')).toBe(Constantes.EMPTY_STRING);

    sessionStorage.setItem('eventoEsc', JSON.stringify({ id: 'EV1' }));
    component.seleccionData.categoriaSeleccionada.codCategoria = Constantes.WPSCategoriasDeCompra.canjeEventosSub1;
    component.isEventosFunc();
    expect(component.esEventos).toBeTrue();
    expect(component.eventoCanje).toEqual({ id: 'EV1' });
  });

  it('iniciar debe enviar tipoFlujo, codOperacion y tipoCompra según operación Motor de Pagos', () => {
    const paquete = component.buildIniciarRequest('ORD1', 'TOK1');
    expect(paquete.tipoFlujo).toBe('P');
    expect(paquete.codOperacion).toBe('P');
    expect(paquete.tipoCompra).toBe('10');

    methodsServiceMock.isFlowPortalRecargas.and.returnValue(true);
    const recarga = component.buildIniciarRequest('ORD1', 'TOK1');
    expect(recarga.tipoFlujo).toBe('P');
    expect(recarga.codOperacion).toBe('P');
    expect(recarga.tipoCompra).toBe('1');
    methodsServiceMock.isFlowPortalRecargas.and.returnValue(false);

    component.seleccionData.operacionMotorPagos = Constantes.MOTOR_PAGOS_OPERACION.RECIBO;
    const recibo = component.buildIniciarRequest('ORD1', 'TOK1');
    expect(recibo.tipoFlujo).toBe('P');
    expect(recibo.codOperacion).toBe('P');
    expect(recibo.tipoCompra).toBe('2');

    component.seleccionData.operacionMotorPagos = Constantes.MOTOR_PAGOS_OPERACION.AFILIACION;
    const afiliacion = component.buildIniciarRequest('ORD1', 'TOK1');
    expect(afiliacion.tipoFlujo).toBe('R');
    expect(afiliacion.codOperacion).toBe('R');
    expect(afiliacion.tipoCompra).toBe('2');
    delete component.seleccionData.operacionMotorPagos;
  });

  it('comprar debe guardar favorito y enrutar a hacerCompraTC u otrasCompras según medio', () => {
    spyOn(component, 'hacerCompraTC');
    spyOn(component, 'otrasCompras');
    sessionStorage.clear();
    component.tipoSeccion = 'favoritos';
    component.segundoPago = '2';

    component.seleccionData.metodoSeleccionada.codigo = Constantes.WPSMediosDePago.tarjetaCredito.codigo;
    component.comprar();
    expect(sessionStorage.getItem('favMedioPagos')).toBe('2,2');
    expect(component.hacerCompraTC).toHaveBeenCalled();

    component.seleccionData.metodoSeleccionada.codigo = Constantes.WPSMediosDePago.puntosClaro.codigo;
    component.comprar();
    expect(component.otrasCompras).toHaveBeenCalledWith(true);

    component.seleccionData.metodoSeleccionada.codigo = Constantes.WPSMediosDePago.cargarEnRecibo.codigo;
    component.comprar();
    expect(component.otrasCompras).toHaveBeenCalledWith(false);
  });

  it('comprar debe disparar eventos de recarga cuando isRecargas es true', () => {
    spyOn(component, 'otrasCompras');
    servicioCompartidoMock.isRecargas.and.returnValue(true);
    methodsServiceMock.converToArray.and.returnValue([{ nombre: '1 gb' }]);
    component.seleccionData.productoSeleccionado.lblNombre = 'Recarga test';

    component.comprar();

    expect(dataLayerMock.gtm_Event_recargar).toHaveBeenCalled();
    expect(dataLayerMock.gtm_add_payment_info).toHaveBeenCalled();
    expect(dataLayerMock.gtm_event_RecargarC).toHaveBeenCalled();
  });

  it('hacerCompraTC debe abrir flujo de pago cuando regInicioTransaccionPagoTC responde OK', fakeAsync(() => {
    component.seleccionData.metodoSeleccionada.codigo = Constantes.WPSMediosDePago.tarjetaCredito.codigo;
    component.seleccionData.metodoSeleccionada.idMetodoPago = '3';
    component.seleccionData.productoSeleccionado.idMetodoPago = '3';
    servicioPagoMock.regInicioTransaccionPagoTC.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '0' },
        numeroOrden: 'ORD123',
        motorPagosToken: 'TOKEN123'
      })
    });

    component.hacerCompraTC();
    tick();
    tick(650);

    expect(servicioCompartidoExitoMock.actualizarDatos).toHaveBeenCalled();
    expect(servicioCompartidoExitoMock.nombreProd).toBe('Producto Test');
    expect(servicioCompartidoExitoMock.numeroOperacion).toBe('ORD123');
    expect(servicioCompartidoExitoMock.valorVenta).toBe('8.47');
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA)).toBeTruthy();
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION)).toBeTruthy();
    expect(motorPagosGatewayMock.iniciar).toHaveBeenCalled();
    const iniciarArg = motorPagosGatewayMock.iniciar.calls.mostRecent().args[0];
    expect(iniciarArg.portalNroOrden).toBe('ORD123');
    expect(iniciarArg.tokenMotor).toBe('TOKEN123');
    expect(iniciarArg.tipoDocumento).toBe('DNI_ENC');
    expect(iniciarArg.nroDocumento).toBe('DOC_ENC');
    expect(iniciarArg.customerId).toBe('COD001');
    expect(iniciarArg.email).toBeUndefined();
    expect(iniciarArg.listaOpcional.length).toBe(2);
    expect(iniciarArg.listaOpcional[0].clave).toBe('urlRetorno');
    expect(iniciarArg.listaOpcional[0].valor).toBe('https://callback.test/portal');
    expect(iniciarArg.listaOpcional[1].clave).toBe('urlPortal');
    expect(iniciarArg.listaOpcional[1].valor).toBe('https://callback.test/portal');
    expect(iniciarArg.tipoLogeo).toBeUndefined();
    expect(iniciarArg.canal).toBeUndefined();
    expect(iniciarArg.productos).toBeUndefined();
    expect(iniciarArg.detalleOrden.length).toBe(1);
    expect(iniciarArg.detalleOrden[0].prodCodigo).toBe('1001');
    expect(iniciarArg.detalleOrden[0].prodDesc).toBe('Producto Test');
    expect(iniciarArg.detalleOrden[0].codServicio).toBe('966789703');
    const adicionales = JSON.parse(iniciarArg.ordenAdicionalesPago);
    expect(adicionales.codigoCanal).toBe('3');
    expect(adicionales.correo).toBe('[email]');
    expect(adicionales.emailNotificacion).toBe('[email]');
    expect(adicionales.identificadorUsuarioRequest).toEqual({
      email: '[email]',
      tipoDocumento: '[tipoDocumento]',
      numeroDocumento: '[numeroDocumento]'
    });
    expect(adicionales.nombres).toBe('[nombres]');
    expect(adicionales.apellidos).toBe('[apellidos]');
    expect(adicionales.razonSocial).toBe('[razonSocial]');
    expect(adicionales.direccion).toBe('[direccion]');
    expect(adicionales.ciudad).toBe('[ciudad]');
    expect(adicionales.notificacionBeneficiario.nombreBeneficiario).toBe('[nombres]');
    expect(adicionales.notificacionBeneficiario.correoBeneficiario).toBe('[email]');
    expect(component.mostrarIframeMotorPagos).toBeTrue();
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_IFRAME_HTML)).toBe('<html>mock</html>');
    expect(sanitizerMock.bypassSecurityTrustResourceUrl).toHaveBeenCalled();
    expect(String(component.iframeMotorPagosUrl)).toContain('assets/motorpagos/form-frame.html');
    component.ngOnDestroy();
    discardPeriodicTasks();
  }));

  it('mostrarIframeMotorPagosFromResponse no debe usar srcdoc; HTML va a form-frame.html', () => {
    component.mostrarIframeMotorPagosFromResponse('<html><body>Izipay</body></html>');

    expect(component.mostrarIframeMotorPagos).toBeTrue();
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_IFRAME_HTML)).toBe('<html><body>Izipay</body></html>');
    expect(sanitizerMock.bypassSecurityTrustHtml).not.toHaveBeenCalled();
    expect(sanitizerMock.bypassSecurityTrustResourceUrl).toHaveBeenCalled();
    expect(String(component.iframeMotorPagosUrl)).toContain('assets/motorpagos/form-frame.html');
    expect(component.iframeMotorPagosHtml).toBe('');
  });

  it('mostrarIframeMotorPagosFromResponse debe usar src cuando el motor envia url', () => {
    component.mostrarIframeMotorPagosFromResponse(JSON.stringify({
      url: 'https://motordepagos.claro.com.pe/checkout'
    }));

    expect(component.mostrarIframeMotorPagos).toBeTrue();
    expect(sanitizerMock.bypassSecurityTrustResourceUrl).toHaveBeenCalledWith(
      'https://motordepagos.claro.com.pe/checkout'
    );
    expect(component.iframeMotorPagosUrl).toBe('https://motordepagos.claro.com.pe/checkout');
  });

  it('buildIniciarRequest debe usar tipoDocumentoEnc y numeroDocumentoEnc de session', () => {
    servicioCompartidoMock.tipoDocumentoEnc = '';
    servicioCompartidoMock.numeroDocumentoEnc = '';
    sessionStorage.setItem(Constantes.TIPO_DOCUMENTO_ENC, 'DNI_FROM_SESSION');
    sessionStorage.setItem(Constantes.NUMERO_DOCUMENTO_ENC, 'DOC_FROM_SESSION');

    const iniciarArg = component.buildIniciarRequest('82242535', 'TOKEN_MOTOR');

    expect(iniciarArg.tipoDocumento).toBe('DNI_FROM_SESSION');
    expect(iniciarArg.nroDocumento).toBe('DOC_FROM_SESSION');
    expect(iniciarArg.portalNroOrden).toBe('82242535');
    expect(iniciarArg.tokenMotor).toBe('TOKEN_MOTOR');
    expect(iniciarArg.tipoLogeo).toBeUndefined();
    expect(iniciarArg.canal).toBeUndefined();
    expect(iniciarArg.productos).toBeUndefined();
    expect(Object.keys(iniciarArg).sort()).toEqual([
      'codOperacion',
      'codigoPortal',
      'customerId',
      'detalleOrden',
      'listaOpcional',
      'medioPago',
      'montoTotal',
      'nroDocumento',
      'ordenAdicionalesPago',
      'portalNroOrden',
      'tipoCompra',
      'tipoDocumento',
      'tipoFlujo',
      'tipoMoneda',
      'tokenMotor'
    ].sort());
  });

  it('cerrarIframeMotorPagos debe abortar el flujo y no navegar si llega un callback posterior', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA, '{"ok":true}');
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, '{"orden":"1"}');
    sessionStorage.setItem('SERVICIO_COMPARTIDO_DATA', '{"msisdn":"1"}');
    localStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, JSON.stringify({ status: 'ok', nroOrden: 'ORD1' }));
    component.mostrarIframeMotorPagos = true;
    component.iframeMotorPagosUrl = 'https://motor.test/pago';

    component.escucharResultadoMotorPagos();
    component.cerrarIframeMotorPagos();

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA)).toBeNull();
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION)).toBeNull();
    expect(sessionStorage.getItem('SERVICIO_COMPARTIDO_DATA')).toBeNull();

    window.dispatchEvent(new StorageEvent('storage', {
      key: Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      newValue: JSON.stringify({ status: 'ok', nroOrden: 'ORD1' })
    }));

    expect(routerMock.navigate).not.toHaveBeenCalled();
    component.ngOnDestroy();
  });

  it('debe abrir el recibo cuando el iframe muestra el JSON del callback', () => {
    component.mostrarIframeMotorPagos = true;
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    iframe.contentDocument.body.textContent = JSON.stringify({
      responseAudit: { idTransaccion: 'TX-1', codigoRespuesta: '0', mensajeRespuesta: 'Operacion exitosa' },
      responseData: {
        respuestaPasarela: { code: '000' },
        respuestaNotificacion: JSON.stringify({ numeroOperacion: '9019670' })
      }
    });

    component.alCargarIframeMotorPagos({ target: iframe } as any);

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
    const stored = JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT));
    expect(stored.respuestaMotor.responseAudit.codigoRespuesta).toBe('0');
    expect(stored.nroOrden).toBe('9019670');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], jasmine.objectContaining({
      queryParams: jasmine.objectContaining({
        nroOrden: '9019670',
        codigo: '0',
        idTransaccion: 'TX-1'
      }),
      replaceUrl: true
    }));
    document.body.removeChild(iframe);
  });

  it('debe abrir la vista de error cuando el iframe muestra un callback fallido', () => {
    component.mostrarIframeMotorPagos = true;
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    iframe.contentDocument.body.textContent = JSON.stringify({
      responseAudit: {
        idTransaccion: '58ff8c29-1fd1-4153-a9a4-b6ebf080b079',
        codigoRespuesta: '-3',
        mensajeRespuesta: 'Error inesperado: null'
      },
      responseData: {
        respuestaPasarela: null,
        respuestaNotificacion: null
      }
    });

    component.alCargarIframeMotorPagos({ target: iframe } as any);

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT)).toBeNull();
    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      buttonMessage: 'Entendido',
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE
    }));
    expect(routerMock.navigate).not.toHaveBeenCalled();
    document.body.removeChild(iframe);
  });

  it('debe quedarse en confirmar compra cuando el callback dice codigo 0 pero anula el pago', () => {
    component.mostrarIframeMotorPagos = true;
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    iframe.contentDocument.body.textContent = JSON.stringify({
      responseAudit: {
        idTransaccion: '9da7dd31-df9d-45f7-b666-469f2213dc69',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Error en el proceso de pago 100526936 - Anular Pago.'
      },
      responseData: {
        respuestaPasarela: null,
        respuestaNotificacion: null
      }
    });

    component.alCargarIframeMotorPagos({ target: iframe } as any);

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: '',
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
      buttonMessage: 'Entendido',
      mainButtonBehavior: ButtonBehavior.SimplyClose
    }));
    document.body.removeChild(iframe);
  });

  it('debe cerrar la pasarela y quedarse en confirmar compra cuando Izipay dice exitosa y el motor anula', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify({ numeroOrden: '1' }));
    motorPagosGatewayMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: '236f1616-42a8-4205-bba1-c1f2795cdc0b',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Error en el proceso de pago 10052722 - 6. Anular Pago.'
      },
      responseData: { respuestaPasarela: null, respuestaNotificacion: null }
    }));
    component.mostrarIframeMotorPagos = true;
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    iframe.contentDocument.body.textContent = 'Procesando pago... Operación exitosa';

    component.alCargarIframeMotorPagos({ target: iframe } as any);

    expect(motorPagosGatewayMock.callbackPago).toHaveBeenCalled();
    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: '',
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
      buttonMessage: 'Entendido',
      mainButtonBehavior: ButtonBehavior.SimplyClose
    }));
    document.body.removeChild(iframe);
  });

  it('debe abrir el resumen cuando Izipay dice exitosa y el motor confirma la compra', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, JSON.stringify({ numeroOrden: '1' }));
    motorPagosGatewayMock.callbackPago.and.returnValue(of({
      responseAudit: {
        idTransaccion: 'TX-OK',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Operacion Exitosa'
      },
      responseData: {
        respuestaPasarela: { code: '000', message: 'Aprobado' },
        respuestaNotificacion: JSON.stringify({ numeroOperacion: '9019001' })
      }
    }));
    component.mostrarIframeMotorPagos = true;
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    iframe.contentDocument.body.textContent = 'Procesando pago... Operación exitosa';

    component.alCargarIframeMotorPagos({ target: iframe } as any);

    expect(routerMock.navigate).toHaveBeenCalledWith(['/confirma'], jasmine.objectContaining({
      queryParams: jasmine.objectContaining({ nroOrden: '9019001', codigo: '0' }),
      replaceUrl: true
    }));
    document.body.removeChild(iframe);
  });

  it('debe destruir el webview cuando el motor envia MP_CLOSE directo o anidado', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA, '{"ok":true}');

    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, '{"orden":"1"}');

    component.mostrarIframeMotorPagos = true;
    component.iframeMotorPagosUrl = 'https://motor.test/pago';

    (component as any).escucharCierreModalMotorPagos();

    // Formato directo
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          tipo: 'MP_CLOSE',
          motivo: 'usuario'
        }
      })
    );

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION)).toBeNull();

    // Restablecer el estado para probar el formato real del backend
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION, '{"orden":"2"}');

    component.mostrarIframeMotorPagos = true;
    component.iframeMotorPagosUrl = 'https://motor.test/pago';

    // Formato anidado enviado por el nuevo Motor
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          evento: {
            origin: 'MOTOR_PAGOS',
            tipo: 'MP_CLOSE',
            motivo: 'CANCEL',
            pasarela: 'IZIPAY',
            nroOrden: '10052890'
          },
          notificadoAlContenedor: true,
          redirigira:
            'https://172.20.208.40/comprasclaro/'
        }
      })
    );

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION)).toBeNull();

    component.ngOnDestroy();
  });

  it('escucharResultadoMotorPagos debe navegar a callback-pago cuando el usuario no abortó', () => {
    component.escucharResultadoMotorPagos();

    window.dispatchEvent(new StorageEvent('storage', {
      key: Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      newValue: JSON.stringify({
        status: 'ok',
        nroOrden: 'ORD9',
        idTransaccion: 'TX9',
        token: 'TOK-OK'
      })
    }));

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/confirma'],
      jasmine.objectContaining({
        queryParams: { nroOrden: 'ORD9', idTransaccion: 'TX9', token: 'TOK-OK' },
        replaceUrl: true
      })
    );
    expect(JSON.parse(sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT)).nroOrden).toBe('ORD9');
    component.ngOnDestroy();
  });

  it('debe cerrar el webview y mostrar error cuando el iframe reporta MOTOR_PAGOS_CALLBACK fallido', () => {
    component.mostrarIframeMotorPagos = true;
    (component as any).escucharCierreModalMotorPagos();

    window.dispatchEvent(new MessageEvent('message', {
      data: {
        type: 'MOTOR_PAGOS_CALLBACK',
        resultado: {
          status: 'error',
          codigo: '-3',
          mensaje: 'Error inesperado: null',
          idTransaccion: 'eb7b7ccc-ae49-4120-a47a-82bb9be8a2e7'
        }
      }
    }));

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
    component.ngOnDestroy();
  });

  it('hacerCompraTC debe abrir popup de error cuando regInicioTransaccionPagoTC devuelve idRespuesta != 0 o falla', fakeAsync(() => {
    servicioPagoMock.regInicioTransaccionPagoTC.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '1' }
      })
    });

    component.hacerCompraTC();
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();

    servicioPagoMock.regInicioTransaccionPagoTC.and.returnValue({
      toPromise: () => Promise.reject({ status: 500 })
    });
    component.hacerCompraTC();
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
  }));

  it('otrasCompras debe navegar a constancia cuando pagarProductoCompra responde exitosamente', fakeAsync(() => {
    pagarProductoCompraServiceMock.pagarProductoCompra.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '0' },
        numeroOperacion: 'OP1'
      })
    });

    component.otrasCompras(false);
    tick();
    tick(2000);

    expect(servicioCompartidoExitoMock.actualizarDatos).toHaveBeenCalled();
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/confirma', { skipLocationChange: true });
    expect(component.enProceso).toBeTrue();
  }));

  it('otrasCompras debe mostrar popups especiales para roaming 17 y 18, y popup genérico en errores', fakeAsync(() => {
    pagarProductoCompraServiceMock.pagarProductoCompra.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '17' }
      })
    });

    component.otrasCompras(false);
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      title: Constantes.WPSMensajeError.value.ROAMING_TITULO_PAQUETE_VIGENTE
    }));

    pagarProductoCompraServiceMock.pagarProductoCompra.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '18' }
      })
    });
    component.otrasCompras(false);
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      title: Constantes.WPSMensajeError.value.mensaje7
    }));

    spyOn(component, 'abrirUps');
    pagarProductoCompraServiceMock.pagarProductoCompra.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: { idRespuesta: '99', mensaje: 'otro' }
      })
    });
    component.otrasCompras(false);
    tick();
    expect(component.abrirUps).toHaveBeenCalled();

    pagarProductoCompraServiceMock.pagarProductoCompra.and.returnValue({
      toPromise: () => Promise.reject({ status: 500 })
    });
    component.otrasCompras(false);
    tick();
    expect(component.abrirUps).toHaveBeenCalled();
  }));

  it('currentLineIsInWhitelist debe responder según whitelistConfig', () => {
    wcmServiceMock.whitelistConfig[Constantes.MOTOR_PAGOS_WHITELIST_NODE_ORDER] = {
      [Constantes.MOTOR_PAGOS_WHITELIST_NODE_NAME]: {
        state: Constantes.MOTOR_PAGOS_CONSTANTS.MOTORPAGOS_SWITCH_ENABLED
      }
    };

    expect(component.currentLineIsInWhitelist(
      Constantes.MOTOR_PAGOS_WHITELIST_NODE_ORDER,
      Constantes.MOTOR_PAGOS_WHITELIST_NODE_NAME
    )).toBeTrue();

    wcmServiceMock.whitelistConfig = {};
    expect(component.currentLineIsInWhitelist(
      Constantes.MOTOR_PAGOS_WHITELIST_NODE_ORDER,
      Constantes.MOTOR_PAGOS_WHITELIST_NODE_NAME
    )).toBeFalse();
  });

  it('getrequestConfirmarAdelanto debe construir request con datos del servicio compartido', () => {
    sessionStorage.setItem('canal', '8');
    const request = component.getrequestConfirmarAdelanto('ADEL1');

    expect(request.idProductoDeCompra).toBe('ADEL1');
    expect(request.canalTemporal).toBe('8');
    expect(request.numeroLinea).toBe('51966789703');
    expect(request.emailNotificacion).toBe('test@correo.com');
    expect(request.tmCode).toBe('TM01');
    expect(request.prepagoCode).toBe('PP01');
    expect(request.idSesion).toBe('SESSION001');
  });

  it('confirmarAdelanto debe navegar a confirma cuando respuesta es exitosa y mostrar popup en error', fakeAsync(() => {
    confirmarAdelantoServiceMock.confirmarAdelanto.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: {
          idRespuesta: 0,
          mensaje: 'OK'
        }
      })
    });

    component.confirmarAdelanto('ADEL1');
    tick();
    tick(3000);

    expect(servicioCompartidoExitoMock.actualizarDatos).toHaveBeenCalled();
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/confirma', { skipLocationChange: true });

    confirmarAdelantoServiceMock.confirmarAdelanto.and.returnValue({
      toPromise: () => Promise.resolve({
        defaultServiceResponse: {
          idRespuesta: 1,
          mensaje: 'ERR'
        }
      })
    });
    component.confirmarAdelanto('ADEL1');
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();

    confirmarAdelantoServiceMock.confirmarAdelanto.and.returnValue({
      toPromise: () => Promise.reject({ status: 500 })
    });
    component.confirmarAdelanto('ADEL1');
    tick();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
  }));

  it('checkPlaceHolder, cerrarPopUp y enviarSMSToken deben ejecutar sus acciones', () => {
    component.placeHolder = 'Ingresa código temporal';
    component.checkPlaceHolder();
    expect(component.placeHolder).toBeNull();
    expect(dataLayerMock.gtm_event_cargoRecibo).toHaveBeenCalledWith('compras_confirmacion_pago_click', 'ingrese codigo temporal');

    component.checkPlaceHolder();
    expect(component.placeHolder).toBe('Ingresa código temporal');

    component.shouldGoBackToCategoriesAfterClosingPopup = true;
    component.showPopup = true;
    component.cerrarPopUp(false);
    expect(component.showPopup).toBeFalse();
    expect(popupServiceMock.changeMessage).toHaveBeenCalledWith('go_back');

    component.textoForm.controls.telephone.setValue('123456');
    component.enviarSMSToken();
    expect(methodsServiceMock.enviarSMSToken).toHaveBeenCalled();
    expect(dataLayerMock.gtm_event_cargoRecibo).toHaveBeenCalledWith('compras_confirmacion_pago_click', 'intentelo nuevamente');
  });

  it('comprarAutenticadoNoTC y validarTokenxSMS deben delegar según estado y validez', () => {
    spyOn(component, 'confirmarAdelanto');
    spyOn(component, 'comprar');
    component.isProductPrestame = true;

    component.comprarAutenticadoNoTC();
    expect(component.confirmarAdelanto).toHaveBeenCalledWith('1001');

    component.isProductPrestame = false;
    component.comprarAutenticadoNoTC();
    expect(component.comprar).toHaveBeenCalled();

    component.textoForm.controls.telephone.setValue('123456');
    enviarTokenServiceMock.validarTokenxSMS.and.returnValue(of(true));
    component.validarTokenxSMS();
    expect(enviarTokenServiceMock.validarTokenxSMS).toHaveBeenCalledWith('123456');

    enviarTokenServiceMock.validarTokenxSMS.and.returnValue(of(false));
    component.validarTokenxSMS();
    expect(component.textoForm.controls.telephone.errors).toEqual({ incorrect: true });
  });

  it('mostrarIframeMotorPagosFromResponse debe manejar error funcional con codigo distinto de cero', () => {
    component.mostrarLoading = true;
    component.mostrarIframeMotorPagos = true;
    component.iframeMotorPagosUrl = 'https://motor.test/anterior';

    component.mostrarIframeMotorPagosFromResponse(JSON.stringify({
      responseAudit: {
        idTransaccion: 'TX-ERROR-1',
        codigoRespuesta: '6',
        mensajeRespuesta: 'Error al registrar orden'
      },
      responseData: {
        portalNroOrden: 'ORD-ERROR-1',
        codigoPasarela: '1',
        flujo: 'Compra de Paquetes y Recargas',
        pasoFallido: 'INICIAR_PAGO_ORQ'
      }
    }));

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
    expect(component.mostrarLoading).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(
      jasmine.objectContaining({
        content: 'Ocurrió un error inesperado. Por favor, inténtalo nuevamente.',
        title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
        buttonMessage: 'Entendido',
        mainButtonBehavior: ButtonBehavior.SimplyClose
      })
    );
    expect(logSPMock.registrarLogSP).toHaveBeenCalled();
  });

  it('mostrarIframeMotorPagosFromResponse debe tratar codigo vacio como error funcional', () => {
    component.mostrarIframeMotorPagosFromResponse(JSON.stringify({
      responseAudit: {
        codigoRespuesta: '   ',
        mensajeRespuesta: 'Respuesta sin código'
      },
      responseData: null
    }));

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
    expect(sanitizerMock.bypassSecurityTrustResourceUrl).not.toHaveBeenCalled();
  });

  it('mostrarIframeMotorPagosFromResponse debe tratar codigo no numerico como error funcional', () => {
    component.mostrarIframeMotorPagosFromResponse(JSON.stringify({
      responseAudit: {
        codigoRespuesta: 'ERROR',
        mensajeRespuesta: 'Código no numérico'
      }
    }));

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalled();
  });

  it('mostrarIframeMotorPagosFromResponse debe abrir HTML cuando codigo de auditoria es cero', () => {
    component.mostrarIframeMotorPagosFromResponse(JSON.stringify({
      responseAudit: {
        codigoRespuesta: '0'
      },
      html: '<html><body>Checkout válido</body></html>'
    }));

    expect(component.mostrarIframeMotorPagos).toBeTrue();
    expect(
      sessionStorage.getItem(Constantes.MOTOR_PAGOS_IFRAME_HTML)
    ).toBe('<html><body>Checkout válido</body></html>');
    expect(sanitizerMock.bypassSecurityTrustResourceUrl).toHaveBeenCalled();
  });

  it('mostrarIframeMotorPagosFromResponse debe aceptar iframeUrl, formUrl y checkoutUrl', () => {
    const casos = [
      { iframeUrl: 'https://motor.test/iframe' },
      { formUrl: 'https://motor.test/form' },
      { checkoutUrl: 'https://motor.test/checkout' }
    ];

    casos.forEach((caso: any) => {
      sanitizerMock.bypassSecurityTrustResourceUrl.calls.reset();
      component.mostrarIframeMotorPagosFromResponse(JSON.stringify(caso));

      expect(component.mostrarIframeMotorPagos).toBeTrue();
      expect(
        sanitizerMock.bypassSecurityTrustResourceUrl
      ).toHaveBeenCalledWith(
        caso.iframeUrl || caso.formUrl || caso.checkoutUrl
      );

      component.cerrarIframeMotorPagos();
    });
  });

  it('normalizarCuerpoCallback debe aceptar string, wrapper y rechazar estructura desconocida', () => {
    const respuesta = {
      responseAudit: {
        codigoRespuesta: '0'
      },
      responseData: {
        respuestaPasarela: { code: '000' }
      }
    };

    expect(
      (component as any).normalizarCuerpoCallback(JSON.stringify(respuesta))
    ).toEqual(respuesta);

    expect(
      (component as any).normalizarCuerpoCallback({ respuestaMotor: respuesta })
    ).toEqual(respuesta);

    expect(
      (component as any).normalizarCuerpoCallback({ valor: 'desconocido' })
    ).toBeNull();

    expect(
      (component as any).normalizarCuerpoCallback('')
    ).toBeNull();
  });

  it('respuestaListaParaCerrar debe aceptar datos o mensajes de error y rechazar respuesta pendiente', () => {
    expect(
      (component as any).respuestaListaParaCerrar({
        responseAudit: { mensajeRespuesta: 'Procesando' },
        responseData: {
          respuestaPasarela: { code: '000' },
          respuestaNotificacion: null
        }
      })
    ).toBeTrue();

    expect(
      (component as any).respuestaListaParaCerrar({
        responseAudit: { mensajeRespuesta: 'Pago rechazado' },
        responseData: null
      })
    ).toBeTrue();

    expect(
      (component as any).respuestaListaParaCerrar({
        responseAudit: { mensajeRespuesta: 'Procesando' },
        responseData: {
          respuestaPasarela: null,
          respuestaNotificacion: null
        }
      })
    ).toBeFalse();
  });

  it('extraerRespuestaMotorDesdeTexto debe extraer JSON rodeado de texto y rechazar texto sin JSON', () => {
    const respuesta = {
      responseAudit: {
        codigoRespuesta: '0'
      },
      responseData: {
        respuestaPasarela: { code: '000' }
      }
    };

    expect(
      (component as any).extraerRespuestaMotorDesdeTexto(
        'Inicio ' + JSON.stringify(respuesta) + ' Fin'
      )
    ).toEqual(respuesta);

    expect(
      (component as any).extraerRespuestaMotorDesdeTexto('sin respuesta JSON')
    ).toBeNull();
  });

  it('parsearRespuestaMotor debe aceptar wrapper y rechazar JSON invalido', () => {
    const respuesta = {
      responseAudit: {
        codigoRespuesta: '0'
      }
    };

    expect(
      (component as any).parsearRespuestaMotor(JSON.stringify({
        respuestaMotor: respuesta
      }))
    ).toEqual(respuesta);

    expect(
      (component as any).parsearRespuestaMotor('{json-invalido')
    ).toBeNull();

    expect(
      (component as any).parsearRespuestaMotor(JSON.stringify({ valor: 'x' }))
    ).toBeNull();
  });

  it('esFalloRespuestaMotor debe identificar codigo, mensaje y ausencia de datos', () => {
    const datos = {
      respuestaPasarela: { code: '000' },
      respuestaNotificacion: '{}'
    };

    expect(
      (component as any).esFalloRespuestaMotor('0', 'Operacion exitosa', datos)
    ).toBeFalse();

    expect(
      (component as any).esFalloRespuestaMotor('', 'Operacion exitosa', datos)
    ).toBeTrue();

    expect(
      (component as any).esFalloRespuestaMotor('0', 'Error procesando pago', datos)
    ).toBeTrue();

    expect(
      (component as any).esFalloRespuestaMotor('0', 'Operacion exitosa', null)
    ).toBeTrue();
  });

  it('esErrorCodigoMotor debe identificar valores vacios, no numericos y exitosos', () => {
    expect((component as any).esErrorCodigoMotor(null)).toBeTrue();
    expect((component as any).esErrorCodigoMotor('')).toBeTrue();
    expect((component as any).esErrorCodigoMotor('ERROR')).toBeTrue();
    expect((component as any).esErrorCodigoMotor('6')).toBeTrue();
    expect((component as any).esErrorCodigoMotor('0')).toBeFalse();
  });

  it('leerEventoMotor debe reconocer evento directo, data, evento y rechazar valores invalidos', () => {
    expect(
      (component as any).leerEventoMotor({
        data: { tipo: 'MP_CLOSE' }
      } as MessageEvent)
    ).toEqual({ tipo: 'MP_CLOSE' });

    expect(
      (component as any).leerEventoMotor({
        data: { data: { type: 'MOTOR_PAGOS_CLOSE_MODAL' } }
      } as MessageEvent)
    ).toEqual({ type: 'MOTOR_PAGOS_CLOSE_MODAL' });

    expect(
      (component as any).leerEventoMotor({
        data: JSON.stringify({ evento: { tipo: 'MP_CLOSE', motivo: 'CANCEL' } })
      } as MessageEvent)
    ).toEqual({ tipo: 'MP_CLOSE', motivo: 'CANCEL' });

    expect(
      (component as any).leerEventoMotor({ data: '{invalido' } as MessageEvent)
    ).toBeNull();

    expect(
      (component as any).leerEventoMotor({ data: 123 } as MessageEvent)
    ).toBeNull();

    expect(
      (component as any).leerEventoMotor({ data: {} } as MessageEvent)
    ).toBeNull();
  });

  it('listener de mensajes debe ocultar iframe con MOTOR_PAGOS_CLOSE_MODAL', () => {
    component.mostrarIframeMotorPagos = true;
    component.iframeMotorPagosUrl = 'https://motor.test/pago';
    (component as any).escucharCierreModalMotorPagos();

    window.dispatchEvent(new MessageEvent('message', {
      data: {
        type: 'MOTOR_PAGOS_CLOSE_MODAL'
      }
    }));

    expect(component.mostrarIframeMotorPagos).toBeFalse();
    expect(component.iframeMotorPagosUrl).toBe('');
  });

  it('storage listener debe ignorar otra clave, valor vacio y JSON invalido', () => {
    component.escucharResultadoMotorPagos();

    window.dispatchEvent(new StorageEvent('storage', {
      key: 'OTRA_CLAVE',
      newValue: JSON.stringify({ status: 'ok' })
    }));

    window.dispatchEvent(new StorageEvent('storage', {
      key: Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      newValue: null
    }));

    window.dispatchEvent(new StorageEvent('storage', {
      key: Constantes.MOTOR_PAGOS_CALLBACK_RESULT,
      newValue: '{json-invalido'
    }));

    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('aplicarResultadoCallbackMotor debe ignorar resultado nulo y resultado duplicado', () => {
    (component as any).aplicarResultadoCallbackMotor(null);
    expect(routerMock.navigate).not.toHaveBeenCalled();

    (component as any).aplicarResultadoCallbackMotor({
      status: 'ok',
      nroOrden: 'ORD-PRIMERO'
    });

    (component as any).aplicarResultadoCallbackMotor({
      status: 'ok',
      nroOrden: 'ORD-SEGUNDO'
    });

    expect(routerMock.navigate).toHaveBeenCalledTimes(1);
    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/confirma'],
      jasmine.objectContaining({
        queryParams: { nroOrden: 'ORD-PRIMERO' },
        replaceUrl: true
      })
    );
  });

  it('consultarResultadoMotorPagos debe ignorar ausencia de request y JSON invalido', () => {
    (component as any).consultarResultadoMotorPagos();
    expect(motorPagosGatewayMock.callbackPago).not.toHaveBeenCalled();

    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION,
      '{json-invalido'
    );

    (component as any).motorPagosConsultaEn = 0;
    (component as any).consultarResultadoMotorPagos();
    expect(motorPagosGatewayMock.callbackPago).not.toHaveBeenCalled();
  });

  it('buildMotorPagosFrameUrl debe normalizar index.html y conservar comprasclaro', () => {
    const url = (component as any).buildMotorPagosFrameUrl();

    expect(url).toContain('assets/motorpagos/form-frame.html');
    expect(url.indexOf('index.html')).toBe(-1);
  });

  it('buildDetalleOrden debe usar fallbacks y valores vacios', () => {
    component.seleccionData.productoSeleccionado = {
      lblNombre: 'Producto por label',
      precioMoneda: null
    };
    servicioCompartidoMock.msisdn = '';

    const detalle = (component as any).buildDetalleOrden();

    expect(detalle.length).toBe(1);
    expect(detalle[0].prodCodigo).toBe('');
    expect(detalle[0].prodDesc).toBe('Producto por label');
    expect(detalle[0].monto).toBe('');
    expect(detalle[0].codServicio).toBe('');
  });

  it('getMotorPagosReturnUrl debe usar callback existente y recalcular cuando esta vacio', () => {
    goMock.callbackUrl = '  https://callback.test/existente  ';
    expect((component as any).getMotorPagosReturnUrl()).toBe(
      'https://callback.test/existente'
    );

    goMock.callbackUrl = '';
    goMock.savePortalComprasMotorPagosCallbackUrl.calls.reset();
    expect((component as any).getMotorPagosReturnUrl()).toBe(
      'https://callback.test/portal'
    );
    expect(goMock.savePortalComprasMotorPagosCallbackUrl).toHaveBeenCalled();
  });

  it('getFechaCompraMotorPagos debe priorizar producto y luego medio', () => {
    component.seleccionData.productoSeleccionado.fechaCompra = '2026-10-14 10:00:00.0';
    component.seleccionData.metodoSeleccionada.fechaCompra = '2026-10-13 10:00:00.0';

    expect((component as any).getFechaCompraMotorPagos()).toBe(
      '2026-10-14 10:00:00.0'
    );

    delete component.seleccionData.productoSeleccionado.fechaCompra;
    expect((component as any).getFechaCompraMotorPagos()).toBe(
      '2026-10-13 10:00:00.0'
    );
  });

  it('completarDatosExitoMotorPagos debe conservar datos existentes', () => {
    servicioCompartidoExitoMock.nombreProd = 'Nombre existente';
    servicioCompartidoExitoMock.nombreCat = 'Categoria existente';
    servicioCompartidoExitoMock.emailNotificacion = 'existente@correo.com';
    servicioCompartidoExitoMock.numeroOperacion = 'ORD-EXISTENTE';
    servicioCompartidoExitoMock.fechaCompra = '2026-10-01';
    servicioCompartidoExitoMock.fecVigProd = '2026-10-31';
    servicioCompartidoExitoMock.metodoPago = 'Metodo existente';
    servicioCompartidoExitoMock.valorVenta = '9.00';

    (component as any).completarDatosExitoMotorPagos('ORD-NUEVO');

    expect(servicioCompartidoExitoMock.nombreProd).toBe('Nombre existente');
    expect(servicioCompartidoExitoMock.numeroOperacion).toBe('ORD-EXISTENTE');
    expect(servicioCompartidoExitoMock.valorVenta).toBe('9.00');
  });

  it('buildDetalleOrden debe repetir customerId del payload principal', () => {
    const iniciarRequest = component.buildIniciarRequest('ORD-CUSTOMER', 'TOKEN');

    expect(iniciarRequest.customerId).toBe('COD001');
    expect(iniciarRequest.detalleOrden.length).toBe(1);
    expect(iniciarRequest.detalleOrden[0].customerId).toBe('COD001');
    expect(iniciarRequest.detalleOrden[0].customerId)
      .toBe(iniciarRequest.customerId);
  });

  it('buildDetalleOrden debe usar customerId vacio cuando codCliente no existe', () => {
    servicioCompartidoMock.codCliente = null;

    const detalle = (component as any).buildDetalleOrden();

    expect(detalle[0].customerId).toBe(Constantes.EMPTY_STRING);
  });

  it('obtenerRespuestaErrorIniciarMotorPagos debe aceptar objeto, texto JSON y valores vacios', () => {
    const responseError = {
      responseAudit: {
        codigoRespuesta: 'IDF1'
      }
    };

    expect(
      (component as any).obtenerRespuestaErrorIniciarMotorPagos({
        error: responseError
      })
    ).toBe(responseError);

    expect(
      (component as any).obtenerRespuestaErrorIniciarMotorPagos({
        error: JSON.stringify(responseError)
      })
    ).toEqual(responseError);

    expect(
      (component as any).obtenerRespuestaErrorIniciarMotorPagos(null)
    ).toBeNull();

    expect(
      (component as any).obtenerRespuestaErrorIniciarMotorPagos({})
    ).toBeNull();
  });

  it('obtenerRespuestaErrorIniciarMotorPagos debe registrar y devolver null para JSON invalido', () => {
    const resultado =
      (component as any).obtenerRespuestaErrorIniciarMotorPagos({
        error: '{json-invalido'
      });

    expect(resultado).toBeNull();
    expect(logSPMock.registrarLogSP).toHaveBeenCalledWith(
      'No se pudo parsear el error de /iniciar:',
      jasmine.anything()
    );
  });

  it('manejarErrorTecnicoIniciarMotorPagos debe procesar 401 con error funcional IDF1', () => {
    const loaderVisa = document.createElement('div');
    loaderVisa.id = 'loaderVisa';
    loaderVisa.style.display = 'block';
    document.body.appendChild(loaderVisa);

    const popupErrorData = {
      content: 'Error tecnico',
      mainButtonBehavior: ButtonBehavior.Reload,
      title: 'Error',
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    };

    (component as any).manejarErrorTecnicoIniciarMotorPagos(
      {
        status: 401,
        error: {
          responseAudit: {
            idTransaccion: 'TX-IDF1',
            codigoRespuesta: 'IDF1',
            mensajeRespuesta: 'Token invalido o expirado'
          },
          responseData: {
            portalNroOrden: '9019979',
            pasoFallido: 'VALIDAR_TOKEN'
          }
        }
      },
      popupErrorData
    );

    expect(loaderVisa.style.display).toBe('none');
    expect(component.mostrarLoading).toBeFalse();
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(
      jasmine.objectContaining({
        content: 'Ocurrió un error inesperado. Por favor, inténtalo nuevamente.',
        mainButtonBehavior: ButtonBehavior.SimplyClose
      })
    );

    document.body.removeChild(loaderVisa);
  });

  it('manejarErrorTecnicoIniciarMotorPagos debe usar popup tecnico sin responseAudit', () => {
    const popupErrorData = {
      content: 'Error tecnico',
      mainButtonBehavior: ButtonBehavior.Reload,
      title: 'Error',
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    };

    (component as any).manejarErrorTecnicoIniciarMotorPagos(
      { status: 503, error: null },
      popupErrorData
    );

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(popupErrorData);
    expect(component.mostrarLoading).toBeFalse();
  });

  it('completarImportesExitoMotorPagos debe calcular valorVenta e igv para importe con coma', () => {
    const exito: any = {};
    const producto = {
      precioMoneda: '11,80'
    };

    (component as any).completarImportesExitoMotorPagos(
      exito,
      producto
    );

    expect(exito.valorVenta).toBe('10.00');
    expect(exito.igv).toBe('1.80');
  });

  it('completarImportesExitoMotorPagos debe conservar importe existente e ignorar valores invalidos', () => {
    const exitoExistente: any = {
      valorVenta: '8.47',
      igv: '1.53'
    };

    (component as any).completarImportesExitoMotorPagos(
      exitoExistente,
      { precioMoneda: '20.00' }
    );

    expect(exitoExistente.valorVenta).toBe('8.47');
    expect(exitoExistente.igv).toBe('1.53');

    const exitoSinImporte: any = {};

    (component as any).completarImportesExitoMotorPagos(
      exitoSinImporte,
      { precioMoneda: '' }
    );

    expect(exitoSinImporte.valorVenta).toBeUndefined();

    (component as any).completarImportesExitoMotorPagos(
      exitoSinImporte,
      { precioMoneda: 'NO-NUMERICO' }
    );

    expect(exitoSinImporte.valorVenta).toBeUndefined();
  });

  it('getFechaCompraMotorPagos debe generar fecha actual cuando no existen fechas configuradas', () => {
    delete component.seleccionData.productoSeleccionado.fechaCompra;
    delete component.seleccionData.metodoSeleccionada.fechaCompra;

    const fecha = (component as any).getFechaCompraMotorPagos();

    expect(fecha).toMatch(/^\d{4}-\d{2}-\d{2} 00:00:00\.0$/);
  });

  it('getCategoriaMotorPagos debe priorizar parametro y usar vacio sin producto o categoria', () => {
    expect(
      (component as any).getCategoriaMotorPagos('99')
    ).toBe('99');

    component.seleccionData = null;

    expect(
      (component as any).getCategoriaMotorPagos()
    ).toBe(Constantes.EMPTY_STRING);

    component.seleccionData = {
      productoSeleccionado: {}
    };

    expect(
      (component as any).getCategoriaMotorPagos()
    ).toBe(Constantes.EMPTY_STRING);
  });

  it('extraerRespuestaMotorDesdeTexto debe aceptar JSON directo y devolver null para texto vacio', () => {
    const respuesta = {
      responseAudit: {
        codigoRespuesta: '0'
      }
    };

    expect(
      (component as any).extraerRespuestaMotorDesdeTexto(
        JSON.stringify(respuesta)
      )
    ).toEqual(respuesta);

    expect(
      (component as any).extraerRespuestaMotorDesdeTexto('   ')
    ).toBeNull();
  });

  it('leerContenidoIframeMotor debe devolver null sin iframe y leer nodo mp-callback', () => {
    expect(
      (component as any).leerContenidoIframeMotor(null)
    ).toBeNull();

    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);

    const script = iframe.contentDocument.createElement('script');
    script.id = 'mp-callback';
    script.textContent = JSON.stringify({
      responseAudit: {
        codigoRespuesta: '0'
      }
    });
    iframe.contentDocument.body.appendChild(script);

    const contenido =
      (component as any).leerContenidoIframeMotor(iframe);

    expect(contenido.text).toContain('codigoRespuesta');

    document.body.removeChild(iframe);
  });

  it('revisarIframesHijos debe ignorar iframe nulo y recorrer iframes hijos', () => {
    expect(() => {
      (component as any).revisarIframesHijos(null, 0);
    }).not.toThrow();

    const padre = document.createElement('iframe');
    document.body.appendChild(padre);
    const hijo = padre.contentDocument.createElement('iframe');
    padre.contentDocument.body.appendChild(hijo);
    spyOn<any>(component, 'intentarInterceptarCallbackIframe');

    (component as any).revisarIframesHijos(padre, 1);

    expect(
      (component as any).intentarInterceptarCallbackIframe
    ).toHaveBeenCalledWith(hijo, 2);

    document.body.removeChild(padre);
  });
});
