import { GlobalObjectService } from 'src/app/services/global-object.service';
import { TestBed } from '@angular/core/testing';
import { Constantes } from './constants';
import { MethodsService } from './methods.service';
import { HttpClientModule } from '@angular/common/http';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';
import { EnviarTokenService } from './enviar-token.service';
import { QueryStringService } from './query-string.service';
import { WcmService } from 'src/app/services/wcm.service';

describe('MethodsService > reloadUrl ', () => {
  let goSpy: jasmine.SpyObj<GlobalObjectService>;
  let queryStringSpy: jasmine.SpyObj<any>;

  beforeEach(() => {
    const globalSpy = jasmine.createSpyObj('GlobalObjectService', ['reloadUrl']);
    queryStringSpy = jasmine.createSpyObj('QueryStringService', ['getQueryString']);
    queryStringSpy.getQueryString.and.returnValue('999999999');

    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        MethodsService,
        { provide: GlobalObjectService, useValue: globalSpy },
        { provide: QueryStringService, useValue: queryStringSpy },
        { provide: WcmService, useValue: { whitelistConfig: [], listaWCMRecomendaciones: [] } },
        {
          provide: ServicioCompartidoService,
          useValue: {
            canal: '',
            msisdn: '',
            tipoLinea: '',
            codigoTipoLinea: '',
            codigoTipoPlan: '',
            codigoPlanTarifario: '',
            codigoPlanComercial: '',
            tipoDocumento: '',
            numeroDocumento: ''
          }
        },
        {
          provide: EnviarTokenService,
          useValue: {
            enviarTokenxSMS: () => ({
              toPromise: () => Promise.resolve({ defaultServiceResponse: { idRespuesta: 0 } })
            })
          }
        }
      ]
    });
  });

  beforeEach(() => {
    sessionStorage.clear();
  });

  function expectReloadUrl(canal: string, expectedRec: string, isEmbedded: string, embeddedToken: string, recarga?: string) {
    goSpy = TestBed.get(GlobalObjectService) as jasmine.SpyObj<GlobalObjectService>;

    goSpy.reloadUrl.and.callFake((url: string) => {
      const expected =
        `${Constantes.urlPortal.portalInternetClaroBase}` +
        `?root=1&num=999999999&canal=${canal}&rec=${expectedRec}&admin=0&idxp=0&mp=0`;

      console.log('the url: ' + url);
      expect(url).toEqual(expected);
    });

    sessionStorage.setItem('canal', canal);
    sessionStorage.setItem('isEmbeddedChannel', isEmbedded);
    sessionStorage.setItem('embeddedToken', embeddedToken);

    if (typeof recarga !== 'undefined') {
      sessionStorage.setItem('recarga', recarga);
    }

    const service: MethodsService = TestBed.get(MethodsService);
    service.reloadPortal();
    expect(service).toBeTruthy();
    sessionStorage.clear();
  }

  it('should run reloadportal OK canal 1', () => {
    expectReloadUrl('1', '0', '0', '');
  });

  it('should run reloadportal OK canal 2', () => {
    expectReloadUrl('2', '1', '1', 'token');
  });

  it('should run reloadportal OK canal 3', () => {
    expectReloadUrl('3', '1', '1', 'token');
  });

  it('should run reloadportal OK canal 4', () => {
    expectReloadUrl('4', '0', '0', '');
  });

  it('should run reloadportal OK canal 5', () => {
    expectReloadUrl('5', '0', '0', '');
  });

  it('should run reloadportal OK canal 6', () => {
    expectReloadUrl('6', '0', '0', '');
  });

  it('should run reloadportal OK canal 7', () => {
    expectReloadUrl('7', '0', '0', '');
  });

  it('should run reloadportal OK canal 8', () => {
    expectReloadUrl('8', '1', '0', '', '1');
  });

  it('should run reloadportal OK canal random que tiene flujo recargas', () => {
    const randomIndex = Math.floor(Math.random() * (Constantes.PORTAL_FLOW.RECARGAS_CANALES.length));
    const canal = Constantes.PORTAL_FLOW.RECARGAS_CANALES[randomIndex];
    expectReloadUrl(canal, '1', '0', '', '1');
  });

  it('should run reloadportal OK canal 9', () => {
    expectReloadUrl('9', '1', '1', 'token');
  });
});