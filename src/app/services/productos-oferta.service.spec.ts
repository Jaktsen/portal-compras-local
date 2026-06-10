import { of, throwError } from 'rxjs';

import { ProductosOfertaService } from './productos-oferta.service';
import { WefClientService } from '../core/http/wef-client.service';
import { MethodsService } from './methods.service';
import { WcmService } from './wcm.service';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';
import { Constantes } from './constants';
import { environment } from 'src/environments/environment';

describe('ProductosOfertaService', () => {
  let service: ProductosOfertaService;
  let wefClientMock: jasmine.SpyObj<WefClientService>;
  let methodsMock: jasmine.SpyObj<MethodsService>;
  let wcmMock: any;
  let servicioCompartidoMock: any;

  beforeEach(() => {
    wefClientMock = jasmine.createSpyObj('WefClientService', ['post']);
    methodsMock = jasmine.createSpyObj('MethodsService', ['converToArray', 'isCurrentCategoryGiftCard']);
    wcmMock = {
      listaGiftCards: []
    };
    servicioCompartidoMock = {
      msisdn: '999999999',
      codigoPlanTarifario: 'PLAN001',
      codigoPlanComercial: 'COM001',
      idSesion: 'SESSION_TEST',
      contractNumber: 'CONTRACT_001'
    };

    methodsMock.converToArray.and.callFake((value: any) => Array.isArray(value) ? value : [value]);
    methodsMock.isCurrentCategoryGiftCard.and.returnValue(false);

    if (console.log) {
      spyOn(console, 'log');
    }
    if (console.table) {
      spyOn(console, 'table');
    }
    if (console.groupEnd) {
      spyOn(console, 'groupEnd');
    }

    service = new ProductosOfertaService(
      wefClientMock,
      methodsMock,
      wcmMock as WcmService,
      servicioCompartidoMock as ServicioCompartidoService
    );
  });

  function buildProducto(overrides: any = {}) {
    return {
      idProductoDeCompra: '1001',
      nombreProducto: 'Producto Test',
      codTipoLinea: '1',
      catvCodCategoria: '1',
      catnId: '2',
      catvTitulo: 'Paquetes',
      listaCaracteristicasProducto: [
        { nombre: 'x 5 dias', estilo: 'titulo_gris', orden: '2' },
        { nombre: '1.3 GB', estilo: 'titulo_rojo', orden: '1' },
        { nombre: 'a S/ 5', estilo: 'titulo_gris', orden: '3' }
      ],
      ...overrides
    };
  }

  function buildResponse(listaProductosDeCompra: any, idRespuesta: string = '0') {
    return {
      defaultServiceResponse: {
        idRespuesta
      },
      listaProductosDeCompra
    };
  }

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe obtener ofertas de categoria general y ordenar caracteristicas por orden', (done) => {
    const productos = [
      buildProducto({
        idProductoDeCompra: '1001',
        listaCaracteristicasProducto: [
          { nombre: 'a S/ 5', estilo: 'titulo_gris', orden: '3' },
          { nombre: '1.3 GB', estilo: 'titulo_rojo', orden: '1' },
          { nombre: 'x 5 dias', estilo: 'titulo_gris', orden: '2' }
        ]
      }),
      buildProducto({
        idProductoDeCompra: '1002',
        listaCaracteristicasProducto: [
          { nombre: 'a S/ 10', estilo: 'titulo_gris', orden: '3' },
          { nombre: '3 GB', estilo: 'titulo_rojo', orden: '1' },
          { nombre: 'x 10 dias', estilo: 'titulo_gris', orden: '2' }
        ]
      })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(productos)));

    const categoria = {
      idCategoriaDeCompra: '1',
      codCategoria: '1'
    };

    service.obtenerOfertas(categoria).subscribe((res: any[]) => {
      expect(wefClientMock.post).toHaveBeenCalledWith(
        environment.urlComprasyPAgosWef.obtenerOfertas,
        jasmine.anything()
      );
      expect(methodsMock.isCurrentCategoryGiftCard).toHaveBeenCalledWith(categoria);
      expect(res.length).toBe(2);
      expect(res[0].listaCaracteristicasProducto[0].orden).toBe('1');
      expect(res[0].listaCaracteristicasProducto[1].orden).toBe('2');
      expect(res[0].listaCaracteristicasProducto[2].orden).toBe('3');
      done();
    });
  });

  it('debe convertir listaProductosDeCompra a arreglo cuando el backend retorna un objeto', (done) => {
    const producto = buildProducto({ idProductoDeCompra: '2001' });
    wefClientMock.post.and.returnValue(of(buildResponse(producto)));

    service.obtenerOfertas({ idCategoriaDeCompra: '1', codCategoria: '1' }).subscribe((res: any[]) => {
      expect(res.length).toBe(1);
      expect(res[0].idProductoDeCompra).toBe('2001');
      done();
    });
  });

  it('debe entrar por rama de videos y retornar productos convertidos a arreglo', (done) => {
    const productos = [
      buildProducto({ idProductoDeCompra: '3001', catvCodCategoria: Constantes.WPSCategoriasDeCompra.videos }),
      buildProducto({ idProductoDeCompra: '3002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.videos })
    ];
    wefClientMock.post.and.returnValue(of(buildResponse(productos)));

    const categoriaVideos = {
      idCategoriaDeCompra: '13',
      codCategoria: Constantes.WPSCategoriasDeCompra.videos
    };

    service.obtenerOfertas(categoriaVideos).subscribe((res: any[]) => {
      expect(res.length).toBe(2);
      expect(res[0].idProductoDeCompra).toBe('3001');
      done();
    });
  });

  it('debe procesar productos giftcard asignando wcm, dedicatoria y ordenando por ordenOferta', (done) => {
    methodsMock.isCurrentCategoryGiftCard.and.returnValue(true);

    wcmMock.listaGiftCards = [
      { idProductoDeCompra: '5002', ordenOferta: '2', label: 'gift 2' },
      { idProductoDeCompra: '5001', ordenOferta: '1', label: 'gift 1' }
    ];

    const productos = [
      buildProducto({ idProductoDeCompra: '5002', catvCodCategoria: Constantes.WPSCategoriasDeCompra.gifCard }),
      buildProducto({ idProductoDeCompra: '5001', catvCodCategoria: Constantes.WPSCategoriasDeCompra.gifCard })
    ];

    wefClientMock.post.and.returnValue(of(buildResponse(productos)));

    const categoriaGift = {
      idCategoriaDeCompra: '50',
      codCategoria: Constantes.WPSCategoriasDeCompra.gifCard
    };

    service.obtenerOfertas(categoriaGift).subscribe((res: any[]) => {
      expect(res.length).toBe(2);
      expect(res[0].idProductoDeCompra).toBe('5001');
      expect(res[0].wcm.ordenOferta).toBe('1');
      expect(res[0].dedicatoria).toEqual({
        nombre_solicitante: '',
        nombre_destinatario: '',
        mensaje_opc: ''
      });
      expect(res[1].idProductoDeCompra).toBe('5002');
      done();
    });
  });

  it('debe agregar titulo_rojoMP a caracteristicas de paquetes exclusivos online prepago', (done) => {
    const productoExclusivo = buildProducto({
      idProductoDeCompra: '7001',
      codTipoLinea: String(Constantes.WPSTipoLinea.prepago),
      catvCodCategoria: String(Constantes.WPSCategoriasDeCompra.paquetesExclusivosOnline),
      listaCaracteristicasProducto: [
        { nombre: '1 GB', estilo: 'titulo_rojo', orden: '1' },
        { nombre: 'x 5 dias', estilo: 'titulo_gris', orden: '2' }
      ]
    });

    wefClientMock.post.and.returnValue(of(buildResponse([productoExclusivo])));

    service.obtenerOfertas({ idCategoriaDeCompra: '1', codCategoria: '1' }).subscribe((res: any[]) => {
      expect(res.length).toBe(1);
      res[0].listaCaracteristicasProducto.forEach((caract: any) => {
        expect(caract.estilo.indexOf('titulo_rojoMP')).toBeGreaterThan(-1);
      });
      done();
    });
  });

  it('debe retornar lista vacia cuando idRespuesta es diferente de 0', (done) => {
    wefClientMock.post.and.returnValue(of(buildResponse([], '1')));

    service.obtenerOfertas({ idCategoriaDeCompra: '1', codCategoria: '1' }).subscribe((res: any[]) => {
      expect(res).toEqual([]);
      done();
    });
  });

  it('debe manejar error del servicio devolviendo un flujo vacio', (done) => {
    wefClientMock.post.and.returnValue(throwError({ status: 500 }));

    let emitted = false;
    service.obtenerOfertas({ idCategoriaDeCompra: '1', codCategoria: '1' }).subscribe({
      next: () => {
        emitted = true;
      },
      complete: () => {
        expect(emitted).toBeFalse();
        done();
      }
    });
  });
});