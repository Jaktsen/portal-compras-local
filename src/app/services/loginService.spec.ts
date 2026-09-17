import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { WefClientService } from '../core/http/wef-client.service';
import { LoginService } from './loginService';
import { IdentificarUsuarioRequest } from '../shared/components/identificarUsuarioRequest';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';
import { SessionService } from '../services/session';
import { Constantes } from './constants';

describe('LoginService', () => {
  let comp: LoginService;
  let wefClientSpy: jasmine.SpyObj<WefClientService>;
  let servicioCompartidoMock: any;
  let sessionServiceSpy: jasmine.SpyObj<SessionService>;

  let testData = {
    linea: '',
    idRespuesta: '',
  };

  function getMockResponse() {
    return {
      responseAudit: {
        codigoRespuesta: testData.idRespuesta
      },
      responseData: {
        msisdn: testData.linea,
        emailClaro: false,
        planRoaming: '',
        tipoCliente: '1',
        tipoLinea: '1',
        codigoBloqueo: 'BLOQ_COB',
        codigoPlanComercial: '',
        codigoPlanTarifario: '',
        canal: '',
        pivot: '',
        codigoTipoLinea: '',
        codigoTipoPlan: '',
        contractNumber: '',
        csIdPub: '',
        numeroDocumento: '',
        tipoDocumento: '',
        tipoDocumentoEnc: 'DNI_ENC',
        numeroDocumentoEnc: 'DOC_ENC',
        idCuenta: '',
        idRecibo: '',
        custCode: '',
        codCliente: '',
        origen: '',
        emailNotificacion: ''
      }
    };
  }

  beforeEach(() => {
    const spy = jasmine.createSpyObj('WefClientService', ['post']);
    sessionServiceSpy = jasmine.createSpyObj('SessionService', ['getSessionId']);
    sessionServiceSpy.getSessionId.and.returnValue('SESSION_ID_MOCK');

    servicioCompartidoMock = new ServicioCompartidoService();

    TestBed.configureTestingModule({
      providers: [
        LoginService,
        { provide: WefClientService, useValue: spy },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock },
        { provide: SessionService, useValue: sessionServiceSpy }
      ],
      imports: [HttpClientModule],
    });

    comp = TestBed.get(LoginService);
    wefClientSpy = TestBed.get(WefClientService) as jasmine.SpyObj<WefClientService>;
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 1000000;
  });

  beforeEach(() => {
    wefClientSpy.post.calls.reset();
    sessionStorage.clear();
    servicioCompartidoMock.msisdn = '';
    servicioCompartidoMock.tipoLinea = '';
    servicioCompartidoMock.tipoCliente = '';
    servicioCompartidoMock.tipoDocumentoEnc = '';
    servicioCompartidoMock.numeroDocumentoEnc = '';
    comp.obtenerTipoUsuarioResponse = {
      idRespuesta: null,
      datosCliente: null,
      errorService: false
    };
    comp.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: null,
      errorService: false
    };
  });

  it('should authenticate user correctly idRespuesta 0', () => {
    testData = {
      linea: '974794467',
      idRespuesta: '0',
    };

    wefClientSpy.post.and.returnValue(of(getMockResponse()));

    const identificarUsuarioRequest = new IdentificarUsuarioRequest(
      testData.linea,
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(identificarUsuarioRequest, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toEqual(testData.idRespuesta);
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).not.toBeNull();
      expect(comp.scs.msisdn).toEqual(testData.linea);
      expect(comp.scs.tipoDocumentoEnc).toEqual('DNI_ENC');
      expect(comp.scs.numeroDocumentoEnc).toEqual('DOC_ENC');
      expect(sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC)).toEqual('DNI_ENC');
      expect(sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC)).toEqual('DOC_ENC');
    });
  });

  it('should find captcha error idRespuesta 6', () => {
    testData = {
      linea: '974794467',
      idRespuesta: '6',
    };

    wefClientSpy.post.and.returnValue(of(getMockResponse()));

    const identificarUsuarioRequest = new IdentificarUsuarioRequest(
      testData.linea,
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(identificarUsuarioRequest, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toEqual(testData.idRespuesta);
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).toBeNull();
      expect(comp.scs.msisdn).toEqual('');
    });
  });

  it('should find no claro idRespuesta 2', () => {
    testData = {
      linea: '974794467',
      idRespuesta: '2',
    };

    wefClientSpy.post.and.returnValue(of(getMockResponse()));

    const identificarUsuarioRequest = new IdentificarUsuarioRequest(
      testData.linea,
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(identificarUsuarioRequest, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toEqual(testData.idRespuesta);
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).toBeNull();
      expect(comp.scs.msisdn).toEqual('');
    });
  });

  it('should find other errors idRespuesta otros', () => {
    testData = {
      linea: '974794467',
      idRespuesta: '9',
    };

    wefClientSpy.post.and.returnValue(of(getMockResponse()));

    const identificarUsuarioRequest = new IdentificarUsuarioRequest(
      testData.linea,
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(identificarUsuarioRequest, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toEqual(testData.idRespuesta);
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).toBeNull();
      expect(comp.scs.msisdn).toEqual('');
    });
  });

  it('should handle server errors', () => {
    testData = {
      linea: '974794467',
      idRespuesta: '9',
    };

    wefClientSpy.post.and.returnValue(throwError({ status: 500 }));

    const identificarUsuarioRequest = new IdentificarUsuarioRequest(
      testData.linea,
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(identificarUsuarioRequest, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toBeNull();
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).toBeNull();
      expect(comp.obtenerTipoUsuarioResponse.errorService).toBe(true);
      expect(comp.scs.msisdn).toEqual('');
    });
  });

  it('getObtenerTipoClienteNoAutenticado debe identificar postpago cuando codigoRespuesta es 0', () => {
    wefClientSpy.post.and.returnValue(of({
      responseAudit: {
        codigoRespuesta: '0',
        mensajeRespuesta: 'Proceso exitoso'
      },
      responseData: {
        msisdn: '919980210',
        tipoLinea: '2',
        tipoCliente: '1',
        codigoPlanTarifario: 'claroMax',
        codigoBloqueo: '',
        tipoDocumentoEnc: 'DNI_ENC',
        numeroDocumentoEnc: 'DOC_ENC'
      }
    }));

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta).toEqual('0');
      expect(comp.obtenerClienteNoAutenticadoResponse.errorService).toBe(false);
      expect(comp.obtenerClienteNoAutenticadoResponse.datosCliente.tipoLinea).toEqual('2');
      expect(comp.scs.tipoLinea).toEqual('2');
      expect(comp.scs.msisdn).toEqual('919980210');
      expect(comp.scs.tipoDocumentoEnc).toEqual('DNI_ENC');
      expect(comp.scs.numeroDocumentoEnc).toEqual('DOC_ENC');
      expect(sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC)).toEqual('DNI_ENC');
      expect(sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC)).toEqual('DOC_ENC');
    });
  });

  it('getObtenerTipoClienteNoAutenticado debe conservar idRespuesta 8 para pantalla sin paquetes', () => {
    wefClientSpy.post.and.returnValue(of({
      responseAudit: {
        codigoRespuesta: '8',
        mensajeRespuesta: 'Sin paquetes'
      },
      responseData: {
        msisdn: '919980210',
        tipoLinea: '2',
        tipoCliente: '1'
      }
    }));

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta).toEqual('8');
      expect(comp.obtenerClienteNoAutenticadoResponse.errorService).toBe(false);
      expect(comp.obtenerClienteNoAutenticadoResponse.datosCliente.tipoLinea).toEqual('2');
      expect(comp.scs.msisdn).toEqual('');
    });
  });

  it('getObtenerTipoClienteNoAutenticado debe leer el formato antiguo comunResponseType', () => {
    wefClientSpy.post.and.returnValue(of({
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: {
              idRespuesta: '0',
              msisdn: '919980210',
              tipoLinea: '2',
              tipoCliente: '1'
            }
          }
        }
      }
    }));

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta).toEqual('0');
      expect(comp.obtenerClienteNoAutenticadoResponse.datosCliente.tipoLinea).toEqual('2');
      expect(comp.scs.tipoLinea).toEqual('2');
    });
  });

  it('getObtenerTipoClienteNoAutenticado no debe romper si responseAudit no existe', () => {
    wefClientSpy.post.and.returnValue(of({ unexpected: true }));

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta).toBeNull();
      expect(comp.obtenerClienteNoAutenticadoResponse.errorService).toBe(false);
    });
  });
});