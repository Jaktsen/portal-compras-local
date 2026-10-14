import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { ObtenerCategoriaService } from './obtener-categoria.service';
import { MethodsService } from './methods.service';
import { WcmService } from './wcm.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { environment } from 'src/environments/environment';
import { Constantes } from './constants';

class MethodsServiceStub {
  converToArray(value: any) {
    return Array.isArray(value)
      ? value
      : [value];
  }
}

class WcmServiceStub {
  whitelistConfig: any = [
    {
      canjeEventos: {
        allowedNumbers: [],
        state: '0'
      }
    },
    {},
    {},
    {},
    {
      favorites: {
        state: '0',
        allowedNumbers: []
      }
    },
    {},
    {},
    {
      claroVideos: {
        state: '1',
        allowedNumbers: []
      }
    },
    {},
    {},
    {},
    {
      gamer: {
        state: '0',
        allowedNumbers: []
      }
    }
  ];
}

class ServicioCompartidoStub {
  msisdn = '999999999';
  isAdmin: any = false;
  isONE = false;
  idProductoServicio = '';
  codigoPlanTarifario = '';
  codigoPlanComercial = '';
  tipoLinea = '';
  idSesion = '';
}

describe('ObtenerCategoriaService', () => {
  let service: ObtenerCategoriaService;
  let httpMock: HttpTestingController;
  let methodsService: MethodsServiceStub;
  let wcmService: WcmServiceStub;
  let servicioCompartido: ServicioCompartidoStub;

  const buildCategoria = (
    codCategoria: string,
    titulo: string = 'Categoria Test'
  ) => {
    return {
      idCategoria: codCategoria,
      codCategoria: codCategoria,
      titulo: titulo,
      logo: '',
      estado: '1',
      orden: '1',
      codigoCanal: '3',
      nombre: 'PORTALCOMPRAS',
      codigoTipoLinea: null,
      nombreTipoLinea: null,
      muestraCatePMegas: null,
      precioClaroPuntos: null,
      listaSubCategorias: null,
      listaCaracteristicas: null
    };
  };

  const buildRespuestaExitosa = (
    listaCategoriasDeCompra: any
  ) => {
    return {
      defaultServiceResponse: {
        categoria: null,
        idRespuesta: '0',
        mensaje: 'Consulta exitosa',
        excepcion: null,
        idTransaccional:
          '1b1beb7a-a927-4502-9a56-8336e4c65601',
        idSesion:
          '11aac8e7-ae86-4d3b-8bce-68f393d8ba84'
      },
      listaCategoriasDeCompra:
        listaCategoriasDeCompra
    };
  };

  const configurarWhitelistBase = () => {
    wcmService.whitelistConfig = [
      {
        canjeEventos: {
          allowedNumbers: [],
          state: '0'
        }
      },
      {},
      {},
      {},
      {
        favorites: {
          state: '0',
          allowedNumbers: []
        }
      },
      {},
      {},
      {
        claroVideos: {
          state: '1',
          allowedNumbers: []
        }
      },
      {},
      {},
      {},
      {
        gamer: {
          state: '0',
          allowedNumbers: []
        }
      }
    ];
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ObtenerCategoriaService,
        {
          provide: MethodsService,
          useClass: MethodsServiceStub
        },
        {
          provide: WcmService,
          useClass: WcmServiceStub
        },
        {
          provide: ServicioCompartidoService,
          useClass: ServicioCompartidoStub
        }
      ]
    });

    service = TestBed.get(
      ObtenerCategoriaService
    );

    httpMock = TestBed.get(
      HttpTestingController
    );

    methodsService = TestBed.get(
      MethodsService
    );

    wcmService = TestBed.get(
      WcmService
    );

    servicioCompartido = TestBed.get(
      ServicioCompartidoService
    );

    sessionStorage.clear();
    configurarWhitelistBase();
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('debe poblar listaProductosCompra cuando el servicio responde correctamente', (done) => {
    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '1',
        'Paquetes de Megas'
      )
    ]);

    service.obtenerCategoria(() => {
      expect(
        service.obtenerCategoriaResponse.idRespuesta
      ).toBe('0');

      expect(
        service.obtenerCategoriaResponse.errorService
      ).toBeFalse();

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra.length
      ).toBe(1);

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra[0]
          .codCategoria
      ).toBe('1');

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    expect(req.request.method).toBe('GET');

    req.flush(respuesta);
  });

  it('debe convertir una categoria individual a arreglo', (done) => {
    const categoriaIndividual =
      buildCategoria(
        '1',
        'Paquetes de Megas'
      );

    const respuesta =
      buildRespuestaExitosa(
        categoriaIndividual
      );

    spyOn(
      methodsService,
      'converToArray'
    ).and.callThrough();

    service.obtenerCategoria(() => {
      expect(
        methodsService.converToArray
      ).toHaveBeenCalledWith(
        categoriaIndividual
      );

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra
      ).toEqual([
        categoriaIndividual
      ]);

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe mantener listaProductosCompra vacia cuando listaCategoriasDeCompra es undefined', (done) => {
    const respuesta =
      buildRespuestaExitosa(undefined);

    service.obtenerCategoria(() => {
      expect(
        service.obtenerCategoriaResponse.idRespuesta
      ).toBe('0');

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra
      ).toEqual([]);

      expect(
        service.obtenerCategoriaResponse.errorService
      ).toBeFalse();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe conservar la lista vacia cuando idRespuesta es distinto de cero', (done) => {
    const respuesta = {
      defaultServiceResponse: {
        idRespuesta: '1',
        mensaje: 'Error funcional'
      },
      listaCategoriasDeCompra: [
        buildCategoria('1')
      ]
    };

    service.obtenerCategoria(() => {
      expect(
        service.obtenerCategoriaResponse.idRespuesta
      ).toBe('1');

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra
      ).toEqual([]);

      expect(
        service.obtenerCategoriaResponse.errorService
      ).toBeFalse();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe asignar idRespuesta null y procesar categorias cuando response no contiene defaultServiceResponse', (done) => {
    const respuesta = {listaCategoriasDeCompra: [buildCategoria('1')]};

    service.obtenerCategoria(() => {
      expect(service.obtenerCategoriaResponse.idRespuesta).toBeNull();

      expect(service.obtenerCategoriaResponse.listaProductosCompra.length).toBe(1);

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra[0]
          .codCategoria
      ).toBe('1');

      expect(service.obtenerCategoriaResponse.errorService).toBeFalse();

      done();
    });

    const req = httpMock.expectOne(environment.urlComprasyPAgosWef.obtenerCategoria);

    expect(req.request.method).toBe('GET');

    req.flush(respuesta);
  });

  it('debe marcar errorService en true cuando ocurre un error procesando la respuesta', (done) => {
    spyOn(
      methodsService,
      'converToArray'
    ).and.throwError('Error intencional procesando categorias');

    const respuesta = buildRespuestaExitosa([buildCategoria('1')]);

    service.obtenerCategoria(() => {
      expect(service.obtenerCategoriaResponse.idRespuesta).toBe('0');

      expect(service.obtenerCategoriaResponse.errorService).toBeTrue();

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra
      ).toEqual([]);

      done();
    });

    const req = httpMock.expectOne(environment.urlComprasyPAgosWef.obtenerCategoria);

    expect(req.request.method).toBe('GET');

    req.flush(respuesta);
  });

  it('debe marcar errorService en true cuando la petición falla', (done) => {
    service.obtenerCategoria(() => {
      expect(
        service.obtenerCategoriaResponse.errorService
      ).toBeTrue();

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra.length
      ).toBe(0);

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    expect(req.request.method).toBe('GET');

    req.error(
      new ErrorEvent(
        'error',
        {
          message: 'Unknown Error'
        }
      ),
      {
        status: 0,
        statusText: 'Unknown Error'
      }
    );
  });

  it('debe retirar Favoritos cuando la whitelist esta activa y la linea no esta permitida', (done) => {
    wcmService.whitelistConfig[4].favorites = {
      state: '1',
      allowedNumbers: [
        '911111111'
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '22',
        'Favoritos'
      ),
      buildCategoria(
        '1',
        'Paquetes'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '22'
        )
      ).toBeFalse();

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '1'
        )
      ).toBeTrue();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe conservar Favoritos cuando la whitelist esta activa y la linea esta permitida', (done) => {
    wcmService.whitelistConfig[4].favorites = {
      state: '1',
      allowedNumbers: [
        servicioCompartido.msisdn
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '22',
        'Favoritos'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(categorias.length).toBe(1);

      expect(
        categorias[0].codCategoria
      ).toBe('22');

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe retirar Claro Video cuando la whitelist esta desactivada y la linea no esta permitida', (done) => {
    wcmService.whitelistConfig[7].claroVideos = {
      state: '0',
      allowedNumbers: [
        '911111111'
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '13',
        'Claro Video'
      ),
      buildCategoria(
        '1',
        'Paquetes'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '13'
        )
      ).toBeFalse();

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '1'
        )
      ).toBeTrue();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe conservar Claro Video cuando la linea esta permitida', (done) => {
    wcmService.whitelistConfig[7].claroVideos = {
      state: '0',
      allowedNumbers: [
        servicioCompartido.msisdn
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '13',
        'Claro Video'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(categorias.length).toBe(1);

      expect(
        categorias[0].codCategoria
      ).toBe('13');

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe retirar Gamer cuando la whitelist esta activa y la linea no esta permitida', (done) => {
    wcmService.whitelistConfig[11].gamer = {
      state: '1',
      allowedNumbers: [
        '911111111'
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '95',
        'Gamer'
      ),
      buildCategoria(
        '1',
        'Paquetes'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '95'
        )
      ).toBeFalse();

      expect(
        categorias.some(
          categoria =>
            categoria.codCategoria === '1'
        )
      ).toBeTrue();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('debe conservar Gamer cuando la whitelist esta activa y la linea esta permitida', (done) => {
    wcmService.whitelistConfig[11].gamer = {
      state: '1',
      allowedNumbers: [
        servicioCompartido.msisdn
      ]
    };

    const respuesta = buildRespuestaExitosa([
      buildCategoria(
        '95',
        'Gamer'
      )
    ]);

    service.obtenerCategoria(() => {
      const categorias =
        service.obtenerCategoriaResponse
          .listaProductosCompra;

      expect(categorias.length).toBe(1);

      expect(
        categorias[0].codCategoria
      ).toBe('95');

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });

  it('applyCanjeEventosWhitelistToCategories debe retirar Canje de Eventos cuando la linea no esta permitida', () => {
    wcmService.whitelistConfig[0].canjeEventos = {
      allowedNumbers: [
        '911111111'
      ],
      state: '1'
    };

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos'
      ),
      buildCategoria(
        '1',
        'Paquetes'
      )
    ];

    service.applyCanjeEventosWhitelistToCategories(
      categorias
    );

    expect(
      categorias.some(
        categoria =>
          categoria.codCategoria ===
          Constantes.WPSCategoriasDeCompra
            .canjeEventos
      )
    ).toBeFalse();

    expect(
      categorias.some(
        categoria =>
          categoria.codCategoria === '1'
      )
    ).toBeTrue();
  });

  it('applyCanjeEventosWhitelistToCategories debe retirar todas las categorias de Canje de Eventos', () => {
    wcmService.whitelistConfig[0].canjeEventos = {
      allowedNumbers: [
        '911111111'
      ],
      state: '1'
    };

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos 1'
      ),
      buildCategoria(
        '1',
        'Paquetes'
      ),
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos 2'
      )
    ];

    service.applyCanjeEventosWhitelistToCategories(
      categorias
    );

    expect(
      categorias.filter(
        categoria =>
          categoria.codCategoria ===
          Constantes.WPSCategoriasDeCompra
            .canjeEventos
      ).length
    ).toBe(0);

    expect(categorias.length).toBe(1);
  });

  it('applyCanjeEventosWhitelistToCategories debe conservar Canje de Eventos cuando la linea esta permitida', () => {
    wcmService.whitelistConfig[0].canjeEventos = {
      allowedNumbers: [
        servicioCompartido.msisdn
      ],
      state: '1'
    };

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos'
      )
    ];

    service.applyCanjeEventosWhitelistToCategories(
      categorias
    );

    expect(categorias.length).toBe(1);

    expect(
      categorias[0].codCategoria
    ).toBe(
      Constantes.WPSCategoriasDeCompra
        .canjeEventos
    );
  });

  it('applyCanjeEventosWhitelistToCategories debe conservar categorias cuando allowedNumbers esta vacio', () => {
    wcmService.whitelistConfig[0].canjeEventos = {
      allowedNumbers: [],
      state: '1'
    };

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos'
      )
    ];

    service.applyCanjeEventosWhitelistToCategories(
      categorias
    );

    expect(categorias.length).toBe(1);
  });

  it('applyCanjeEventosWhitelistToCategories debe conservar categorias cuando la whitelist esta desactivada', () => {
    wcmService.whitelistConfig[0].canjeEventos = {
      allowedNumbers: [
        '911111111'
      ],
      state: '0'
    };

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos,
        'Canje de Eventos'
      )
    ];

    service.applyCanjeEventosWhitelistToCategories(
      categorias
    );

    expect(categorias.length).toBe(1);
  });

  it('applyCanjeEventosWhitelistToCategories debe tolerar whitelistConfig undefined', () => {
    wcmService.whitelistConfig = undefined;

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos
      )
    ];

    expect(() => {
      service.applyCanjeEventosWhitelistToCategories(
        categorias
      );
    }).not.toThrow();

    expect(categorias.length).toBe(1);
  });

  it('applyCanjeEventosWhitelistToCategories debe tolerar configuracion sin posicion cero', () => {
    wcmService.whitelistConfig = [];

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos
      )
    ];

    expect(() => {
      service.applyCanjeEventosWhitelistToCategories(
        categorias
      );
    }).not.toThrow();

    expect(categorias.length).toBe(1);
  });

  it('applyCanjeEventosWhitelistToCategories debe tolerar configuracion sin canjeEventos', () => {
    wcmService.whitelistConfig = [
      {}
    ];

    const categorias = [
      buildCategoria(
        Constantes.WPSCategoriasDeCompra
          .canjeEventos
      )
    ];

    expect(() => {
      service.applyCanjeEventosWhitelistToCategories(
        categorias
      );
    }).not.toThrow();

    expect(categorias.length).toBe(1);
  });

  it('getrequestComprasyPagos debe construir el request con datos compartidos y favorito', () => {
    servicioCompartido.isAdmin = true;
    servicioCompartido.codigoPlanTarifario =
      'TM01';
    servicioCompartido.codigoPlanComercial =
      'PP01';
    servicioCompartido.idSesion =
      'SESSION001';

    sessionStorage.setItem(
      Constantes.flagFav,
      'F'
    );

    const request =
      service.getrequestComprasyPagos();

    expect(request.admin).toBeTrue();
    expect(request.flagFavorito).toBe('F');
    expect(request.tmCode).toBe('TM01');
    expect(request.prepagoCode).toBe('PP01');
    expect(request.idSesion).toBe(
      'SESSION001'
    );

    expect(request.idProductoDeCompra).toBeNull();
    expect(request.idCategoriaDeCompra).toBeNull();
    expect(request.idCategoria).toBeNull();
    expect(request.codigoCategoria).toBeNull();
    expect(request.idMetodoPago).toBeNull();
  });

  it('getrequestComprasyPagos debe usar idSesion vacio cuando el servicio no tiene sesion', () => {
    servicioCompartido.idSesion = '';

    const request =
      service.getrequestComprasyPagos();

    expect(request.idSesion).toBe('');
  });

  it('getrequestComprasyPagos debe usar idSesion vacio cuando el valor es null', () => {
    servicioCompartido.idSesion = null as any;

    const request =
      service.getrequestComprasyPagos();

    expect(request.idSesion).toBe('');
  });

  it('obtenerCategoria debe reinicializar la respuesta en cada consulta', (done) => {
    service.obtenerCategoriaResponse = {
      idRespuesta: 'VALOR_ANTERIOR',
      listaCategoria: [
        buildCategoria('99')
      ],
      listaProductosCompra: [
        buildCategoria('98')
      ],
      errorService: true
    };

    const respuesta =
      buildRespuestaExitosa([
        buildCategoria('1')
      ]);

    service.obtenerCategoria(() => {
      expect(
        service.obtenerCategoriaResponse.idRespuesta
      ).toBe('0');

      expect(
        service.obtenerCategoriaResponse.listaCategoria
      ).toEqual([]);

      expect(
        service.obtenerCategoriaResponse
          .listaProductosCompra.length
      ).toBe(1);

      expect(
        service.obtenerCategoriaResponse.errorService
      ).toBeFalse();

      done();
    });

    const req = httpMock.expectOne(
      environment.urlComprasyPAgosWef
        .obtenerCategoria
    );

    req.flush(respuesta);
  });
});