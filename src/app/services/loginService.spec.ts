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

  it('extractIdRespuesta debe respetar la prioridad de responseAudit', () => {
    const response = {
      responseAudit: {
        codigoRespuesta: '0'
      },
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: {
              idRespuesta: '1'
            }
          }
        }
      },
      defaultServiceResponse: {
        idRespuesta: '2'
      },
      responseData: {
        idRespuesta: '3'
      }
    };

    expect(comp.extractIdRespuesta(response)).toBe('0');
  });

  it('extractIdRespuesta debe usar formato antiguo cuando responseAudit no informa codigo', () => {
    const response = {
      responseAudit: {
        codigoRespuesta: ''
      },
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: {
              idRespuesta: '8'
            }
          }
        }
      }
    };

    expect(comp.extractIdRespuesta(response)).toBe('8');
  });

  it('extractIdRespuesta debe usar defaultServiceResponse y responseData como alternativas', () => {
    expect(comp.extractIdRespuesta({
      defaultServiceResponse: {
        idRespuesta: '6'
      },
      responseData: {
        idRespuesta: '7'
      }
    })).toBe('6');

    expect(comp.extractIdRespuesta({
      responseData: {
        idRespuesta: '7'
      }
    })).toBe('7');
  });

  it('extractIdRespuesta debe devolver null sin respuesta o sin codigo utilizable', () => {
    expect(comp.extractIdRespuesta(null)).toBeNull();
    expect(comp.extractIdRespuesta({})).toBeNull();
    expect(comp.extractIdRespuesta({
      responseAudit: {
        codigoRespuesta: ''
      },
      responseData: {
        idRespuesta: ''
      }
    })).toBeNull();
  });

  it('extractDatosCliente debe priorizar responseData sobre el formato antiguo', () => {
    const responseData = {
      msisdn: '999999999'
    };

    expect(comp.extractDatosCliente({
      responseData,
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: {
              msisdn: '888888888'
            }
          }
        }
      }
    })).toBe(responseData);
  });

  it('extractDatosCliente debe usar formato antiguo y devolver null sin datos', () => {
    const oldBody = {
      idRespuesta: '0',
      msisdn: '919980210'
    };

    expect(comp.extractDatosCliente({
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: oldBody
          }
        }
      }
    })).toBe(oldBody);

    expect(comp.extractDatosCliente(null)).toBeNull();
    expect(comp.extractDatosCliente({})).toBeNull();
  });

  it('getOldDefaultServiceResponse debe manejar estructuras incompletas', () => {
    const obtenerOldBody =
      (comp as any).getOldDefaultServiceResponse.bind(comp);

    expect(obtenerOldBody(null)).toBeNull();
    expect(obtenerOldBody({})).toBeNull();
    expect(obtenerOldBody({ comunResponseType: {} })).toBeNull();
    expect(obtenerOldBody({
      comunResponseType: {
        MessageResponse: {}
      }
    })).toBeNull();
    expect(obtenerOldBody({
      comunResponseType: {
        MessageResponse: {
          Body: {}
        }
      }
    })).toBeNull();
  });

  it('getResponseAudit y getMensajeRespuesta deben manejar respuesta ausente', () => {
    expect(
      (comp as any).getResponseAudit(null)
    ).toBeNull();

    expect(
      (comp as any).getResponseAudit({})
    ).toBeNull();

    expect(
      (comp as any).getMensajeRespuesta(null)
    ).toBeNull();

    expect(
      (comp as any).getMensajeRespuesta({
        responseAudit: {
          mensajeRespuesta: 'Mensaje audit'
        }
      })
    ).toBe('Mensaje audit');
  });

  it('getDatoClienteValue debe devolver propiedad o conservar valor nulo', () => {
    expect(
      (comp as any).getDatoClienteValue(
        { tipoLinea: '2' },
        'tipoLinea'
      )
    ).toBe('2');

    expect(
      (comp as any).getDatoClienteValue(
        null,
        'tipoLinea'
      )
    ).toBeNull();

    expect(
      (comp as any).getDatoClienteValue(
        undefined,
        'tipoLinea'
      )
    ).toBeUndefined();
  });

  it('obtenerTipoUsuario debe soportar respuesta exitosa en formato antiguo', () => {
    const oldBody = {
      idRespuesta: '0',
      msisdn: '974794467',
      emailClaro: false,
      tipoLinea: '2',
      tipoCliente: '1',
      tipoDocumentoEnc: 'TIPO_OLD',
      numeroDocumentoEnc: 'NUMERO_OLD'
    };

    wefClientSpy.post.and.returnValue(of({
      comunResponseType: {
        MessageResponse: {
          Body: {
            defaultServiceResponse: oldBody
          }
        }
      }
    }));

    const request = new IdentificarUsuarioRequest(
      '974794467',
      '123456',
      'SESSION_ID_MOCK',
      'OTRO',
      false
    );

    comp.obtenerTipoUsuario(request, () => {
      expect(comp.obtenerTipoUsuarioResponse.idRespuesta).toBe('0');
      expect(comp.obtenerTipoUsuarioResponse.datosCliente).toBe(oldBody);
      expect(comp.scs.msisdn).toBe('974794467');
      expect(comp.scs.tipoDocumentoEnc).toBe('TIPO_OLD');
      expect(comp.scs.numeroDocumentoEnc).toBe('NUMERO_OLD');
    });
  });

  it('getObtenerTipoClienteNoAutenticado debe usar mensaje de datoCliente sin responseAudit', () => {
    wefClientSpy.post.and.returnValue(of({
      responseData: {
        idRespuesta: '8',
        msisdn: '919980210',
        tipoLinea: '2',
        tipoCliente: '1',
        mensaje: 'Mensaje desde datoCliente'
      }
    }));

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta).toBe('8');
      expect(comp.obtenerClienteNoAutenticadoResponse.datosCliente.mensaje)
        .toBe('Mensaje desde datoCliente');
      expect(comp.scs.msisdn).toBe('');
    });
  });

  it('getObtenerTipoClienteNoAutenticado debe manejar error tecnico', () => {
    wefClientSpy.post.and.returnValue(
      throwError({ status: 500 })
    );

    comp.getObtenerTipoClienteNoAutenticado({
      msisdn: '919980210',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: true,
      isPontisEnabled: null
    } as any, () => {
      expect(comp.obtenerClienteNoAutenticadoResponse.errorService)
        .toBeTrue();
      expect(comp.obtenerClienteNoAutenticadoResponse.idRespuesta)
        .toBeNull();
      expect(comp.obtenerClienteNoAutenticadoResponse.datosCliente)
        .toBeNull();
    });
  });
});
