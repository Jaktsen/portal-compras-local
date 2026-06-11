import { BehaviorSubject, of } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';

import { CategoriasComponent } from './categorias.component';
import { ProductosOfertaService } from 'src/app/services/productos-oferta.service';
import { ProductosFavoritosService } from './../../services/productos-favoritos.service';
import { WcmService } from '../../services/wcm.service';
import { MethodsService } from 'src/app/services/methods.service';
import { ObtenerMetodosPagoService } from './../../services/obtener-metodos-pago.service';
import { PopupService } from 'src/app/services/popup.service';
import { ValidarCompraRoamingService } from 'src/app/services/validar-compra-roaming.service';
import { ObtenerCategoriaService } from './../../services/obtener-categoria.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { GlobalObjectService } from './../../services/global-object.service';
import { UiServiceService } from 'src/app/services/ui-service.service';
import { ValidarDegradacionService } from 'src/app/services/validar-degradacion.service';
import { DataLayerService } from 'src/app/services/data-layer.service';
import { SessionService } from 'src/app/services/session';
import { Constantes } from 'src/app/services/constants';
import { ButtonBehavior } from './../../components/dialog/dialog.component';
import { environment } from 'src/environments/environment';

describe('CategoriasComponent', () => {
  let component: CategoriasComponent;

  let popupServiceMock: any;
  let productosOfertaServiceMock: any;
  let productosFavoritosServiceMock: any;
  let wcmServiceMock: any;
  let methodsServiceMock: any;
  let obtenerMetodosPagoServiceMock: any;
  let validarCompraRoamingServiceMock: any;
  let obtenerCategoriaServiceMock: any;
  let servicioCompartidoMock: any;
  let globalObjectServiceMock: any;
  let uiServiceMock: any;
  let validarDegradacionServiceMock: any;
  let dataLayerServiceMock: any;
  let sessionServiceMock: any;

  let closeBanner$: BehaviorSubject<string>;
  let currentMessage$: BehaviorSubject<string>;
  let currentAction$: BehaviorSubject<string>;

  beforeEach(() => {
    closeBanner$ = new BehaviorSubject('');
    currentMessage$ = new BehaviorSubject('');
    currentAction$ = new BehaviorSubject('');

    popupServiceMock = {
      currentCloseTiendaVirtualMessage: closeBanner$.asObservable(),
      currentMessage: currentMessage$.asObservable(),
      currentActionMessage: currentAction$.asObservable(),
      changeActionMessage: jasmine.createSpy('changeActionMessage')
    };

    productosOfertaServiceMock = {
      obtenerOfertas: jasmine.createSpy('obtenerOfertas').and.callFake(() => ({
        toPromise: () => Promise.resolve([{ idProductoDeCompra: '9001' }])
      }))
    };

    productosFavoritosServiceMock = {
      flujoFav: jasmine.createSpy('flujoFav')
    };

    wcmServiceMock = {
      mensajeDegradaciones: null,
      loadDataIntoVariable: jasmine.createSpy('loadDataIntoVariable').and.returnValue(Promise.resolve()),
      getMensajeDegradacionesPaqueteInalambrico: jasmine.createSpy('getMensajeDegradacionesPaqueteInalambrico').and.returnValue({
        descripcionError: 'desc inalambrico',
        titulo1Error: 'titulo1',
        titulo2Error: 'titulo2'
      }),
      getMensajeDegradacionesFijo: jasmine.createSpy('getMensajeDegradacionesFijo').and.returnValue({
        descripcionError: 'desc fijo',
        titulo1Error: 'titulo1',
        titulo2Error: 'titulo2'
      }),
      getMensajeDegradacionesMovil: jasmine.createSpy('getMensajeDegradacionesMovil').and.returnValue({
        descripcionError: 'desc movil',
        titulo1Error: 'titulo1',
        titulo2Error: 'titulo2'
      })
    };

    methodsServiceMock = {
      isRoamingCategoryEnabled: jasmine.createSpy('isRoamingCategoryEnabled').and.returnValue(true),
      scroll: jasmine.createSpy('scroll'),
      isValueContainedInArray: jasmine.createSpy('isValueContainedInArray').and.returnValue(false)
    };

    obtenerMetodosPagoServiceMock = {
      obtenerMetodosDePago: jasmine.createSpy('obtenerMetodosDePago').and.returnValue(
        of({
          listMetodoPago: [{ estado: 1 }],
          idRespuesta: '0',
          flagPaqueteIlimitado: 'false',
          tipoMetodoPagoStar: '2'
        })
      )
    };

    validarCompraRoamingServiceMock = {
      validarRoamingResponse: {
        idRespuesta: '0',
        errorService: false,
        mensaje: ''
      },
      validarRoamingActivoResponse: {
        idRespuesta: '0',
        status: true
      },
      validarProductodeCompraRoaming: jasmine.createSpy('validarProductodeCompraRoaming').and.callFake((req: any, cb: Function) => cb()),
      validarRoamingActivo: jasmine.createSpy('validarRoamingActivo').and.callFake((req: any, cb: Function) => cb())
    };

    obtenerCategoriaServiceMock = {
      categoriaSeleccionada: null
    };

    servicioCompartidoMock = {
      msisdn: '999999999',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      tipoLinea: '1',
      tipoCliente: '1',
      tipoPermiso: '1',
      idProductoServicio: '51999999999',
      isAdmin: false,
      isONE: false,
      codigoPlanTarifario: 'PLAN01',
      idSesion: 'SESSION_TEST'
    };

    globalObjectServiceMock = {
      goToLink: jasmine.createSpy('goToLink')
    };

    uiServiceMock = {
      openPopup: jasmine.createSpy('openPopup')
    };

    validarDegradacionServiceMock = {
      validarDegradacionResponse: {
        idRespuesta: '0',
        degradado: true,
        IdentificadorUsuarioToBeRequestType: 'IDREQ'
      },
      validarDegradacionServ: jasmine.createSpy('validarDegradacionServ').and.callFake((cb: Function, req: any) => cb())
    };

    dataLayerServiceMock = {
      gtm_Event_categoria: jasmine.createSpy('gtm_Event_categoria'),
      gtm_Event_paquete_cambiar: jasmine.createSpy('gtm_Event_paquete_cambiar')
    };

    sessionServiceMock = {
      getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST')
    };

    component = new CategoriasComponent(
      productosOfertaServiceMock as ProductosOfertaService,
      productosFavoritosServiceMock as ProductosFavoritosService,
      wcmServiceMock as WcmService,
      methodsServiceMock as MethodsService,
      obtenerMetodosPagoServiceMock as ObtenerMetodosPagoService,
      popupServiceMock as PopupService,
      validarCompraRoamingServiceMock as ValidarCompraRoamingService,
      obtenerCategoriaServiceMock as ObtenerCategoriaService,
      servicioCompartidoMock as ServicioCompartidoService,
      globalObjectServiceMock as GlobalObjectService,
      uiServiceMock as UiServiceService,
      validarDegradacionServiceMock as ValidarDegradacionService,
      dataLayerServiceMock as DataLayerService,
      sessionServiceMock as SessionService
    );

    component.listaCategorias = [
      {
        codCategoria: '10',
        titulo: 'Categoria 10',
        catcEstado: '1',
        listaSubCategorias: null
      },
      {
        codCategoria: '20',
        titulo: 'Categoria 20',
        catcEstado: '1',
        listaSubCategorias: [
          {
            codCategoria: '201',
            titulo: 'Subcategoria 201'
          }
        ]
      }
    ];

    component.creditoSaldo = {
      lblSaldoPrepago: '10'
    };

    component.carouselAbierto = 'categorias';
    component.disabled = true;
    component.listaProductos = [];
    component.productoElegido = {
      codTipoLinea: '1',
      catvCodCategoria: '1',
      catnId: '2',
      idProductoDeCompra: '1001'
    };
  });

  function category(overrides: any = {}) {
    return {
      codCategoria: '10',
      titulo: 'Categoria Test',
      catcEstado: '1',
      listaSubCategorias: null,
      ...overrides
    };
  }

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit debe reaccionar a mensajes de popup: cerrar banner, regresar categorías y call to action válido', () => {
    spyOn(component, 'ocultarBannerTiendaClaro');
    spyOn(component, 'regresarCategorias');
    spyOn(component, 'seleccionarCat');

    component.listaCategorias = [category({ codCategoria: '15', titulo: 'Sociales' })];
    component.ngOnInit();

    closeBanner$.next('close_banner_tienda');
    currentMessage$.next(Constantes.popupCustomExceptions.go_back_to_categories);
    currentAction$.next('action_categorias_777_15');

    expect(component.ocultarBannerTiendaClaro).toHaveBeenCalled();
    expect(component.regresarCategorias).toHaveBeenCalled();
    expect(component.seleccionarCat).toHaveBeenCalledWith(component.listaCategorias[0], component.disabled);
  });

  it('ngOnInit debe limpiar action message cuando el call to action no encuentra categoría', () => {
    component.listaCategorias = [category({ codCategoria: '10' })];
    component.ngOnInit();

    currentAction$.next('action_categorias_777_99');

    expect(popupServiceMock.changeActionMessage).toHaveBeenCalledWith('');
  });

  it('ngOnChanges debe resetear flags cuando carouselAbierto no es categorias y ejecutar deepLink', () => {
    spyOn(component, 'deepLink');

    component.carouselAbierto = 'otro';
    component.todasCards = false;
    component.sinSubCategoria = true;
    component.conSubCategoria = true;
    component.roaming = true;
    component.eventos = true;
    component.listaProductos = [{ id: 1 }] as any;
    component.isLoadingCat = true;

    component.ngOnChanges();

    expect(component.todasCards).toBeTrue();
    expect(component.sinSubCategoria).toBeFalse();
    expect(component.conSubCategoria).toBeFalse();
    expect(component.roaming).toBeFalse();
    expect(component.eventos).toBeFalse();
    expect(component.listaProductos).toEqual([]);
    expect(component.isLoadingCat).toBeFalse();
    expect(component.deepLink).toHaveBeenCalled();
  });

  it('deepLink debe asignar categoria desde subcategoria cuando categoria viene vacía y seleccionar la categoría encontrada', () => {
    spyOn(component, 'seleccionarCat');

    component.categoria = '' as any;
    component.subcategoria = '10' as any;

    component.deepLink();

    expect(component.categoria).toBe('10');
    expect(component.seleccionarCat).toHaveBeenCalledWith(component.listaCategorias[0], true);
  });

  it('deepLink debe resolver subcategoría cuando la categoría tiene listaSubCategorias', () => {
    spyOn(component, 'seleccionarCat');

    component.categoria = '20' as any;
    component.subcategoria = '201' as any;

    component.deepLink();

    expect((component.subcategoria as any[])[0].codCategoria).toBe('201');
    expect(component.seleccionarCat).toHaveBeenCalledWith(component.listaCategorias[1], true);
  });

  it('validarDegradacion debe obtener medios de pago cuando la línea viene degradada', () => {
    component.listaProductos = [{ idProductoDeCompra: '9999' }] as any;
    component.productoElegido = {
      codTipoLinea: '2',
      catnId: '8',
      idProductoDeCompra: '1001',
      catvCodCategoria: '1'
    } as any;
    servicioCompartidoMock.tipoLinea = '2';
    servicioCompartidoMock.isONE = true;
    validarDegradacionServiceMock.validarDegradacionResponse = {
      idRespuesta: '0',
      degradado: true,
      IdentificadorUsuarioToBeRequestType: 'IDREQ'
    };

    component.validarDegradacion(true);

    expect(validarDegradacionServiceMock.validarDegradacionServ).toHaveBeenCalled();
    expect(component.reqValidarDegradacion.flagPivot).toBe('1');
    expect(obtenerMetodosPagoServiceMock.obtenerMetodosDePago).toHaveBeenCalledWith(component.productoElegido, '10', 'IDREQ');
    expect(component.listaMetodosPago.length).toBe(1);
    expect(component.mostrarMedioPagos).toBeTrue();
  });

  it('validarDegradacion debe mostrar popup no degradado cuando la línea no está degradada', fakeAsync(() => {
    component.productoElegido = {
      codTipoLinea: '1',
      catvCodCategoria: '1',
      catnId: '2',
      idProductoDeCompra: '1001'
    } as any;
    validarDegradacionServiceMock.validarDegradacionResponse = {
      idRespuesta: '0',
      degradado: false,
      IdentificadorUsuarioToBeRequestType: null
    };

    component.validarDegradacion(true);
    tick();

    expect(wcmServiceMock.loadDataIntoVariable).toHaveBeenCalledWith(
      environment.wcmResources.mensajeDegradacionesURL,
      'mensajeDegradaciones'
    );
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: 'desc movil',
      title: 'titulo1 titulo2',
      mainButtonBehavior: ButtonBehavior.SimplyCloseAndResetProducts
    }));
    expect(component.isLoadingMetodo).toBeFalse();
  }));

  it('validarDegradacion debe mostrar popup técnico cuando idRespuesta es distinto de 0', () => {
    validarDegradacionServiceMock.validarDegradacionResponse = {
      idRespuesta: '99',
      degradado: false,
      IdentificadorUsuarioToBeRequestType: null
    };

    component.validarDegradacion(true);

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      title: Constantes.WPSMensajeError.value.DEGRADACION_TITULO,
      content: Constantes.WPSMensajeError.value.DEGRADACION_MENSAJE
    }));
  });

  it('seleccionarCat debe cortar flujo y mostrar popup cuando roaming está deshabilitado', () => {
    methodsServiceMock.isRoamingCategoryEnabled.and.returnValue(false);
    const roamingCat = category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming, titulo: 'Roaming' });

    component.seleccionarCat(roamingCat, true);

    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      title: Constantes.WPSMensajeError.value.ROAMING_TITULO_MANTENIMIENTO,
      content: Constantes.WPSMensajeError.value.ROAMING_MENSAJE_MANTENIMIENTO
    }));
  });

  it('seleccionarCat debe manejar categoría con subcategorías', fakeAsync(() => {
    spyOn(document, 'getElementById').and.returnValue({} as any);
    const cat = category({
      codCategoria: '20',
      titulo: 'Categoria 20',
      listaSubCategorias: [{ codCategoria: '201' }]
    });
    spyOn(component.carouselAbiertoChange, 'emit');
    spyOn(component.categoriaSelect, 'emit');

    component.seleccionarCat(cat, true);
    tick(1000);

    expect(component.conSubCategoria).toBeTrue();
    expect(component.todasCards).toBeFalse();
    expect(obtenerCategoriaServiceMock.categoriaSeleccionada).toEqual(cat);
    expect(component.carouselAbiertoChange.emit).toHaveBeenCalledWith('categorias');
    expect(component.categoriaSelect.emit).toHaveBeenCalledWith(cat);
  }));

  it('seleccionarCat debe delegar a validarCompraRoaming cuando la categoría es roaming', () => {
    spyOn(component, 'validarCompraRoaming');
    const cat = category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming, titulo: 'Roaming' });

    component.seleccionarCat(cat, true);

    expect(component.validarCompraRoaming).toHaveBeenCalledWith(Constantes.WPSTipoClic.value.clicCategoria, cat);
  });

  it('seleccionarCat debe activar flujo de eventos cuando la categoría es compartir', fakeAsync(() => {
    spyOn(document, 'getElementById').and.returnValue({} as any);
    const cat = category({ codCategoria: Constantes.WPSCategoriasDeCompra.compartir, titulo: 'Compartir' });
    spyOn(component.carouselAbiertoChange, 'emit');
    spyOn(component.categoriaSelect, 'emit');

    component.seleccionarCat(cat, true);
    tick(1000);

    expect(component.eventos).toBeTrue();
    expect(component.categoriaEscogida).toEqual(cat);
    expect(component.carouselAbiertoChange.emit).toHaveBeenCalledWith('categorias');
    expect(component.categoriaSelect.emit).toHaveBeenCalledWith(cat);
  }));

  it('seleccionarCat debe obtener productos cuando la categoría no tiene subcategorías ni es roaming/eventos', fakeAsync(() => {
    spyOn(document, 'getElementById').and.returnValue({} as any);
    spyOn(component, 'obtenerProductos');
    const cat = category({ codCategoria: '10', titulo: 'Categoria 10', listaSubCategorias: null });

    component.seleccionarCat(cat, true);
    tick(1000);

    expect(component.isLoadingCat).toBeTrue();
    expect(component.obtenerProductos).toHaveBeenCalledWith(cat);
    expect(productosFavoritosServiceMock.flujoFav).toHaveBeenCalledWith('N');
  }));

  it('hasSubcategoriesButIsNotRoamingNorEventos, isCategoryRoaming e isCategoryEventos deben responder correctamente', () => {
    expect((component as any).hasSubcategoriesButIsNotRoamingNorEventos(category({ listaSubCategorias: [{ codCategoria: '1' }], codCategoria: '20' }))).toBeTrue();
    expect((component as any).isCategoryRoaming(category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming }))).toBeTrue();
    expect((component as any).isCategoryEventos(category({ codCategoria: Constantes.WPSCategoriasDeCompra.compartir }))).toBeTrue();
  });

  it('validarCompraRoaming debe asignar request y activar roaming cuando validaciones son exitosas', fakeAsync(() => {
    spyOn(document, 'getElementById').and.returnValue({} as any);
    const categoriaRoaming = category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming, titulo: 'Roaming' });
    spyOn(component.carouselAbiertoChange, 'emit');

    component.validarCompraRoaming(Constantes.WPSTipoClic.value.clicCategoria, categoriaRoaming);
    tick(1000);

    expect(sessionServiceMock.getSessionId).toHaveBeenCalled();
    expect(component.requestRoaming.tipoVal).toBe(Constantes.WPSTipoClic.value.clicCategoria);
    expect(component.requestRoaming.idProductoServicio).toBe('999999999');
    expect(component.requestRoaming.idSesion).toBe('SESSION_TEST');
    expect(validarCompraRoamingServiceMock.validarProductodeCompraRoaming).toHaveBeenCalled();
    expect(validarCompraRoamingServiceMock.validarRoamingActivo).toHaveBeenCalled();
    expect(component.roaming).toBeTrue();
    expect(component.carouselAbiertoChange.emit).toHaveBeenCalledWith('categorias');
  }));

  it('validarCompraRoaming debe emitir error de servicio y abrir popup según respuestas inválidas', () => {
    spyOn(component.flagErrorService, 'emit');

    validarCompraRoamingServiceMock.validarRoamingResponse = {
      idRespuesta: '5',
      errorService: true,
      mensaje: 'error'
    };

    component.validarCompraRoaming(
      Constantes.WPSTipoClic.value.clicCategoria,
      category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming })
    );
    expect(component.flagErrorService.emit).toHaveBeenCalledWith(true);

    validarCompraRoamingServiceMock.validarRoamingResponse = {
      idRespuesta: '6',
      errorService: false,
      mensaje: ''
    };
    component.validarCompraRoaming(
      Constantes.WPSTipoClic.value.clicCategoria,
      category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming })
    );
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      title: Constantes.WPSMensajeError.value.mensaje7
    }));

    validarCompraRoamingServiceMock.validarRoamingResponse = {
      idRespuesta: '-1',
      errorService: false,
      mensaje: ''
    };
    component.popUpGeneral = false;
    component.validarCompraRoaming(
      Constantes.WPSTipoClic.value.clicCategoria,
      category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming })
    );
    expect(component.popUpGeneral).toBeTrue();

    validarCompraRoamingServiceMock.validarRoamingResponse = {
      idRespuesta: '7',
      errorService: false,
      mensaje: 'mensaje custom'
    };
    component.validarCompraRoaming(
      Constantes.WPSTipoClic.value.clicCategoria,
      category({ codCategoria: Constantes.WPSCategoriasDeCompra.roaming })
    );
    expect(uiServiceMock.openPopup).toHaveBeenCalledWith(jasmine.objectContaining({
      content: 'mensaje custom',
      title: Constantes.WPSMensajeError.value.mensaje7
    }));
  });

  it('isDisplayableCategory debe ocultar categorías deshabilitadas o presentes en hidden list', () => {
    expect(component.isDisplayableCategory({ catcEstado: '0', codCategoria: '1' })).toBeFalse();
    const originalHidden = Constantes.WPSHiddenCategoriesInSeleccionaElPaqueteQueNecesitas;
    try {
      (Constantes as any).WPSHiddenCategoriesInSeleccionaElPaqueteQueNecesitas = ['11'];
      expect(component.isDisplayableCategory({ catcEstado: '1', codCategoria: '11' })).toBeFalse();
      expect(component.isDisplayableCategory({ catcEstado: '1', codCategoria: '22' })).toBeTrue();
    } finally {
      (Constantes as any).WPSHiddenCategoriesInSeleccionaElPaqueteQueNecesitas = originalHidden;
    }
  });

  it('regresarCategorias debe resetear estado y emitir subcategoría nula', () => {
    spyOn(component.compartirSubCat, 'emit');
    component.todasCards = false;
    component.sinSubCategoria = true;
    component.conSubCategoria = true;
    component.roaming = true;
    component.eventos = true;
    component.mostrarMedioPagos = true;
    obtenerCategoriaServiceMock.categoriaSeleccionada = { codCategoria: '10' };
    component.subCategoriEscogida = { codCategoria: '201' } as any;

    component.regresarCategorias();

    expect(component.todasCards).toBeTrue();
    expect(component.sinSubCategoria).toBeFalse();
    expect(component.conSubCategoria).toBeFalse();
    expect(component.roaming).toBeFalse();
    expect(component.eventos).toBeFalse();
    expect(component.mostrarMedioPagos).toBeFalse();
    expect(obtenerCategoriaServiceMock.categoriaSeleccionada).toBeNull();
    expect(component.subCategoriEscogida).toBeNull();
    expect(component.compartirSubCat.emit).toHaveBeenCalledWith(null);
  });

  it('obtenerProductos debe poblar listaProductos y activar sinSubCategoria', fakeAsync(() => {
    spyOn(document, 'getElementById').and.returnValue({} as any);

    component.obtenerProductos(category({ codCategoria: '10' }));
    tick();
    tick(1000);

    expect(productosOfertaServiceMock.obtenerOfertas).toHaveBeenCalled();
    expect(component.listaProductos.length).toBe(1);
    expect(component.isLoadingCat).toBeFalse();
    expect(component.todasCards).toBeFalse();
    expect(component.sinSubCategoria).toBeTrue();
  }));

  it('habilitarMetodoPago debe obtener métodos normalmente, validar degradación cuando tipoLinea es 2 o solo mostrar cuando no hay producto', () => {
    component.productoElegido = { idProductoDeCompra: '1001' } as any;
    servicioCompartidoMock.tipoLinea = '1';

    component.habilitarMetodoPago(true);
    expect(obtenerMetodosPagoServiceMock.obtenerMetodosDePago).toHaveBeenCalledWith(component.productoElegido, '10', component.identificadorUsuarioToBeRequestType);
    expect(component.mostrarMedioPagos).toBeTrue();
    expect(component.tipoMetodoPagoStar).toBe('2');

    spyOn(component, 'validarDegradacion');
    servicioCompartidoMock.tipoLinea = '2';
    component.habilitarMetodoPago(false);
    expect(component.validarDegradacion).toHaveBeenCalledWith(false);

    component.productoElegido = null;
    component.habilitarMetodoPago(true);
    expect(component.mostrarMedioPagos).toBeTrue();
  });

  it('compartirProdElegido, compartirProdElegidoSub, compartirEventoPro, compartirProdElegidoRoaming, compartirSubCategoria, habilitarConfirmacion y metodoSeleccionado deben emitir datos', () => {
    spyOn(component.productoSelect, 'emit');
    spyOn(component.categoriaSelect, 'emit');
    spyOn(component.compartirSubCat, 'emit');
    spyOn(component.mostrarConfirma, 'emit');
    spyOn(component.metodoseleccionado, 'emit');

    component.compartirProdElegido({ id: 'P1' } as any);
    expect(component.productoElegido).toEqual({ id: 'P1' } as any);
    expect(component.productoSelect.emit).toHaveBeenCalledWith({ id: 'P1' } as any);

    component.compartirProdElegidoSub({ id: 'P2' } as any);
    expect(component.productoSelect.emit).toHaveBeenCalledWith({ id: 'P2' } as any);

    component.compartirEventoPro({ oportunidad: { id: 'OP' }, evento: { id: 'EV' } });
    expect(component.productoSelect.emit).toHaveBeenCalledWith({ id: 'OP' } as any);
    expect(component.categoriaSelect.emit).toHaveBeenCalledWith({ id: 'EV' } as any);
    expect(obtenerCategoriaServiceMock.categoriaSeleccionada).toEqual({ id: 'EV' } as any);

    component.compartirProdElegidoRoaming({ id: 'R1' } as any);
    expect(component.productoElegido).toEqual({ id: 'R1' } as any);

    component.compartirSubCategoria({ id: 'S1' } as any);
    expect(component.compartirSubCat.emit).toHaveBeenCalledWith({ id: 'S1' } as any);

    component.habilitarConfirmacion(true);
    expect(component.mostrarConfirma.emit).toHaveBeenCalledWith(true);

    component.metodoSeleccionado({ id: 'M1' } as any);
    expect(component.metodoseleccionado.emit).toHaveBeenCalledWith({ id: 'M1' } as any);
  });

  it('visitTiendaClaro, cerrarPopUp, ocultarBannerTiendaClaro, loadScript y habilitarErrorServicio deben ejecutar acciones esperadas', () => {
    spyOn(component.flagErrorService, 'emit');
    spyOn(document, 'createElement').and.callFake(() => ({
      src: '',
      type: '',
      async: false
    } as any));
    const appendChildSpy = jasmine.createSpy('appendChild');
    spyOn(document, 'getElementsByTagName').and.callFake((tag: string) => {
      if (tag === 'script') {
        return [] as any;
      }
      if (tag === 'head') {
        return [{ appendChild: appendChildSpy }] as any;
      }
      return [] as any;
    });

    component.visitTiendaClaro();
    expect(dataLayerServiceMock.gtm_Event_paquete_cambiar).toHaveBeenCalled();
    expect(globalObjectServiceMock.goToLink).toHaveBeenCalled();

    component.popUpGeneral = true;
    component.cerrarPopUp(false);
    expect(component.popUpGeneral).toBeFalse();

    component.bannerTiendaClaro = true;
    component.ocultarBannerTiendaClaro();
    expect(component.bannerTiendaClaro).toBeFalse();

    component.loadScript();
    expect(appendChildSpy).toHaveBeenCalledTimes(2);

    component.habilitarErrorServicio(true);
    expect(component.flagErrorService.emit).toHaveBeenCalledWith(true);
  });
});