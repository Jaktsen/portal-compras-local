import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';

import { WefClientService } from '../core/http/wef-client.service';
import { SessionService } from './session';
import { ObtenerCategoriaSubcategoriaProductoService } from './obtener-categoria-subcategoria-producto.service';

describe('ObtenerCategoriaSubcategoriaProductoService', () => {
  const spy = jasmine.createSpyObj('WefClientService', ['post']);
  const sessionSpy = jasmine.createSpyObj('SessionService', ['getSessionId']);

  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ObtenerCategoriaSubcategoriaProductoService,
      { provide: WefClientService, useValue: spy },
      { provide: SessionService, useValue: sessionSpy }
    ],
    imports: [HttpClientModule],
  }));

  beforeEach(() => {
    spy.post.calls.reset();
    sessionSpy.getSessionId.calls.reset();
    sessionSpy.getSessionId.and.returnValue('SESSION_TEST_123');
  });

  it('creado correctamente', () => {
    const service: ObtenerCategoriaSubcategoriaProductoService = TestBed.get(ObtenerCategoriaSubcategoriaProductoService);
    expect(service).toBeTruthy();
  });

  let testData = {
    idRespuesta: '0',
    codCategoriaPadre: '',
    codSubcategoria: ''
  };

  function getMockData() {
    return `{
      "defaultServiceResponse": {
        "idSesion": "11aac8e7-ae86-4d3b-8bce-68f393d8ba84",
        "mensaje": "Consulta con éxito, se procesó correctamente la solicitud.",
        "idTransaccional": "1b1beb7a-a927-4502-9a56-8336e4c65601",
        "idRespuesta": "${testData.idRespuesta}"
      },
      "categoriasXproduto": {
        "cod_categoria_padre": "${testData.codCategoriaPadre}",
        "cod_categoria": "${testData.codSubcategoria}"
      }
    }`;
  }

  it('codigo Respuesta 0', () => {
    const service: ObtenerCategoriaSubcategoriaProductoService = TestBed.get(ObtenerCategoriaSubcategoriaProductoService);
    const wefClientSpy = TestBed.get(WefClientService) as jasmine.SpyObj<WefClientService>;

    testData = {
      idRespuesta: '0',
      codCategoriaPadre: '2',
      codSubcategoria: '41'
    };

    wefClientSpy.post.and.returnValue(of(JSON.parse(getMockData())));

    service.obtenerCategoriaYsubCategoriaXproducto(() => {
      expect(service.obtenerCategoriasXproductoResponse.idRespuesta).toEqual('0');
      expect(service.obtenerCategoriasXproductoResponse.categoria_padre).toEqual('2');
      expect(service.obtenerCategoriasXproductoResponse.categoria_hija).toEqual('41');
      expect(service.obtenerCategoriasXproductoResponse.errorService).toBe(false);
    }, 151);
  });

  it('codigo Respuesta diferente 0', () => {
    const service: ObtenerCategoriaSubcategoriaProductoService = TestBed.get(ObtenerCategoriaSubcategoriaProductoService);
    const wefClientSpy = TestBed.get(WefClientService) as jasmine.SpyObj<WefClientService>;

    testData = {
      idRespuesta: '-1',
      codCategoriaPadre: '',
      codSubcategoria: ''
    };

    wefClientSpy.post.and.returnValue(of(JSON.parse(getMockData())));

    service.obtenerCategoriaYsubCategoriaXproducto(() => {
      expect(service.obtenerCategoriasXproductoResponse.idRespuesta).toEqual('-1');
      expect(service.obtenerCategoriasXproductoResponse.categoria_padre).toEqual('');
      expect(service.obtenerCategoriasXproductoResponse.categoria_hija).toEqual('');
      expect(service.obtenerCategoriasXproductoResponse.errorService).toBe(false);
    }, 151);
  });
});