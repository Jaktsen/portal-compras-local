import { BehaviorSubject, of } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ElementRef, Renderer2 } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { HomeComponent } from './home.component';
import { MethodsService } from '../../services/methods.service';
import { LoginService } from '../../services/loginService';
import { ProductosRecomendadosService } from '../../services/productos-recomendados.service';
import { ProductosFavoritosService } from './../../services/productos-favoritos.service';
import { ValidarDegradacionService } from 'src/app/services/validar-degradacion.service';
import { ObtenerSaldoGEService } from 'src/app/services/obtener-saldo-ge.service';
import { WcmService } from '../../services/wcm.service';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { ObtenerCategoriaService } from 'src/app/services/obtener-categoria.service';
import { ObtenerMetodosPagoService } from 'src/app/services/obtener-metodos-pago.service';
import { PopupService } from 'src/app/services/popup.service';
import { QueryStringService } from 'src/app/services/query-string.service';
import { ObtenerCategoriaSubcategoriaProductoService } from 'src/app/services/obtener-categoria-subcategoria-producto.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { DataLayerService } from '../../services/data-layer.service';
import { Constantes } from '../../services/constants';
import { environment } from './../../../environments/environment';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let methodsMock: any;
  let dialogMock: any;
  let loginServiceMock: any;
  let productosRecomendadosServiceMock: any;
  let productosFavoritosServiceMock: any;
  let validarDegradacionServiceMock: any;
  let obtenerSaldoGEServiceMock: any;
  let wcmServiceMock: any;
  let goMock: any;
  let obtenerCategoriaServiceMock: any;
  let ompMock: any;
  let popupServiceMock: any;
  let qssMock: any;
  let obtenerCategoriasXproductoServiceMock: any;
  let changeDetectorRefMock: any;
  let rendererMock: any;
  let elementRefMock: any;
  let dataLayerMock: any;
  let servicioCompartidoMock: any;
  let currentMessage$: BehaviorSubject<string>;
  let showRecommendedStatus$: BehaviorSubject<boolean>;

  beforeEach(() => {
    currentMessage$ = new BehaviorSubject('');
    showRecommendedStatus$ = new BehaviorSubject(true);

    methodsMock = {
      isPortalEmbedded: jasmine.createSpy('isPortalEmbedded').and.returnValue(false),
      isFlowPortalRecargas: jasmine.createSpy('isFlowPortalRecargas').and.returnValue(false),
      isFlowPortalRecargasWithRecDisabled: jasmine.createSpy('isFlowPortalRecargasWithRecDisabled').and.returnValue(false),
      isValueContainedInArray: jasmine.createSpy('isValueContainedInArray').and.returnValue(false),
      getPontisFlag: jasmine.createSpy('getPontisFlag').and.returnValue('1'),
      isPromotionsModalDisplayed: jasmine.createSpy('isPromotionsModalDisplayed').and.returnValue({ found: false, promociones: [], index: 0 }),
      isProductPrestame: jasmine.createSpy('isProductPrestame').and.returnValue(false),
      convertTipoMetodoPagoAIndicador: jasmine.createSpy('convertTipoMetodoPagoAIndicador').and.returnValue(2),
      isWhitelistSwitchOn: jasmine.createSpy('isWhitelistSwitchOn').and.returnValue(false),
      scroll: jasmine.createSpy('scroll'),
      enviarSMSToken: jasmine.createSpy('enviarSMSToken')
    };

    dialogMock = {} as MatDialog;

    loginServiceMock = {
      obtenerClienteNoAutenticadoResponse: {
        idRespuesta: 0,
        datosCliente: { codigoBloqueo: '0' },
        errorService: false
      },
      getObtenerTipoClienteNoAutenticado: jasmine.createSpy('getObtenerTipoClienteNoAutenticado').and.callFake((req: any, cb: Function) => cb())
    };

    productosRecomendadosServiceMock = {
      showRecommendedStatus$: showRecommendedStatus$.asObservable(),
      obtenerRecomendadosResponse: {
        idRespuesta: '0',
        errorService: false,
        listaProductosCompra: [
          { idProductoDeCompra: '777', catvCodCategoria: '4', catvTitulo: 'Recargas', catnId: '4' }
        ]
      },
      getProductosRecomendados: jasmine.createSpy('getProductosRecomendados').and.callFake((req: any, cb: Function) => cb())
    };

    productosFavoritosServiceMock = {
      obtenerFavoritosResponse: {
        idRespuesta: '0',
        errorService: false,
        listaProductosFavoritos: [
          { idProductoDeCompra: '123', codMetodoPagoFav: '2', catvTitulo: 'Paquetes', catnId: '1', catvCodCategoria: '1' }
        ]
      },
      obtenerFavoritos: jasmine.createSpy('obtenerFavoritos').and.callFake((cb: Function) => cb()),
      eliminarFavorito: jasmine.createSpy('eliminarFavorito'),
      flujoFav: jasmine.createSpy('flujoFav')
    };

    validarDegradacionServiceMock = {
      validarDegradacionResponse: {
        idRespuesta: '0',
        degradado: true,
        IdentificadorUsuarioToBeRequestType: 'IDTOBE'
      },
      validarDegradacionServ: jasmine.createSpy('validarDegradacionServ').and.callFake((cb: Function, req: any) => cb())
    };

    obtenerSaldoGEServiceMock = {
      obtenerCreditoSaldoResponse: {
        errorService: false,
        creditoSaldo: {
          lblSaldoPrepago: '10',
          lblSimboloMonedaSaldoPrep: 'S/'
        }
      },
      obtenerCreditoSaldoProducto: jasmine.createSpy('obtenerCreditoSaldoProducto').and.callFake((cb: Function, req: any) => cb())
    };

    wcmServiceMock = {
      whitelistConfig: {
        12: {
          carrousel: {
            state: '1',
            allowedNumbers: ['999999999']
          }
        }
      },
      mensajeDegradaciones: null,
      loadDataIntoVariable: jasmine.createSpy('loadDataIntoVariable').and.returnValue(Promise.resolve()),
      getMensajeDegradacionesPaqueteInalambrico: jasmine.createSpy('getMensajeDegradacionesPaqueteInalambrico').and.returnValue({
        descripcionError: 'desc inalambrico',
        titulo1Error: 'Titulo1',
        titulo2Error: 'Titulo2'
      }),
      getMensajeDegradacionesFijo: jasmine.createSpy('getMensajeDegradacionesFijo').and.returnValue({
        descripcionError: 'desc fijo',
        titulo1Error: 'Titulo1',
        titulo2Error: 'Titulo2'
      }),
      getMensajeDegradacionesMovil: jasmine.createSpy('getMensajeDegradacionesMovil').and.returnValue({
        descripcionError: 'desc movil',
        titulo1Error: 'Titulo1',
        titulo2Error: 'Titulo2'
      })
    };

    goMock = {
      getObject: jasmine.createSpy('getObject').and.returnValue([
        { Codigos: [{ M1: [{ codigo: 'BLQ1' }] }, {}, {}, { M4: [{ codigo: 'SUS1' }] }] },
        { Mensajes: [{ bloqueado: 'mensaje bloqueado' }, {}, {}, { suspendido: 'mensaje suspendido' }] }
      ]),
      deshabilitarRetrocederNavegador: jasmine.createSpy('deshabilitarRetrocederNavegador'),
      goToLink: jasmine.createSpy('goToLink')
    };

    obtenerCategoriaServiceMock = {
      obtenerCategoriaResponse: {
        idRespuesta: '0',
        errorService: false,
        listaProductosCompra: [
          { codCategoria: '1', catvCodCategoria: '1', catnId: '1', catvTitulo: 'Paquetes' },
          { codCategoria: '4', catvCodCategoria: '4', catnId: '4', catvTitulo: 'Recargas' }
        ]
      },
      obtenerCategoria: jasmine.createSpy('obtenerCategoria').and.callFake((cb: Function) => cb())
    };

    ompMock = {
      medioSeleccionado: null,
      obtenerMetodosDePago: jasmine.createSpy('obtenerMetodosDePago').and.returnValue(of({
        listMetodoPago: [
          {
            tipoMetodoPago: '2',
            estado: '1',
            response: {
              idMetodoPago: '2',
              fechaVigencia: '2099-12-31',
              fechaCompra: '2099-06-11',
              precioMoneda: '10',
              simboloMoneda: 'S/',
              cantidad: '10',
              unidadCantidad: 'GB'
            },
            originalMetodoPago: { totalClaroPuntos: 50 }
          }
        ],
        tipoMetodoPagoStar: '2',
        idRespuesta: '0'
      }))
    };

    popupServiceMock = {
      currentMessage: currentMessage$.asObservable(),
      changeCloseTiendaVirtualMessage: jasmine.createSpy('changeCloseTiendaVirtualMessage')
    };

    qssMock = {
      getQueryString: jasmine.createSpy('getQueryString').and.returnValue(null)
    };

    obtenerCategoriasXproductoServiceMock = {
      obtenerCategoriasXproductoResponse: {
        idRespuesta: '0',
        categoria_padre: '2',
        categoria_hija: '41',
        errorService: false
      },
      obtenerCategoriaYsubCategoriaXproducto: jasmine.createSpy('obtenerCategoriaYsubCategoriaXproducto').and.callFake((cb: Function, id: any) => cb())
    };

    changeDetectorRefMock = {
      detectChanges: jasmine.createSpy('detectChanges')
    };

    rendererMock = {
      createElement: jasmine.createSpy('createElement').and.callFake(() => ({ src: '', async: false })),
      appendChild: jasmine.createSpy('appendChild')
    } as any as Renderer2;

    elementRefMock = {
      nativeElement: { appendChild: jasmine.createSpy('appendChild') }
    } as ElementRef;

    dataLayerMock = {
      gtm_Event_compra_2: jasmine.createSpy('gtm_Event_compra_2')
    };

    servicioCompartidoMock = {
      autenticado: false,
      msisdn: '999999999',
      canal: '1',
      fuenteIngreso: 'WEB',
      codigoBloqueo: '0',
      tipoLinea: '1',
      tipoCliente: '1',
      tipoPermiso: '4',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      idProductoServicio: '51999999999',
      isAdmin: false,
      isONE: false,
      pivot: '1',
      codigoPlanTarifario: 'PLAN01',
      codigoPlanComercial: 'COM01',
      contractNumber: 'CT001',
      idSesion: 'SESSION_TEST',
      isRechargeAnonymous: false
    };

    component = new HomeComponent(
      methodsMock as MethodsService,
      dialogMock,
      loginServiceMock as LoginService,
      productosRecomendadosServiceMock as ProductosRecomendadosService,
      productosFavoritosServiceMock as ProductosFavoritosService,
      validarDegradacionServiceMock as ValidarDegradacionService,
      obtenerSaldoGEServiceMock as ObtenerSaldoGEService,
      wcmServiceMock as WcmService,
      goMock as GlobalObjectService,
      obtenerCategoriaServiceMock as ObtenerCategoriaService,
      ompMock as ObtenerMetodosPagoService,
      popupServiceMock as PopupService,
      methodsMock as MethodsService,
      changeDetectorRefMock,
      qssMock as QueryStringService,
      obtenerCategoriasXproductoServiceMock as ObtenerCategoriaSubcategoriaProductoService,
      elementRefMock,
      rendererMock,
      dataLayerMock as DataLayerService,
      servicioCompartidoMock as ServicioCompartidoService
    );

    (component as any).uiService = {
      openPopup: jasmine.createSpy('openPopup')
    };
    (component as any).mandarConfirmacion = {
      emit: jasmine.createSpy('emit')
    };

    sessionStorage.clear();
  });

  it('restaurarConfirmacionSiPagoFallo debe reabrir confirmar compra', () => {
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA, '1');
    sessionStorage.setItem(Constantes.MOTOR_PAGOS_SELECCION, JSON.stringify({
      seleccionData: {
        productoSeleccionado: { nombreProducto: 'Paquetes Chéveres' },
        categoriaSeleccionada: { titulo: 'Redes' },
        metodoSeleccionada: { nombre: 'Tarjeta' }
      },
      primerPago: '3',
      tipoSeccion: 'favoritos',
      isRecarga: false
    }));
    spyOn(document, 'getElementById').and.returnValue(null);

    component.restaurarConfirmacionSiPagoFallo();

    expect(component.mostrarConfirma).toBeTrue();
    expect(component.seleccionData.productoSeleccionado.nombreProducto).toBe('Paquetes Chéveres');
    expect(component.flujoCarousel).toBe('favoritos');
    expect(component.primerPago).toBe('3');
    expect(sessionStorage.getItem(Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA)).toBeNull();
  });

  it('debe crearse correctamente y cargar config inicial desde constructor', () => {
    expect(component).toBeTruthy();
    expect(goMock.getObject).toHaveBeenCalledWith('configBloqueos');
    expect(component.configBloqueos.length).toBe(2);
    expect(component.showRecommendedComp$).toBeTruthy();
  });

  it('loadScript y loadScriptJson deben anexar scripts cuando la url no está vacía', () => {
    const appendHeadSpy = jasmine.createSpy('appendChild');
    spyOn(document, 'createElement').and.callFake(() => ({ src: '', async: false } as any));
    spyOn(document, 'getElementsByTagName').and.callFake((tag: string) => {
      if (tag === 'head') {
        return [{ appendChild: appendHeadSpy }] as any;
      }
      return [] as any;
    });

    component.loadScript('https://example.com/test.js');
    expect(rendererMock.createElement).toHaveBeenCalledWith('script');
    expect(rendererMock.appendChild).toHaveBeenCalled();

    component.loadScriptJson('https://example.com/test.json?subtype=js');
    expect(document.createElement).toHaveBeenCalledWith('script');
    expect(appendHeadSpy).toHaveBeenCalled();
  });

  it('ngOnInit debe cargar estado base, configurar DOM, banner y ejecutar deepLink/verificaPortalRecargas cuando no está autenticado', () => {
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = { mp: '2', idxp: '5' };
      return map[key] !== undefined ? map[key] : null;
    });
    spyOn(component, 'verificaPortalRecargas');
    spyOn(component, 'deepLink');
    spyOn(component, 'habilitarBanner');
    spyOn(document, 'getElementById').and.callFake(() => ({ style: { display: '', top: '' } } as any));
    spyOn(window.localStorage, 'getItem').and.returnValue('1');
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 400 });

    component.ngOnInit();

    expect(component.metodopago).toBe('2');
    expect(component.productoParametro).toBe('5');
    expect(component.Express).toBeTrue();
    expect(component.mostrarBannerDescarga).toBeTrue();
    expect(component.numeroTele).toBe('999999999');
    expect(component.habilitarBanner).toHaveBeenCalledWith(false);
    expect(goMock.deshabilitarRetrocederNavegador).toHaveBeenCalled();
    expect(component.verificaPortalRecargas).toHaveBeenCalled();
    expect(component.deepLink).toHaveBeenCalled();
  });

  it('deepLink debe resolver categoria padre/hija y activar deeplink cuando el servicio responde OK', () => {
    component.metodopago = '0' as any;
    qssMock.getQueryString.and.callFake((key: string) => key === 'idxp' ? '777' : '0');
    obtenerCategoriasXproductoServiceMock.obtenerCategoriasXproductoResponse = {
      idRespuesta: '0',
      categoria_padre: '2',
      categoria_hija: '41',
      errorService: false
    };

    component.deepLink();

    expect(obtenerCategoriasXproductoServiceMock.obtenerCategoriaYsubCategoriaXproducto).toHaveBeenCalled();
    expect(component.categoria_padre).toBe('2');
    expect(component.categoria_hija).toBe('41');
    expect(component.isDeepLink).toBeTrue();
    expect(dataLayerMock.gtm_Event_compra_2).toHaveBeenCalledWith('compras_redirect_deeplink', 'deeplink');
  });

  it('deepLink debe anular productoParametro cuando categoria_hija es 13 o cuando idRespuesta != 0', () => {
    qssMock.getQueryString.and.callFake((key: string) => key === 'idxp' ? '888' : '0');
    obtenerCategoriasXproductoServiceMock.obtenerCategoriasXproductoResponse = {
      idRespuesta: '0',
      categoria_padre: '2',
      categoria_hija: '13',
      errorService: false
    };

    component.deepLink();
    expect(component.productoParametro).toBeNull();

    qssMock.getQueryString.and.callFake((key: string) => key === 'idxp' ? '999' : '0');
    obtenerCategoriasXproductoServiceMock.obtenerCategoriasXproductoResponse = {
      idRespuesta: '9',
      categoria_padre: '',
      categoria_hija: '',
      errorService: false
    };
    component.deepLink();
    expect(component.productoParametro).toBeNull();
  });

  it('actualizarProdSeleccionado y seleccionarMetodoPagoCompraExpress deben actualizar producto y método de pago', () => {
    component.productoElegido = {} as any;
    const metodo = {
      tipoMetodoPago: '2',
      estado: '1',
      response: {
        idMetodoPago: '2',
        fechaVigencia: '2099-12-31',
        fechaCompra: '2099-06-11',
        precioMoneda: '20',
        simboloMoneda: 'S/',
        cantidad: '10',
        unidadCantidad: 'GB'
      }
    };
    component.listaMetodosPago = [metodo, { tipoMetodoPago: '4', estado: '0' }];

    component.actualizarProdSeleccionado(metodo);
    expect(component.productoElegido.idMetodoPago).toBe('2');
    expect(component.productoElegido.lblCosto).toBe('10');

    const filtered = component.seleccionarMetodoPagoCompraExpress('2');
    expect(filtered).toEqual(metodo as any);
  });

  it('cerrarTodosPopup, ngOnChanges, habilitarContenido, habilitarFlujoCarousel y habilitarReset deben actualizar flags', () => {
    spyOn(component, 'cerrarPopUpCallToAction');
    component.cerrarTodosPopup(true);
    expect(component.cerrarPopUpCallToAction).toHaveBeenCalledWith(true);

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 400 });
    spyOn(document, 'getElementById').and.callFake(() => ({ style: { display: '', top: '' } } as any));
    component.ngOnChanges();
    expect(document.getElementById).toHaveBeenCalledWith('nav-bar-claro');

    spyOn(component, 'verificaPortalRecargas');
    component.habilitarContenido(true);
    expect(component.verificaPortalRecargas).toHaveBeenCalled();

    component.habilitarFlujoCarousel('favoritos');
    expect(component.flujoCarousel).toBe('favoritos');

    methodsMock.isFlowPortalRecargas.and.returnValue(true);
    component.habilitarReset(true);
    expect(component.esRecargas).toBeTrue();
    expect(component.activarRecargas).toBeFalse();
  });

  it('verificaPortalRecargas debe activar flujo recargas sin msisdn y cargar saldo/categorías cuando corresponde', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(true);
    servicioCompartidoMock.msisdn = '';
    component.verificaPortalRecargas();
    expect(component.esRecargas).toBeTrue();
    expect(component.activarRecargas).toBeFalse();

    servicioCompartidoMock.msisdn = '999999999';
    spyOn(component, 'obtenerCreditoSaldo');
    spyOn(component, 'obtenerCategorias');
    spyOn(component, 'activaPopupBloqueo');
    component.verificaPortalRecargas();
    expect(component.obtenerCreditoSaldo).toHaveBeenCalled();
    expect(component.obtenerCategorias).toHaveBeenCalled();
    expect(component.activaPopupBloqueo).not.toHaveBeenCalled();
  });

  it('verificaPortalRecargas debe cargar recomendados/saldo en flujo normal y respetar canal embebido', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(false);
    methodsMock.isValueContainedInArray.and.returnValue(true);
    spyOn(component, 'cargarRecomendadosYObtenerSaldo');
    component.verificaPortalRecargas();
    expect(component.confirmationbox).toBeTrue();
    expect(component.cargarRecomendadosYObtenerSaldo).toHaveBeenCalled();

    servicioCompartidoMock.canal = Constantes.CANALES.MICLARO_CORPO;
    component.verificaPortalRecargas();
    expect(component.confirmationbox).toBeFalse();
  });

  it('cargarRecomendadosYObtenerSaldo debe obtener recomendados y saldo salvo cuando rec disabled', () => {
    const obtenerRecomendadosSpy = spyOn(component, 'obtenerRecomendados');
    const obtenerCreditoSaldoSpy = spyOn(component, 'obtenerCreditoSaldo');

    methodsMock.isFlowPortalRecargasWithRecDisabled.and.returnValue(false);
    component.cargarRecomendadosYObtenerSaldo();
    expect(obtenerRecomendadosSpy).toHaveBeenCalled();
    expect(obtenerCreditoSaldoSpy).toHaveBeenCalled();

    methodsMock.isFlowPortalRecargasWithRecDisabled.and.returnValue(true);
    obtenerRecomendadosSpy.calls.reset();
    obtenerCreditoSaldoSpy.calls.reset();

    component.cargarRecomendadosYObtenerSaldo();
    expect(obtenerRecomendadosSpy).not.toHaveBeenCalled();
    expect(obtenerCreditoSaldoSpy).not.toHaveBeenCalled();
  });

  it('validarDegradacion debe obtener métodos cuando degradado es true y mostrar popup cuando no lo es', fakeAsync(() => {
    component.productoElegido = { codTipoLinea: '1', catnId: '2', catvCodCategoria: '1' } as any;
    component.creditoSaldo = { lblSaldoPrepago: '12' } as any;
    component.flujoCarousel = 'recomendados';
    validarDegradacionServiceMock.validarDegradacionResponse = {
      idRespuesta: '0', degradado: true, IdentificadorUsuarioToBeRequestType: 'IDT'
    };
    spyOn(document, 'getElementById').and.returnValue({} as any);

    component.validarDegradacion({ idProductoDeCompra: 'P1' });
    tick(250);
    expect(ompMock.obtenerMetodosDePago).toHaveBeenCalled();
    expect(component.mostrarMetodosPagoRecFav).toBeTrue();

    validarDegradacionServiceMock.validarDegradacionResponse = {
      idRespuesta: '0', degradado: false, IdentificadorUsuarioToBeRequestType: null
    };
    component.validarDegradacion({ codTipoLinea: '1', catvCodCategoria: '1' } as any);
    tick();
    expect(wcmServiceMock.loadDataIntoVariable).toHaveBeenCalledWith(environment.wcmResources.mensajeDegradacionesURL, 'mensajeDegradaciones');
    expect((component as any).uiService.openPopup).toHaveBeenCalled();
  }));

  it('obtenerCreditoSaldo, quitarLoading, selection handlers y enviarSMSToken deben comportarse correctamente', () => {
    component.obtenerCreditoSaldo();
    expect(obtenerSaldoGEServiceMock.obtenerCreditoSaldoProducto).toHaveBeenCalled();
    expect(component.creditoSaldo.lblSaldoPrepago).toBe('10');

    component.quitarLoading(false);
    expect(component.mostrarLoadingFav).toBeFalse();

    spyOn(component, 'selectionCategoria');
    spyOn(component, 'selectionEventHandler');
    component.esRecargas = false;
    component.selectionFavHandler({ codMetodoPagoFav: '2', catvTitulo: 'Paquetes', catnId: '1', catvCodCategoria: '1' } as any);
    expect(component.primerPago).toBe('2');
    expect(component.selectionCategoria).toHaveBeenCalled();
    expect(component.selectionEventHandler).toHaveBeenCalled();

    component.selectionRecHandler({ catvTitulo: 'Recargas', catnId: '4', catvCodCategoria: '4' } as any);
    expect(component.selectionCategoria).toHaveBeenCalled();

    component.enviarSMSToken();
    expect(methodsMock.enviarSMSToken).toHaveBeenCalled();
  });

  it('identificarTipoUsuario debe mostrar pantalla sin paquetes cuando idRespuesta es 8', () => {
    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: '8',
      datosCliente: { tipoLinea: '2', tipoCliente: '1', codigoBloqueo: '' },
      errorService: false
    };
    spyOn(component, 'cargarRecomendadosYObtenerSaldo');

    component.identificarTipoUsuario();

    expect(loginServiceMock.getObtenerTipoClienteNoAutenticado).toHaveBeenCalled();
    expect(component.flagFijaSinPaquetes).toBeTrue();
    expect(component.flagErrorService).toBeFalse();
    expect(component.cargarRecomendadosYObtenerSaldo).not.toHaveBeenCalled();
  });

  it('identificarTipoUsuario debe cargar paquetes cuando el postpago responde idRespuesta 0', () => {
    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: '0',
      datosCliente: { tipoLinea: '2', tipoCliente: '1', codigoBloqueo: '0' },
      errorService: false
    };
    component.listaCodigosSuspendidos = [];
    spyOn(component, 'verificaCodigoBloqueoPopup').and.returnValue(false);
    spyOn(component, 'cargarRecomendadosYObtenerSaldo');

    component.identificarTipoUsuario();

    expect(component.flagFijaSinPaquetes).toBeFalse();
    expect(component.numeroTele).toBe('999999999');
    expect(component.cargarRecomendadosYObtenerSaldo).toHaveBeenCalled();
  });

  it('identificarTipoUsuario debe marcar error de servicio cuando el login falla', () => {
    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: null,
      errorService: true
    };

    component.identificarTipoUsuario();

    expect(component.flagErrorService).toBeTrue();
    expect(component.flagFijaSinPaquetes).toBeFalse();
  });

  it('identificarTipoUsuario no debe consultar backend en Recargas sin msisdn', () => {
    methodsMock.isFlowPortalRecargas.and.returnValue(true);
    servicioCompartidoMock.msisdn = '';

    component.identificarTipoUsuario();

    expect(loginServiceMock.getObtenerTipoClienteNoAutenticado).not.toHaveBeenCalled();
    expect(component.listaCategorias).toEqual([]);
    expect(component.esRecargas).toBeTrue();
    expect(component.activarRecargas).toBeFalse();
  });

  it('identificarTipoUsuario debe usar tipoLinea compartido cuando datosCliente no lo devuelve', () => {
    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: '8',
      datosCliente: {
        tipoCliente: '1'
      },
      errorService: false
    };
    servicioCompartidoMock.tipoLinea = '2';

    component.identificarTipoUsuario();

    expect(component.flagFijaSinPaquetes).toBeTrue();
    expect(component.flagErrorService).toBeFalse();
  });

  it('obtenerRecomendados debe marcar error de servicio', () => {
    productosRecomendadosServiceMock.obtenerRecomendadosResponse = {
      idRespuesta: null,
      errorService: true,
      listaProductosCompra: []
    };

    component.obtenerRecomendados();

    expect(component.flagErrorService).toBeTrue();
    expect(component.cargandoRecomendadoFlag).toBeTrue();
  });

  it('obtenerRecomendados debe dejar lista vacia para idRespuesta distinto de cero', () => {
    productosRecomendadosServiceMock.obtenerRecomendadosResponse = {
      idRespuesta: '9',
      errorService: false,
      listaProductosCompra: [
        { idProductoDeCompra: '1' }
      ]
    };
    spyOn(component, 'obtenerFavoritos');

    component.obtenerRecomendados();

    expect(component.listaRecomendados).toEqual([]);
    expect(component.cargandoRecomendadoFlag).toBeFalse();
    expect(component.obtenerFavoritos).toHaveBeenCalled();
  });

  it('obtenerCategorias debe marcar error de servicio', () => {
    obtenerCategoriaServiceMock.obtenerCategoriaResponse = {
      idRespuesta: null,
      errorService: true,
      listaProductosCompra: []
    };

    component.obtenerCategorias();

    expect(component.flagErrorService).toBeTrue();
    expect(component.cargandoCategoriaFlag).toBeFalse();
  });

  it('obtenerCategorias debe dejar lista vacia para idRespuesta distinto de cero', () => {
    obtenerCategoriaServiceMock.obtenerCategoriaResponse = {
      idRespuesta: '9',
      errorService: false,
      listaProductosCompra: [
        { codCategoria: '4' }
      ]
    };

    component.obtenerCategorias();

    expect(component.listaCategorias).toEqual([]);
    expect(component.cargandoCategoriaFlag).toBeTrue();
  });

  it('obtenerCreditoSaldo debe marcar error de servicio y completar el request', () => {
    obtenerSaldoGEServiceMock.obtenerCreditoSaldoResponse = {
      errorService: true,
      creditoSaldo: null
    };

    component.obtenerCreditoSaldo();

    expect(component.flagErrorService).toBeTrue();
    expect(component.reqObtenerSaldo.numLinea).toBe('999999999');
    expect(component.reqObtenerSaldo.tipoLinea).toBe('1');
    expect(component.reqObtenerSaldo.idSesion).toBe('SESSION_TEST');
    expect(component.reqObtenerSaldo.flagPivot).toBe('1');
  });

  it('getRequestDatosCliente debe usar valores vacios cuando faltan datos opcionales', () => {
    servicioCompartidoMock.idSesion = null;
    servicioCompartidoMock.codigoPlanTarifario = null;
    servicioCompartidoMock.codigoPlanComercial = null;
    servicioCompartidoMock.contractNumber = null;

    const request = component.getRequestDatosCliente(1);

    expect(request.msisdn).toBe('999999999');
    expect(request.idSesion).toBe('');
    expect(request.codigoPlanTarifario).toBe('');
    expect(request.codigoPlanComercial).toBe('');
    expect(request.contractNumber).toBe('');
  });

  it('getRequestDatosCliente debe anteponer prefijo Peru para recomendados', () => {
    const request = component.getRequestDatosCliente(2);

    expect(request.msisdn).toBe(
      Constantes.PREFIJO_PERU + '999999999'
    );
    expect(methodsMock.getPontisFlag).toHaveBeenCalled();
  });

  it('obtenerFavoritos debe marcar error de servicio', () => {
    productosFavoritosServiceMock.obtenerFavoritosResponse = {
      idRespuesta: null,
      errorService: true,
      listaProductosFavoritos: []
    };

    component.obtenerFavoritos();

    expect(component.flagErrorService).toBeTrue();
    expect(component.cargandoFavoritosFlag).toBeTrue();
  });

  it('obtenerFavoritos debe dejar lista vacia para idRespuesta distinto de cero', () => {
    productosFavoritosServiceMock.obtenerFavoritosResponse = {
      idRespuesta: '9',
      errorService: false,
      listaProductosFavoritos: [
        { idProductoDeCompra: '123' }
      ]
    };
    spyOn(component, 'obtenerCategorias');

    component.obtenerFavoritos();

    expect(component.listaFavoritos).toEqual([]);
    expect(component.cargandoFavoritosFlag).toBeFalse();
    expect(component.obtenerCategorias).toHaveBeenCalled();
  });

  it('restaurarConfirmacionSiPagoFallo no debe hacer cambios si la bandera no existe', () => {
    component.mostrarConfirma = false;

    component.restaurarConfirmacionSiPagoFallo();

    expect(component.mostrarConfirma).toBeFalse();
  });

  it('restaurarConfirmacionSiPagoFallo debe tolerar seleccion guardada invalida', () => {
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA,
      '1'
    );
    sessionStorage.setItem(
      Constantes.MOTOR_PAGOS_SELECCION,
      '{json-invalido'
    );

    expect(() => {
      component.restaurarConfirmacionSiPagoFallo();
    }).not.toThrow();

    expect(
      sessionStorage.getItem(
        Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA
      )
    ).toBeNull();
  });
});
