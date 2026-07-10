import { BehaviorSubject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';

import { ProductosComponent } from './productos.component';
import { WcmService } from './../../../services/wcm.service';
import { PopupService } from 'src/app/services/popup.service';
import { DataLayerService } from 'src/app/services/data-layer.service';
import { Constantes } from 'src/app/services/constants';

describe('ProductosComponent', () => {
  let component: ProductosComponent;
  let wcmServiceMock: any;
  let popupServiceMock: any;
  let dataLayerMock: any;
  let currentActionMessage$: BehaviorSubject<string>;
  let currentAction$: BehaviorSubject<boolean>;

  function buildProduct(overrides: any = {}) {
    return {
      idProductoDeCompra: '1001',
      idMetodoPago: '4',
      catnId: '2',
      catvCodCategoria: '1',
      catvTitulo: 'Paquetes de Internet',
      codigoProducto: 'MEGAS12',
      cantidadFavoritos: '3',
      vigencia: '5 días',
      precio: '5',
      nombreProducto: '1.3 GB x 5 días a S/5',
      listaCaracteristicasProducto: [
        { nombre: '1.3 GB', estilo: 'titulo_rojo' },
        { nombre: 'x 5 días', estilo: 'titulo_rojo' },
        { nombre: 'a S/5', estilo: 'texto_precio' }
      ],
      dedicatoria: {
        nombre_solicitante: 'Ana',
        nombre_destinatario: 'Luis',
        mensaje_opc: 'Hola'
      },
      ...overrides
    };
  }

  beforeEach(() => {
    currentActionMessage$ = new BehaviorSubject('');
    currentAction$ = new BehaviorSubject(false);

    wcmServiceMock = {
      terminos: {
        giftcard: {
          giftcard_5gb: 'giftcard_5gb',
          giftcard_10gb: 'giftcard_10gb',
          giftcard_30gb: 'giftcard_30gb',
          giftcard_30gb_pack_video: 'giftcard_30gb_pack_video',
          giftcard_facebook: 'giftcard_facebook',
          giftcard_instagram: 'giftcard_instagram',
          giftcard_whatsapp: 'giftcard_whatsapp'
        }
      },
      listaVideos: [
        { titulo: 'Pelicula 1', detalle: 'Detalle 1' },
        { titulo: 'Pelicula 2', detalle: 'Detalle 2' }
      ],
      configMusicaWCM: [
        { identificadorBD: 'MUSIC01', detailFeatures: 'uno|dos|tres' }
      ],
      listaPaquetesGamer: [
        { idProductoDeCompra: 'GAMER01', detailFeatures: 'uno|dos' }
      ],
      configCoberturaWCM: [
        { idProductoDeCompra: 'COB01', title: 'Cobertura Test' }
      ],
      listaPaquetesEtiquetados: [
        {
          fechaHoraInicio: '01/01/2024 00:00',
          fechaHoraFin: '31/12/2099 23:59',
          lista_ids: '1001,1002',
          titulo: 'Promo Flash',
          subtitulo: 'Mega Bono'
        },
        {
          fechaHoraInicio: '01/01/2020 00:00',
          fechaHoraFin: '01/01/2021 00:00',
          lista_ids: '9999',
          titulo: 'Promo Expirada',
          subtitulo: 'No aplica'
        }
      ]
    };

    popupServiceMock = {
      currentAction: currentAction$.asObservable(),
      currentActionMessage: currentActionMessage$.asObservable(),
      changeState: jasmine.createSpy('changeState'),
      changeActionMessage: jasmine.createSpy('changeActionMessage')
    };

    dataLayerMock = {
      gtm_view_item_list_comprass: jasmine.createSpy('gtm_view_item_list_comprass'),
      gtm_view_item_list_compras_gift: jasmine.createSpy('gtm_view_item_list_compras_gift'),
      gtm_view_item_list_compras: jasmine.createSpy('gtm_view_item_list_compras'),
      gtm_Event_paquete_pelicula: jasmine.createSpy('gtm_Event_paquete_pelicula'),
      gtm_Event_paquete_gift: jasmine.createSpy('gtm_Event_paquete_gift'),
      gtm_Event_paquete: jasmine.createSpy('gtm_Event_paquete'),
      gtm_Event_paquete_cambiar_deep: jasmine.createSpy('gtm_Event_paquete_cambiar_deep'),
      gtm_Event_paquete_cambiar: jasmine.createSpy('gtm_Event_paquete_cambiar')
    };

    component = new ProductosComponent(
      wcmServiceMock as WcmService,
      popupServiceMock as PopupService,
      dataLayerMock as DataLayerService
    );

    component.listaProductos = [buildProduct(), buildProduct({ idProductoDeCompra: '1002' })];
    component.colorCat = '1';
    component.pasoNumero = '3';
    component.idProductoElegido = 0 as any;
    component.categoriaEscogida = { codCategoria: '1' } as any;
    component.paqueteIlimitado = false;
    component.isDeepLink = false;
  });

  it('debe crearse correctamente con constantes esperadas', () => {
    expect(component).toBeTruthy();
    expect(component.VALID_MAIL_REGEX).toBe(Constantes.emailRegex);
    expect(component.MENSAJE_GIFTCARD_MAXLENGTH).toBe(Constantes.mensajeGiftcardMaxLength);
  });

  it('ngOnInit debe disparar datalayer default, filtrar promociones y reaccionar a currentAction/currentActionMessage', () => {
    spyOn(component, 'regresarProductos');

    component.ngOnInit();
    expect(dataLayerMock.gtm_view_item_list_compras).toHaveBeenCalledWith(component.listaProductos);
    expect(component.terminosGiftCards).toEqual(wcmServiceMock.terminos.giftcard);
    expect(component.paquetesEtiquetadosFiltrado.length).toBe(1);

    currentAction$.next(true);
    expect(component.regresarProductos).toHaveBeenCalled();
    expect(popupServiceMock.changeState).toHaveBeenCalledWith(false);

    currentActionMessage$.next('action_categorias_777_1002');
    expect(component.defaultSelection).toBe('777');

    currentActionMessage$.next('otro_mensaje');
    expect(component.defaultSelection).toBe('');
  });

  it('ngOnInit debe usar datalayer de gift cards cuando catnId es 62 o 63', () => {
    component.listaProductos = [buildProduct({ catnId: '62' })];

    component.ngOnInit();

    expect(dataLayerMock.gtm_view_item_list_compras_gift).toHaveBeenCalledWith(component.listaProductos);
  });

  it('ngOnInit con colorCat 13 debe construir listaPeliculasWCM y disparar vista de películas', () => {
    component.colorCat = '13';
    component.listaProductos = [buildProduct({ catnId: '8', precio: '7', nombreProducto: 'Película X' })];

    component.ngOnInit();

    expect(component.precioPelicula).toBe('7');
    expect(component.listaPeliculasWCM.length).toBe(2);
    expect(component.listaPeliculasWCM[0].wcm).toEqual(wcmServiceMock.listaVideos[0]);
    expect(dataLayerMock.gtm_view_item_list_comprass).toHaveBeenCalledWith(component.listaPeliculasWCM);
  });

  it('ngOnInit con colorCat 25 debe asociar WCM de música separando detailFeatures', () => {
    component.colorCat = '25';
    component.listaProductos = [buildProduct({ codigoProducto: 'MUSIC01' })];

    component.ngOnInit();

    expect(component.listaProductos[0].wcmItem).toBeTruthy();
    expect(component.listaProductos[0].wcmItem.detailFeatures).toEqual(['uno', 'dos', 'tres']);
  });

  it('ngOnInit con colorCat 95 debe asociar WCM gamer y con colorCat 51 debe activar cobertura', () => {
    component.colorCat = '95';
    component.listaProductos = [buildProduct({ idProductoDeCompra: 'GAMER01' })];

    component.ngOnInit();

    expect(component.listaProductos[0].wcmItem).toBeTruthy();
    expect(component.listaProductos[0].wcmItem.detailFeatures).toEqual(['uno', 'dos']);

    component = new ProductosComponent(
      wcmServiceMock as WcmService,
      popupServiceMock as PopupService,
      dataLayerMock as DataLayerService
    );
    component.listaProductos = [buildProduct({ idProductoDeCompra: 'COB01' })];
    component.colorCat = '51';
    component.idProductoElegido = 0 as any;
    component.categoriaEscogida = { codCategoria: '51' } as any;
    component.paqueteIlimitado = false;
    component.isDeepLink = false;

    component.ngOnInit();

    expect(component.showCoberturaPaquetesWCM).toBeTrue();
    expect(component.listaProductos[0].wcmItem).toEqual(wcmServiceMock.configCoberturaWCM[0]);
  });

  it('ngOnInit default debe construir listaProductosCaraOrdenado y auto seleccionar producto si idProductoElegido existe', () => {
    spyOn(component, 'escogerProd');
    component.idProductoElegido = '1002' as any;

    component.ngOnInit();

    expect(component.listaProductosCaraOrdenado.length).toBe(2);
    expect(component.listaProductosCaraOrdenado[0].listaCaracteristicasProducto.length).toBeGreaterThan(0);
    expect(component.escogerProd).toHaveBeenCalledWith(component.listaProductos[1]);
  });

  it('ngAfterViewChecked debe seleccionar producto por defaultSelection y limpiar mensaje', fakeAsync(() => {
    component.ngOnInit();
    spyOn(component, 'escogerProd');
    component.defaultSelection = '1001';

    component.ngAfterViewChecked();
    tick();

    expect(component.escogerProd).toHaveBeenCalledWith(component.listaProductos[0]);
    expect(component.defaultSelection).toBe('');
    expect(popupServiceMock.changeActionMessage).toHaveBeenCalledWith('');
  }));

  it('ngAfterViewChecked debe seleccionar primera película WCM cuando colorCat es videos', fakeAsync(() => {
    component.colorCat = Constantes.WPSCategoriasDeCompra.videos as any;
    component.listaPeliculasWCM = [buildProduct({ idProductoDeCompra: 'PELI01' })];
    component.listaProductos = [buildProduct({ idProductoDeCompra: 'PELI01' })];
    spyOn(component, 'escogerProd');
    component.defaultSelection = 'PELI01';

    component.ngAfterViewChecked();
    tick();

    expect(component.escogerProd).toHaveBeenCalledWith(component.listaPeliculasWCM[0]);
    expect(component.defaultSelection).toBe('');
  }));

  it('encontrarProducto, separarLineas e isDesktop deben responder correctamente', () => {
    expect(component.encontrarProducto('1002')).toEqual(component.listaProductos[1]);
    expect(component.encontrarProducto('9999')).toBeUndefined();
    expect(component.separarLineas('a|b|c')).toEqual(['a', 'b', 'c']);
    expect(component.separarLineas(['x', 'y'])).toEqual(['x', 'y']);

    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 800 });
    expect(component.isDesktop()).toBeTrue();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 700 });
    expect(component.isDesktop()).toBeFalse();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalInnerWidth });
  });

  it('escogerProd debe marcar producto genérico, emitir cambios y usar datalayer por defecto', fakeAsync(() => {
    component.ngOnInit();
    const previousEl: any = { classList: { remove: jasmine.createSpy('remove') } };
    spyOn(document, 'getElementById').and.returnValue(previousEl);
    spyOn(component.compartirProductoElegidoChange, 'emit');
    spyOn(component.productoElegidoChange, 'emit');

    component.productoEscogido = component.listaProductos[0];
    component.idProdEscogido = component.listaProductos[0].idProductoDeCompra;

    const selected = buildProduct({
      idProductoDeCompra: '1002',
      listaCaracteristicasProducto: [
        { nombre: '1.3 GB', estilo: 'titulo_rojo' },
        { nombre: 'x 5 días', estilo: 'titulo_rojo' },
        { nombre: 'a s/5', estilo: 'texto_precio' }
      ]
    });
    component.listaProductos = [component.listaProductos[0], selected];
    component.listaProductosCaraOrdenado = [
      { idProductoDeCompra: '1001', listaCaracteristicasProducto: [] },
      { idProductoDeCompra: '1002', listaCaracteristicasProducto: [{ nombre: 'cara 1' }, { nombre: 'cara 2' }] }
    ] as any;

    component.escogerProd(selected);
    tick();

    expect(dataLayerMock.gtm_Event_paquete).toHaveBeenCalled();
    expect(previousEl.classList.remove).toHaveBeenCalled();
    expect(component.idProdEscogido).toBe('1002');
    expect(component.productoEscogido).toEqual(selected);
    expect(component.todasProd).toBeFalse();
    expect(component.todasPelis).toBeFalse();
    expect(component.todasMusica).toBeFalse();
    expect(component.todasGamer).toBeFalse();
    expect(component.todasCobInt).toBeFalse();
    expect(component.productoEscogidoCaraOrdenado).toEqual(component.listaProductosCaraOrdenado[1]);
    expect(component.compartirProductoElegidoChange.emit).toHaveBeenCalledWith(selected);
    expect(component.productoElegidoChange.emit).toHaveBeenCalledWith(true);
  }));

  it('escogerProd debe usar datalayer de película y de gift card según catnId', () => {
    const fakeEl: any = { classList: { remove: jasmine.createSpy('remove') } };
    spyOn(document, 'getElementById').and.returnValue(fakeEl);

    component.productoEscogido = buildProduct({ idProductoDeCompra: 'previo' });
    component.idProdEscogido = 'previo';

    const peli = buildProduct({ catnId: '8', nombreProducto: 'Pelicula X', vigencia: 'Semanal', precio: '7' });
    component.escogerProd(peli);
    expect(dataLayerMock.gtm_Event_paquete_pelicula).toHaveBeenCalledWith('compras_producto_click', 'Pelicula X', 'semanal', '70');

    const gift = buildProduct({ catnId: '62', nombreProducto: 'Gift Card 5GB', vigencia: '30 días', precio: '10' });
    component.escogerProd(gift);
    expect(dataLayerMock.gtm_Event_paquete_gift).toHaveBeenCalledWith('compras_producto_click', 'Gift Card 5GB', '30 días', '10');
  });

  it('regresarProductos debe resetear flags, limpiar dedicatoria y emitir null', () => {
    spyOn(component.compartirProductoElegidoChange, 'emit');
    spyOn(component.productoElegidoChange, 'emit');
    component.isDeepLink = true;
    component.productoEscogido = buildProduct();
    component.todasProd = false;
    component.todasPelis = false;
    component.todasMusica = false;
    component.todasGamer = false;
    component.todasCobInt = false;
    component.mostrarInfoGift = true;

    component.regresarProductos();

    expect(dataLayerMock.gtm_Event_paquete_cambiar_deep).toHaveBeenCalledWith('compras_producto_click', 'cambiar', 'deeplink');
    expect(component.productoEscogido.dedicatoria).toEqual({
      nombre_solicitante: '',
      nombre_destinatario: '',
      mensaje_opc: ''
    });
    expect(component.todasProd).toBeTrue();
    expect(component.todasPelis).toBeTrue();
    expect(component.todasMusica).toBeTrue();
    expect(component.todasGamer).toBeTrue();
    expect(component.todasCobInt).toBeTrue();
    expect(component.mostrarInfoGift).toBeFalse();
    expect(component.compartirProductoElegidoChange.emit).toHaveBeenCalledWith(null);
    expect(component.productoElegidoChange.emit).toHaveBeenCalledWith(false);
  });

  it('limpiarDedicatoria no debe fallar si el producto no tiene dedicatoria', () => {
    component.productoEscogido = buildProduct({ dedicatoria: null });
    component.limpiarDedicatoria();
    expect(component.productoEscogido.dedicatoria).toBeNull();
  });

  it('mostrarConGift debe asignar terminos y mostrar popup para diferentes gift cards', () => {
    component.terminosGiftCards = wcmServiceMock.terminos.giftcard;

    component.mostrarConGift({ nombreProducto: 'Gift Card 5GB' });
    expect(component.terminosProducto).toBe('giftcard_5gb');
    expect(component.mostrarConsideracionesGift).toBeTrue();

    component.mostrarConGift({ nombreProducto: 'Gift Card WhatsApp 12' });
    expect(component.terminosProducto).toBe('giftcard_whatsapp');
  });

  it('mostrarConPelicula, mostrarConMusica, mostrarGamer y mostrarCoberturaInt deben setear popups y flags', () => {
    component.mostrarConPelicula({ idProductoDeCompra: 'P1' });
    expect(component.pelicularPop).toEqual({ idProductoDeCompra: 'P1' } as any);
    expect(component.idPeliculaPop).toBe('P1');
    expect(component.mostrarVerMasPeliculas).toBeTrue();

    component.mostrarConMusica({ idProductoDeCompra: 'M1' });
    expect(component.musicaPop).toEqual({ idProductoDeCompra: 'M1' } as any);
    expect(component.idMusicaPop).toBe('M1');
    expect(component.mostrarVerMasMusica).toBeTrue();

    component.mostrarGamer({ idProductoDeCompra: 'G1' });
    expect(component.gamerPop).toEqual({ idProductoDeCompra: 'G1' } as any);
    expect(component.idGamerPop).toBe('G1');
    expect(component.mostrarVerMasGamer).toBeTrue();

    component.mostrarCoberturaInt({ idProductoDeCompra: 'C1' });
    expect(component.cobIntPop).toEqual({ idProductoDeCompra: 'C1' } as any);
    expect(component.idCobIntPop).toBe('C1');
    expect(component.mostrarVerMasCobInt).toBeTrue();
  });

  it('cerrarPopUp y verMasMo deben cambiar flags visuales', () => {
    component.mostrarConsideracionesGift = true;
    component.mostrarVerMasPeliculas = true;
    component.mostrarVerMasMusica = true;
    component.mostrarVerMasGamer = true;
    component.mostrarVerMasCobInt = true;
    component.verMasMobile = true;

    component.cerrarPopUp();

    expect(component.mostrarConsideracionesGift).toBeFalse();
    expect(component.mostrarVerMasPeliculas).toBeFalse();
    expect(component.mostrarVerMasMusica).toBeFalse();
    expect(component.mostrarVerMasGamer).toBeFalse();
    expect(component.mostrarVerMasCobInt).toBeFalse();
    expect(component.verMasMobile).toBeFalse();

    component.verMasMo();
    expect(component.verMasMobile).toBeTrue();
  });

  it('escogerPeli, escogerMusica, escogerGamer y escogerCobInt deben seleccionar solo cuando la vista total está activa', () => {
    spyOn(component, 'escogerProd');
    component.pelicularPop = { idProductoDeCompra: 'P1' } as any;
    component.musicaPop = { idProductoDeCompra: 'M1' } as any;
    component.gamerPop = { idProductoDeCompra: 'G1' } as any;
    component.cobIntPop = { idProductoDeCompra: 'C1' } as any;

    component.todasPelis = true;
    component.escogerPeli();
    expect(component.escogerProd).toHaveBeenCalledWith(component.pelicularPop);
    expect(component.mostrarVerMasPeliculas).toBeFalse();

    component.todasMusica = true;
    component.escogerMusica();
    expect(component.escogerProd).toHaveBeenCalledWith(component.musicaPop);
    expect(component.mostrarVerMasMusica).toBeFalse();

    component.todasGamer = true;
    component.escogerGamer();
    expect(component.escogerProd).toHaveBeenCalledWith(component.gamerPop);
    expect(component.mostrarVerMasGamer).toBeFalse();

    component.todasCobInt = true;
    component.escogerCobInt();
    expect(component.escogerProd).toHaveBeenCalledWith(component.cobIntPop);
    expect(component.mostrarVerMasCobInt).toBeFalse();
  });

  it('obtenerEstiloCat debe retornar mapa de estilos incluyendo color precio', () => {
    component.colorCat = '51';
    const estilos = component.obtenerEstiloCat({ estilo: 'texto_precio destacado' });

    expect(estilos['texto_precio destacado']).toBeTrue();
    expect(estilos['color_51_precio']).toBeTrue();
  });

  it('PaquetesPromocionados, createPromoWCMDate y ValidarEtiquetado deben filtrar y resolver promociones activas', () => {
    const fecha = component.createPromoWCMDate('15/06/2026 13:45');
    expect(fecha.getFullYear()).toBe(2026);
    expect(fecha.getMonth()).toBe(5);
    expect(fecha.getDate()).toBe(15);
    expect(fecha.getHours()).toBe(13);
    expect(fecha.getMinutes()).toBe(45);

    component.PaquetesPromocionados();
    expect(component.paquetesEtiquetadosFiltrado.length).toBe(1);
    expect(component.paquetesEtiquetadosFiltrado[0].titulo).toBe('Promo Flash');

    expect(component.ValidarEtiquetado('1002')).toBeTrue();
    expect(component.info).toEqual(['Promo', 'Flash']);
    expect(component.info2).toEqual(['Mega', 'Bono']);

    expect(component.ValidarEtiquetado('9999-no')).toBeFalse();
  });
});