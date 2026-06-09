import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';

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

describe('CategoriasComponent', () => {
  let component: CategoriasComponent;
  let fixture: ComponentFixture<CategoriasComponent>;

  const popupServiceMock = {
    currentCloseTiendaVirtualMessage: new BehaviorSubject(''),
    currentMessage: new BehaviorSubject(''),
    currentActionMessage: new BehaviorSubject(''),
    changeActionMessage: jasmine.createSpy('changeActionMessage')
  };

  const productosOfertaServiceMock = {
    obtenerOfertas: jasmine.createSpy('obtenerOfertas').and.returnValue(Promise.resolve([]))
  };

  const productosFavoritosServiceMock = {
    flujoFav: jasmine.createSpy('flujoFav')
  };

  const wcmServiceMock = {
    mensajeDegradaciones: null,
    listaRecomendado: [],
    loadDataIntoVariable: jasmine.createSpy('loadDataIntoVariable').and.returnValue(Promise.resolve()),
    getMensajeDegradacionesPaqueteInalambrico: jasmine.createSpy('getMensajeDegradacionesPaqueteInalambrico').and.returnValue({
      descripcionError: 'desc',
      titulo1Error: 'titulo1',
      titulo2Error: 'titulo2'
    }),
    getMensajeDegradacionesFijo: jasmine.createSpy('getMensajeDegradacionesFijo').and.returnValue({
      descripcionError: 'desc',
      titulo1Error: 'titulo1',
      titulo2Error: 'titulo2'
    }),
    getMensajeDegradacionesMovil: jasmine.createSpy('getMensajeDegradacionesMovil').and.returnValue({
      descripcionError: 'desc',
      titulo1Error: 'titulo1',
      titulo2Error: 'titulo2'
    })
  };

  const methodsServiceMock = {
    isRoamingCategoryEnabled: jasmine.createSpy('isRoamingCategoryEnabled').and.returnValue(true),
    scroll: jasmine.createSpy('scroll')
  };

  const obtenerMetodosPagoServiceMock = {
    obtenerMetodosDePago: jasmine.createSpy('obtenerMetodosDePago').and.returnValue(
      of({
        listMetodoPago: [],
        idRespuesta: '0',
        flagPaqueteIlimitado: 'false',
        tipoMetodoPagoStar: null
      })
    )
  };

  const validarCompraRoamingServiceMock = {
    validarRoamingResponse: {
      idRespuesta: '0',
      errorService: false,
      mensaje: ''
    },
    validarRoamingActivoResponse: {
      idRespuesta: '0',
      status: true
    },
    validarProductodeCompraRoaming: jasmine.createSpy('validarProductodeCompraRoaming').and.callFake((req, cb) => cb()),
    validarRoamingActivo: jasmine.createSpy('validarRoamingActivo').and.callFake((req, cb) => cb())
  };

  const obtenerCategoriaServiceMock = {
    categoriaSeleccionada: null
  };

  const servicioCompartidoMock = {
    msisdn: '999999999',
    tipoDocumento: 'DNI',
    numeroDocumento: '12345678',
    tipoLinea: '1',
    tipoCliente: '1',
    tipoPermiso: '1',
    idProductoServicio: '51999999999',
    isAdmin: false,
    isONE: false,
    codigoPlanTarifario: '',
    idSesion: 'SESSION_TEST'
  };

  const globalObjectServiceMock = {
    goToLink: jasmine.createSpy('goToLink')
  };

  const uiServiceMock = {
    openPopup: jasmine.createSpy('openPopup')
  };

  const validarDegradacionServiceMock = {
    validarDegradacionResponse: {
      idRespuesta: '0',
      degradado: true,
      IdentificadorUsuarioToBeRequestType: null
    },
    validarDegradacionServ: jasmine.createSpy('validarDegradacionServ').and.callFake((cb, req) => cb())
  };

  const dataLayerServiceMock = {
    gtm_Event_categoria: jasmine.createSpy('gtm_Event_categoria'),
    gtm_Event_paquete_cambiar: jasmine.createSpy('gtm_Event_paquete_cambiar')
  };

  const sessionServiceMock = {
    getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoriasComponent],
      providers: [
        { provide: ProductosOfertaService, useValue: productosOfertaServiceMock },
        { provide: ProductosFavoritosService, useValue: productosFavoritosServiceMock },
        { provide: WcmService, useValue: wcmServiceMock },
        { provide: MethodsService, useValue: methodsServiceMock },
        { provide: ObtenerMetodosPagoService, useValue: obtenerMetodosPagoServiceMock },
        { provide: PopupService, useValue: popupServiceMock },
        { provide: ValidarCompraRoamingService, useValue: validarCompraRoamingServiceMock },
        { provide: ObtenerCategoriaService, useValue: obtenerCategoriaServiceMock },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock },
        { provide: GlobalObjectService, useValue: globalObjectServiceMock },
        { provide: UiServiceService, useValue: uiServiceMock },
        { provide: ValidarDegradacionService, useValue: validarDegradacionServiceMock },
        { provide: DataLayerService, useValue: dataLayerServiceMock },
        { provide: SessionService, useValue: sessionServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CategoriasComponent);
    component = fixture.componentInstance;

    component.listaCategorias = [
      {
        codCategoria: '10',
        titulo: 'Categoria 10',
        listaSubCategorias: null
      },
      {
        codCategoria: '20',
        titulo: 'Categoria 20',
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
  });

  it('debe asignar categoria desde subcategoria en deepLink cuando categoria viene vacía y seleccionar la categoria encontrada', () => {
    spyOn(component, 'seleccionarCat');

    component.categoria = '';
    component.subcategoria = '10';

    component.deepLink();

    expect(component.categoria).toEqual('10');
    expect(component.seleccionarCat).toHaveBeenCalledWith(component.listaCategorias[0], true);
  });

  it('debe resetear flags cuando carouselAbierto no es categorias en ngOnChanges y ejecutar deepLink', () => {
    spyOn(component, 'deepLink');

    component.carouselAbierto = 'otro';
    component.todasCards = false;
    component.sinSubCategoria = true;
    component.conSubCategoria = true;
    component.roaming = true;
    component.eventos = true;
    component.listaProductos = [{ id: 1 }];
    component.isLoadingCat = true;

    component.ngOnChanges();

    expect(component.todasCards).toBe(true);
    expect(component.sinSubCategoria).toBe(false);
    expect(component.conSubCategoria).toBe(false);
    expect(component.roaming).toBe(false);
    expect(component.eventos).toBe(false);
    expect(component.listaProductos).toEqual([]);
    expect(component.isLoadingCat).toBe(false);
    expect(component.deepLink).toHaveBeenCalled();
  });

  it('debe ocultar el banner de Tienda Claro', () => {
    component.bannerTiendaClaro = true;

    component.ocultarBannerTiendaClaro();

    expect(component.bannerTiendaClaro).toBe(false);
  });

  it('debe asignar idSesion y datos requestRoaming al validar compra roaming', () => {
    const categoriaRoaming = {
      codCategoria: Constantes.WPSCategoriasDeCompra.roaming,
      titulo: 'Roaming'
    };

    component.requestRoaming = {
      tipoVal: null,
      zone_code: null,
      tipoRoming: null,
      vigenciaProducto: null,
      idProductoDeCompra: null
    };

    component.validarCompraRoaming(Constantes.WPSTipoClic.value.clicCategoria, categoriaRoaming);

    expect(sessionServiceMock.getSessionId).toHaveBeenCalled();
    expect(component.requestRoaming.tipoVal).toEqual(Constantes.WPSTipoClic.value.clicCategoria);
    expect(component.requestRoaming.idProductoServicio).toEqual(servicioCompartidoMock.msisdn);
    expect(component.requestRoaming.tipoDocumento).toEqual(servicioCompartidoMock.tipoDocumento);
    expect(component.requestRoaming.numeroDocumento).toEqual(servicioCompartidoMock.numeroDocumento);
    expect(component.requestRoaming.tipoLinea).toEqual(servicioCompartidoMock.tipoLinea);
    expect(component.requestRoaming.tipoCliente).toEqual(servicioCompartidoMock.tipoCliente);
    expect(component.requestRoaming.idCuenta).toEqual('134');
    expect(component.requestRoaming.idRecibo).toEqual('134');
    expect(component.requestRoaming.flagPivot).toEqual('0');
    expect(component.requestRoaming.idSesion).toEqual('SESSION_TEST');
    expect(component.requestRoaming.tipoPermiso).toEqual(servicioCompartidoMock.tipoPermiso);
    expect(validarCompraRoamingServiceMock.validarProductodeCompraRoaming).toHaveBeenCalled();
  });
});