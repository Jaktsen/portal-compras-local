import { SimpleChange, SimpleChanges } from '@angular/core';
import { fakeAsync, tick } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { MetodosPagoComponent } from './metodos-pago.component';
import { MethodsService } from 'src/app/services/methods.service';
import { WcmService } from 'src/app/services/wcm.service';
import { PopupService } from './../../services/popup.service';
import { GlobalObjectService } from './../../services/global-object.service';
import { EnviarTokenService } from 'src/app/services/enviar-token.service';
import { ServicioCompartidoService } from './../../core/services/servicio-compartido.service';
import { ObtenerMetodosPagoService } from './../../services/obtener-metodos-pago.service';
import { UiServiceService } from './../../services/ui-service.service';
import { DataLayerService } from '../../services/data-layer.service';
import { Constantes } from 'src/app/services/constants';
import { ButtonBehavior } from '../dialog/dialog.component';
import { environment } from './../../../environments/environment';

describe('MetodosPagoComponent', () => {
  let component: MetodosPagoComponent;
  let methodsMock: jasmine.SpyObj<MethodsService>;
  let wcmMock: any;
  let popupServiceMock: any;
  let goMock: any;
  let enviarTokenMock: any;
  let scMock: any;
  let ompMock: any;
  let uiServiceMock: any;
  let dataLayerMock: any;
  let resetSubject: Subject<string>;
  let jqueryAnimateSpy: jasmine.Spy;

  beforeEach(() => {
    resetSubject = new Subject<string>();

    methodsMock = jasmine.createSpyObj('MethodsService', [
      'esLineaPrepago',
      'isFlowPortalRecargas',
      'scroll',
      'isIFILTE',
      'isValidEmail',
      'requestTokenSMS',
      'convertTipoMetodoPagoAIndicador',
      'isWhitelistSwitchOn'
    ]);

    methodsMock.esLineaPrepago.and.returnValue(true);
    methodsMock.isFlowPortalRecargas.and.returnValue(false);
    methodsMock.isIFILTE.and.returnValue(false);
    methodsMock.isValidEmail.and.returnValue(true);
    methodsMock.requestTokenSMS.and.returnValue({
      mailCelEnvio: '51999999999',
      codigoSecreto: '',
      mail: '',
      contrasena: '',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678'
    });
    methodsMock.convertTipoMetodoPagoAIndicador.and.returnValue('4');
    methodsMock.isWhitelistSwitchOn.and.returnValue(false);

    wcmMock = {
      mensajeDegradaciones: null,
      loadDataIntoVariable: jasmine.createSpy('loadDataIntoVariable').and.returnValue(Promise.resolve()),
      getMensajeDegradacionesPaqueteInalambrico: jasmine.createSpy('getMensajeDegradacionesPaqueteInalambrico').and.returnValue({
        titulo1Error: 'Titulo1 Inalambrico',
        titulo2Error: 'Titulo2 Inalambrico',
        descripcionError: 'Descripcion Inalambrica'
      }),
      getMensajeDegradacionesFijo: jasmine.createSpy('getMensajeDegradacionesFijo').and.returnValue({
        titulo1Error: 'Titulo1 Fijo',
        titulo2Error: 'Titulo2 Fijo',
        descripcionError: 'Descripcion Fijo'
      }),
      getMensajeDegradacionesMovil: jasmine.createSpy('getMensajeDegradacionesMovil').and.returnValue({
        titulo1Error: 'Titulo1 Movil',
        titulo2Error: 'Titulo2 Movil',
        descripcionError: 'Descripcion Movil'
      })
    };

    popupServiceMock = {
      currentResetMetodosPagoMessage: resetSubject.asObservable(),
      changeMessage: jasmine.createSpy('changeMessage')
    };

    goMock = {
      sessionStorageRetrieve: jasmine.createSpy('sessionStorageRetrieve').and.returnValue('N'),
      goToLink: jasmine.createSpy('goToLink')
    };

    enviarTokenMock = {
      enviarTokenxSMS: jasmine.createSpy('enviarTokenxSMS').and.returnValue({
        toPromise: () => Promise.resolve({ defaultServiceResponse: { idRespuesta: 0 } })
      })
    };

    scMock = {
      autenticado: false,
      msisdn: '999999999',
      isRecargas: jasmine.createSpy('isRecargas').and.returnValue(false)
    };

    ompMock = {
      medioSeleccionado: null,
      getMetodosPagoProductoInformacionLink: jasmine.createSpy('getMetodosPagoProductoInformacionLink').and.returnValue('https://example.com/info')
    };

    uiServiceMock = {
      openPopup: jasmine.createSpy('openPopup')
    };

    dataLayerMock = {
      gtm_checkout_shipping: jasmine.createSpy('gtm_checkout_shipping'),
      gtm_Event_medio_pago: jasmine.createSpy('gtm_Event_medio_pago'),
      gtm_checkout_shipping_rec: jasmine.createSpy('gtm_checkout_shipping_rec'),
      gtm_Event_term: jasmine.createSpy('gtm_Event_term')
    };

    jqueryAnimateSpy = jasmine.createSpy('animate');
    (globalThis as any).$ = jasmine.createSpy('$').and.returnValue({ animate: jqueryAnimateSpy });

    component = new MetodosPagoComponent(
      methodsMock,
      wcmMock as WcmService,
      popupServiceMock as PopupService,
      goMock as GlobalObjectService,
      enviarTokenMock as EnviarTokenService,
      scMock as ServicioCompartidoService,
      ompMock as ObtenerMetodosPagoService,
      uiServiceMock as UiServiceService,
      dataLayerMock as DataLayerService
    );

    component.productoElegido = {
      nombreProducto: 'Producto Elegido',
      subtitulo: 'Subtitulo Roaming',
      vigencia: 'D',
      idMetodoPagoFav: '4',
      codTipoLinea: '1',
      fechaCompra: '2026-06-10 12:00:00',
      precioMoneda: '10',
      simboloMoneda: 'S/',
      cantidad: '10',
      unidadCantidad: 'MB',
      codigo: 'COD',
      lblCosto: 'S/10',
      idProductoDeCompra: '1001',
      dedicatoria: {
        nombre_destinatario: 'test@correo.com'
      }
    };
    component.listaMetodosPago = [];
    component.categoriaElegida = '1';
    component.creditoSaldo = '100';
    component.isDegradado = 'true';
    component.isRecarga = false;
  });

  function buildMetodoPago(overrides: any = {}) {
    const tipoMetodoPago = overrides.tipoMetodoPago || '3';
    return {
      tipoMetodoPago,
      estado: '1',
      nombre: 'Tarjeta de Crédito / Débito',
      response: {
        idMetodoPago: tipoMetodoPago,
        fechaVigencia: '2026-06-20 00:00:00',
        fechaCompra: '2026-06-10 00:00:00',
        precioMoneda: '10',
        simboloMoneda: 'S/',
        cantidad: '10',
        unidadCantidad: 'MB',
        nombre: 'Tarjeta de Crédito / Débito',
        codigo: tipoMetodoPago
      },
      medioClaroPuntos: {
        cantidad: '80'
      },
      medioPagarRecibo: {
        mensaje: 'Mensaje recibo'
      },
      ...overrides
    };
  }

  it('debe crearse correctamente y cargar srcIconStar', () => {
    expect(component).toBeTruthy();
    expect(component.srcIconStar).toBe(Constantes.iconStar);
  });

  it('resetearMetodoSeleccionado debe limpiar selección y restaurar borde si existe un elemento previo', () => {
    component.metodoPagoElegidoIndex = '3';
    component.confirmaData = { test: true };
    component.medioSeleccionado = { test: true };
    ompMock.medioSeleccionado = { test: true };
    const fakeElement: any = { style: { border: '' } };
    spyOn(document, 'getElementById').and.returnValue(fakeElement);

    component.resetearMetodoSeleccionado();

    expect(fakeElement.style.border).toBe('solid 1px rgba(33, 33, 33, 0.03)');
    expect(component.metodoPagoElegidoIndex).toBeUndefined();
    expect(component.confirmaData).toEqual({});
    expect(component.medioSeleccionado).toBeNull();
    expect(ompMock.medioSeleccionado).toBeNull();
  });

  it('mostrarMensajeMetodo debe configurar mensaje correcto y emitir quitarLoading false', () => {
    spyOn(component.quitarLoading, 'emit');

    component.mostrarMensajeMetodo('1');
    expect(component.favoritosMetodoErrorMensaje).toBe('Tus Claro Puntos son insuficientes');
    expect(component.isNotEnabledFavoritoMetodo).toBeTrue();

    component.mostrarMensajeMetodo('2');
    expect(component.favoritosMetodoErrorMensaje).toBe('Tu línea de crédito es insuficiente');

    component.mostrarMensajeMetodo('4');
    expect(component.favoritosMetodoErrorMensaje).toBe('Tu saldo de recarga es insuficiente');

    component.mostrarMensajeMetodo('9');
    expect(component.favoritosMetodoErrorMensaje).toBe('');
    expect(component.quitarLoading.emit).toHaveBeenCalledWith(false);
  });

  it('showDegradacionesPopup debe abrir popup para IFI-LTE categoría 50', () => {
    methodsMock.isIFILTE.and.returnValue(true);

    component.showDegradacionesPopup({ catvCodCategoria: '50' });

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: 'Descripcion Inalambrica',
      title: 'Titulo1 Inalambrico Titulo2 Inalambrico',
      buttonMessage: 'Entendido',
      mainButtonBehavior: ButtonBehavior.SimplyCloseAndResetProducts
    }));
    expect((globalThis as any).$).toHaveBeenCalled();
    expect(jqueryAnimateSpy).toHaveBeenCalled();
  });

  it('showDegradacionesPopup debe abrir popup para móvil cuando no es IFILTE', () => {
    methodsMock.isIFILTE.and.returnValue(false);

    component.showDegradacionesPopup({ catvCodCategoria: '1' });

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: 'Descripcion Movil',
      title: 'Titulo1 Movil Titulo2 Movil'
    }));
  });

  it('ngOnInit debe configurar flags, mensaje y reaccionar al reset de popup', () => {
    spyOn(component, 'resetearMetodoSeleccionado');
    const paso3 = { id: 'paso_3_prod' } as any;
    spyOn(document, 'getElementById').and.returnValue(paso3);
    methodsMock.esLineaPrepago.and.returnValue(true);
    methodsMock.isFlowPortalRecargas.and.returnValue(false);

    component.ngOnInit();

    expect(component.autenticado).toBeFalse();
    expect(component.esLineaPrepago).toBeTrue();
    expect(component.portalRecargasFlag).toBeFalse();
    expect(component.mensajeRevisarCondiciones).toBe('Revisa las condiciones de los paquetes aquí');
    expect(methodsMock.scroll).toHaveBeenCalledWith(paso3);

    resetSubject.next('reset_metodo');
    expect(component.resetearMetodoSeleccionado).toHaveBeenCalled();
  });

  it('ngOnInit debe auto seleccionar método favorito/recarga cuando tipoSeccionIdMetodo tiene elemento habilitado', fakeAsync(() => {
    spyOn(component, 'seleccionarMedio');
    spyOn(document, 'getElementById').and.returnValue({} as any);
    component.tipoSeccionIdMetodo = { tipoSec: 'favoritos', idMetodo: '2' };
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '2', estado: '1' })];

    component.ngOnInit();
    tick(1001);

    expect(component.seleccionarMedio).toHaveBeenCalled();
  }));

  it('ngOnChanges debe cargar mensaje de degradaciones y mostrar popup cuando isDegradado es false', async () => {
    spyOn(component, 'showDegradacionesPopup');
    component.isDegradado = 'false';
    const producto = { catvCodCategoria: '1' } as any;
    const changes: SimpleChanges = {
      listaMetodosPago: new SimpleChange([], [], false),
      idRespuesta: new SimpleChange(null, '0', false),
      productoElegido: new SimpleChange(null, producto, false)
    };

    await component.ngOnChanges(changes);

    expect(wcmMock.loadDataIntoVariable).toHaveBeenCalledWith(
      environment.wcmResources.mensajeDegradacionesURL,
      'mensajeDegradaciones'
    );
    expect(component.showDegradacionesPopup).toHaveBeenCalledWith(producto);
  });

  it('ngOnChanges debe ocultar metodosPago y autoseleccionar medio para productos pontis', async () => {
    spyOn(component, 'seleccionarMedio');
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '4' })];
    const producto = { catvCodCategoria: Constantes.WPSCategoriasDeCompra.pontis } as any;
    const changes: SimpleChanges = {
      listaMetodosPago: new SimpleChange([], component.listaMetodosPago, false),
      idRespuesta: new SimpleChange(null, '0', false),
      productoElegido: new SimpleChange(null, producto, false)
    };

    await component.ngOnChanges(changes);

    expect(component.metodosPago).toBeFalse();
    expect(component.seleccionarMedio).toHaveBeenCalledWith(component.listaMetodosPago[0]);
  });

  it('configurarMensajeMetodoPagoFavoritoNoHabilitado debe establecer mensaje según método favorito deshabilitado', () => {
    goMock.sessionStorageRetrieve.and.returnValue('S');
    component.productoElegido.idMetodoPagoFav = '4';
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '4', estado: '0' })];

    component.configurarMensajeMetodoPagoFavoritoNoHabilitado();
    expect(component.isNotEnabledFavoritoMetodo).toBeTrue();
    expect(component.favoritosMetodoErrorMensaje).toBe('Tu saldo de recarga es insuficiente');

    component.productoElegido.idMetodoPagoFav = '2';
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '2', estado: '0' })];
    component.configurarMensajeMetodoPagoFavoritoNoHabilitado();
    expect(component.favoritosMetodoErrorMensaje).toBe('Tu línea de crédito es insuficiente');

    component.productoElegido.idMetodoPagoFav = '1';
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '1', estado: '0' })];
    component.configurarMensajeMetodoPagoFavoritoNoHabilitado();
    expect(component.favoritosMetodoErrorMensaje).toBe('Tus Claro Puntos son insuficientes');
  });

  it('ngAfterViewInit / seleccionarMetodoPagoDeProductoFavorito debe seleccionar método favorito cuando existe', () => {
    goMock.sessionStorageRetrieve.and.returnValue('S');
    spyOn(component, 'seleccionarMedio');
    component.productoElegido.idMetodoPagoFav = '2';
    component.listaMetodosPago = [buildMetodoPago({ tipoMetodoPago: '2' })];

    component.ngAfterViewInit();

    expect(component.seleccionarMedio).toHaveBeenCalled();
  });

  it('showUps debe configurar popup y comportamiento de retorno', () => {
    component.showUps('Título', 'Mensaje', true);

    expect(component.showPopup).toBeTrue();
    expect(component.nombrePopUp).toBe('Error Mensaje');
    expect(component.shouldGoBackToCategoriesAfterClosingPopup).toBeTrue();
    expect(component.infoPopUp).toEqual({
      mensaje_upps_titulo: 'Título',
      customMessageError: 'Mensaje'
    });
  });

  it('visitProductConditions debe navegar al link retornado por ObtenerMetodosPagoService', () => {
    component.categoriaElegida = 'categoria-x';

    component.visitProductConditions();

    expect(ompMock.getMetodosPagoProductoInformacionLink).toHaveBeenCalledWith('categoria-x');
    expect(goMock.goToLink).toHaveBeenCalledWith('https://example.com/info');
  });

  it('elegirMetodo debe actualizar producto y llamar asignarValoresSeleccionados, además enviar evento recargas', () => {
    scMock.isRecargas.and.returnValue(true);
    spyOn(component, 'asignarValoresSeleccionados');
    const metodo = buildMetodoPago({ tipoMetodoPago: '3', nombre: 'Tarjeta Débito' });

    component.elegirMetodo(metodo);

    expect(dataLayerMock.gtm_Event_term).toHaveBeenCalled();
    expect(component.productoElegido.idMetodoPago).toBe('3');
    expect(component.productoElegido.fechaVigencia).toBe('2026-06-20 00:00:00');
    expect(component.productoElegido.fechaCompra).toBe('2026-06-10 00:00:00');
    expect(component.productoElegido.precioMoneda).toBe('10');
    expect(component.asignarValoresSeleccionados).toHaveBeenCalledWith(metodo);
  });

  it('asignarValoresSeleccionados debe manejar roaming diario y costo en claro puntos', () => {
    component.categoriaElegida = String(Constantes.WPSCategoriasDeCompra.roaming);
    component.productoElegido = {
      subtitulo: 'Roaming Diario',
      nombreProducto: 'Beneficio diarios por 5 dias',
      vigencia: Constantes.WPSVigenciaRoaming.value.diario,
      fechaCompra: '2026-06-10 00:00:00',
      lblCosto: 'S/10'
    } as any;
    component.medioSeleccionado = { codigo: Constantes.WPSMediosDePago.puntosClaro.codigo } as any;

    component.asignarValoresSeleccionados(buildMetodoPago({ tipoMetodoPago: '1', medioClaroPuntos: { cantidad: '80' } }));

    expect(component.productoElegido.lblNombre).toBe('Roaming Diario');
    expect(component.productoElegido.lblDetalle).toContain('Beneficio ');
    expect(component.confirmaData.prodSeleccionadoFechaSeleccionada).toBe('2026-06-10');
    expect(component.productoElegido.lblCosto).toBe('80 puntos');
    expect(component.productoElegido.codigo).toBe(Constantes.WPSMediosDePago.puntosClaro.codigo);
  });

  it('isDedicatoriaGiftcardValid debe retornar false y enfocar input cuando email es invalido', () => {
    methodsMock.isValidEmail.and.returnValue(false);
    const giftCardInfoEl = { scrollIntoView: jasmine.createSpy('scrollIntoView') } as any;
    const inputEl = { focus: jasmine.createSpy('focus') } as any;
    spyOn(document, 'getElementById').and.callFake((id: string) => {
      if (id === 'gift-card-info') {
        return giftCardInfoEl;
      }
      if (id === 'inputNomDes') {
        return inputEl;
      }
      return null;
    });

    const result = component.isDedicatoriaGiftcardValid();

    expect(result).toBeFalse();
    expect(giftCardInfoEl.scrollIntoView).toHaveBeenCalled();
    expect(inputEl.focus).toHaveBeenCalled();
  });

  it('isDedicatoriaGiftcardValid debe retornar true cuando email es valido', () => {
    methodsMock.isValidEmail.and.returnValue(true);
    expect(component.isDedicatoriaGiftcardValid()).toBeTrue();
  });

  it('seleccionarVisualmente debe cambiar borde anterior y nuevo', () => {
    component.metodoPagoElegidoIndex = '2';
    const previousEl = { style: { border: '1px solid' } } as any;
    const currentEl = { style: { border: '' } } as any;
    spyOn(document, 'getElementById').and.callFake((id: string) => {
      if (id === 'metodoPagoItem-2') {
        return previousEl;
      }
      if (id === 'metodoPagoItem-3') {
        return currentEl;
      }
      return null;
    });

    component.seleccionarVisualmente(buildMetodoPago({ tipoMetodoPago: '3' }));

    expect(previousEl.style.border).toBe('solid 1px rgba(33, 33, 33, 0.03)');
    expect(currentEl.style.border).toBe('1px solid');
    expect(component.metodoPagoElegidoIndex).toBe('3');
  });

  it('seleccionarMedio debe salir si el método está deshabilitado', () => {
    spyOn(component.mandarConfirmacion, 'emit');
    const metodo = buildMetodoPago({ estado: '0', tipoMetodoPago: '3' });

    component.seleccionarMedio(metodo);

    expect(ompMock.medioSeleccionado).toBeNull();
    expect(component.mandarConfirmacion.emit).not.toHaveBeenCalled();
  });

  it('seleccionarMedio con tarjeta debe preparar confirmación y emitir selección', () => {
    spyOn(component, 'seleccionarVisualmente');
    spyOn(component, 'elegirMetodo');
    spyOn(component.mandarConfirmacion, 'emit');
    spyOn(component.metodoSeleccionado, 'emit');
    methodsMock.isValidEmail.and.returnValue(true);
    methodsMock.convertTipoMetodoPagoAIndicador.and.returnValue('4');
    const metodo = buildMetodoPago({ tipoMetodoPago: '3', nombre: 'Tarjeta de Crédito / Débito' });

    component.metodosPago = true;
    component.seleccionarMedio(metodo);

    expect(dataLayerMock.gtm_checkout_shipping).toHaveBeenCalled();
    expect(dataLayerMock.gtm_Event_medio_pago).toHaveBeenCalled();
    expect(component.seleccionarVisualmente).toHaveBeenCalledWith(metodo);
    expect(component.elegirMetodo).toHaveBeenCalledWith(metodo);
    expect(component.confirmaData.mensajeTarjeta).toBeTrue();
    expect(component.confirmaData.metodoSeleccionado).toBe(Constantes.WPSMediodePagos.value.tarjeta);
    expect(component.mandarConfirmacion.emit).toHaveBeenCalledWith(true);
    expect(ompMock.medioSeleccionado).toBe(component.medioSeleccionado);
    expect(component.metodoSeleccionado.emit).toHaveBeenCalled();
  });

  it('seleccionarMedio con cargo en recibo no autenticado debe mostrar autenticación y enviar SMS', () => {
    spyOn(component, 'enviarSMSToken');
    scMock.autenticado = false;
    component.autenticado = false;
    const metodo = buildMetodoPago({ tipoMetodoPago: '2', nombre: 'Cargo en recibo' });

    component.seleccionarMedio(metodo);

    expect(component.confirmaData.mostrarBotonConfirmacion).toBeFalse();
    expect(component.confirmaData.mostrarAutenticacionToken).toBeTrue();
    expect(component.enviarSMSToken).toHaveBeenCalled();
  });

  it('seleccionarMedio con saldo prepago IFILTE debe mostrar mensaje prepago y emitir', () => {
    spyOn(component.mandarConfirmacion, 'emit');
    component.productoElegido.codTipoLinea = '6';
    const metodo = buildMetodoPago({ tipoMetodoPago: '4', nombre: 'Saldo de Recarga' });

    component.seleccionarMedio(metodo);

    expect(component.confirmaData.mensajePrepago).toBeTrue();
    expect(component.mandarConfirmacion.emit).toHaveBeenCalledWith(true);
  });

  it('seleccionarMedio con claro puntos autenticado debe mostrar mensaje puntos y emitir', () => {
    spyOn(component.mandarConfirmacion, 'emit');
    scMock.autenticado = true;
    component.autenticado = true;
    const metodo = buildMetodoPago({ tipoMetodoPago: '1', nombre: 'Claro Puntos' });

    component.seleccionarMedio(metodo);

    expect(component.confirmaData.mensajePuntos).toBeTrue();
    expect(component.confirmaData.costoClaroPuntos).toBeTrue();
    expect(component.mandarConfirmacion.emit).toHaveBeenCalledWith(true);
  });

  it('enviarSMSToken debe emitir confirmación cuando el envío es exitoso', async () => {
    spyOn(component.mandarConfirmacion, 'emit');
    enviarTokenMock.enviarTokenxSMS.and.returnValue({
      toPromise: () => Promise.resolve({ defaultServiceResponse: { idRespuesta: 0 } })
    });

    await component.enviarSMSToken();

    expect(methodsMock.requestTokenSMS).toHaveBeenCalledWith(1, '999999999');
    expect(component.mandarConfirmacion.emit).toHaveBeenCalledWith(true);
  });

  it('enviarSMSToken debe mostrar popup cuando la respuesta no es exitosa o cuando falla', async () => {
    spyOn(component, 'showUps');
    enviarTokenMock.enviarTokenxSMS.and.returnValue({
      toPromise: () => Promise.resolve({ defaultServiceResponse: { idRespuesta: 1 } })
    });

    await component.enviarSMSToken();
    expect(component.showUps).toHaveBeenCalledWith('¡Uppsss!!', 'Ocurrió un error. Por favor inténtalo de nuevo', false);

    enviarTokenMock.enviarTokenxSMS.and.returnValue({
      toPromise: () => Promise.reject('error')
    });
    await component.enviarSMSToken();
    expect(component.showUps).toHaveBeenCalled();
  });

  it('getIconoTipoPago debe retornar el ícono correcto según tipo y estado', () => {
    expect(component.getIconoTipoPago({ tipoMetodoPago: 3, estado: 1 })).toBe(Constantes.Icons['tarjeta']);
    expect(component.getIconoTipoPago({ tipoMetodoPago: 2, estado: 0 })).toBe(Constantes.Icons['cargo-a-recibo-apagado']);
    expect(component.getIconoTipoPago({ tipoMetodoPago: 4, estado: 0 })).toBe(Constantes.Icons['saldos-de-recarga-apagado']);
    expect(component.getIconoTipoPago({ tipoMetodoPago: 1, estado: 1 })).toBe(Constantes.Icons['claro-puntos']);
  });

  it('cerrarPopUp debe cerrar popup y regresar si estaba configurado go_back', () => {
    component.shouldGoBackToCategoriesAfterClosingPopup = true;
    component.showPopup = true;

    component.cerrarPopUp(false);

    expect(component.showPopup).toBeFalse();
    expect(component.shouldGoBackToCategoriesAfterClosingPopup).toBeFalse();
    expect(popupServiceMock.changeMessage).toHaveBeenCalledWith('go_back');
  });

  it('checkPaymentMethod debe devolver clases según el tipoLinea recibido', () => {
    expect(component.checkPaymentMethod(true)).toBe('col-12 col-sm-4 top-16');
    expect(component.checkPaymentMethod(false)).toBe('col-12 col-sm-6 top-16');
  });
});