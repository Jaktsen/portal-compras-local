import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ObtenerCategoriaService } from './obtener-categoria.service';
import { MethodsService } from './methods.service';
import { WcmService } from './wcm.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { environment } from 'src/environments/environment';

class MethodsServiceStub {
  converToArray(v: any) {
    return Array.isArray(v) ? v : [v];
  }
}

class WcmServiceStub {
  whitelistConfig: any = [
    { canjeEventos: { allowedNumbers: [], state: '0' } },
    {}, {}, {},
    { favorites: { state: '0', allowedNumbers: [] } },
    {}, {},
    { claroVideos: { state: '1', allowedNumbers: [] } },
    {}, {}, {},
    { gamer: { state: '0', allowedNumbers: [] } }
  ];
}

class ServicioCompartidoStub {
  msisdn = '999999999';
  isAdmin = false;
  isONE = false;
  idProductoServicio = '';
  codigoPlanTarifario = '';
  codigoPlanComercial = '';
  tipoLinea = '';
}

const mockCategoriaData = {
  defaultServiceResponse: {
    categoria: null,
    idRespuesta: '0',
    mensaje: 'Consulta exitosa',
    excepcion: null,
    idTransaccional: '1b1beb7a-a927-4502-9a56-8336e4c65601',
    idSesion: '11aac8e7-ae86-4d3b-8bce-68f393d8ba84'
  },
  listaCategoriasDeCompra: [
    {
      idCategoria: '2',
      codCategoria: '1',
      titulo: 'Paquetes de Megas',
      logo: '',
      estado: '1',
      orden: '2',
      codigoCanal: '3',
      nombre: 'PORTALCOMPRAS',
      codigoTipoLinea: null,
      nombreTipoLinea: null,
      muestraCatePMegas: null,
      precioClaroPuntos: null,
      listaSubCategorias: null,
      listaCaracteristicas: null
    }
  ]
};

describe('ObtenerCategoriaService', () => {
  let service: ObtenerCategoriaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ObtenerCategoriaService,
        { provide: MethodsService, useClass: MethodsServiceStub },
        { provide: WcmService, useClass: WcmServiceStub },
        { provide: ServicioCompartidoService, useClass: ServicioCompartidoStub }
      ]
    });

    service = TestBed.get(ObtenerCategoriaService);
    httpMock = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe poblar listaProductosCompra cuando el servicio responde correctamente', (done) => {
    service.obtenerCategoria(() => {
      expect(service.obtenerCategoriaResponse.idRespuesta).toBe('0');
      expect(service.obtenerCategoriaResponse.errorService).toBe(false);
      expect(service.obtenerCategoriaResponse.listaProductosCompra.length).toBeGreaterThan(0);
      done();
    });

    const req = httpMock.expectOne(environment.urlComprasyPAgosWef.obtenerCategoria);
    expect(req.request.method).toBe('GET');

    req.flush(mockCategoriaData);
  });

  it('debe marcar errorService en true cuando la petición falla', (done) => {
    service.obtenerCategoria(() => {
      expect(service.obtenerCategoriaResponse.errorService).toBe(true);
      expect(service.obtenerCategoriaResponse.listaProductosCompra.length).toBe(0);
      done();
    });

    const req = httpMock.expectOne(environment.urlComprasyPAgosWef.obtenerCategoria);
    expect(req.request.method).toBe('GET');

    req.error(new ErrorEvent('error', { message: 'Unknown Error' }), {
      status: 0,
      statusText: 'Unknown Error'
    });
  });
});