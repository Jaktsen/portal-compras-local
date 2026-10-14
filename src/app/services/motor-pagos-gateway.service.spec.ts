import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { MotorPagosGatewayService } from './motor-pagos-gateway.service';
import { environment } from 'src/environments/environment';

describe('MotorPagosGatewayService', () => {
  let service: MotorPagosGatewayService;
  let httpMock: HttpTestingController;
  let productionOriginal: boolean;

  beforeEach(() => {
    productionOriginal = environment.production;

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        MotorPagosGatewayService
      ]
    });

    service = TestBed.get(MotorPagosGatewayService);
    httpMock = TestBed.get(HttpTestingController);

    sessionStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    environment.production = productionOriginal;
    sessionStorage.clear();
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('iniciar debe realizar GET y devolver html en ambiente de desarrollo', () => {
    environment.production = false;

    const request = {
      portalNroOrden: '9019900',
      tokenMotor: 'TOKEN_MOTOR'
    };

    let resultado: string;

    service.iniciar(request).subscribe((response: string) => {
      resultado = response;
    });

    const httpRequest = httpMock.expectOne(
      environment.motorPagosApiUrl
    );

    expect(httpRequest.request.method).toBe('GET');

    httpRequest.flush({
      html: '<html><body>Formulario Motor de Pagos</body></html>'
    });

    expect(resultado).toBe(
      '<html><body>Formulario Motor de Pagos</body></html>'
    );
  });

  it('iniciar debe serializar la respuesta cuando el mock no contiene html', () => {
    environment.production = false;

    const request = {
      portalNroOrden: '9019901'
    };

    const respuestaMock = {
      responseAudit: {
        idTransaccion: 'TX-INICIAR-ERROR',
        codigoRespuesta: '3',
        mensajeRespuesta: 'Error al Registrar Orden'
      },
      responseData: {
        portalNroOrden: '9019901',
        codigoPasarela: '1',
        flujo: 'Compra de Paquetes y Recargas',
        pasoFallido: 'INICIAR_PAGO_ORQ'
      }
    };

    let resultado: string;

    service.iniciar(request).subscribe((response: string) => {
      resultado = response;
    });

    const httpRequest = httpMock.expectOne(
      environment.motorPagosApiUrl
    );

    expect(httpRequest.request.method).toBe('GET');

    httpRequest.flush(respuestaMock);

    expect(resultado).toBe(
      JSON.stringify(respuestaMock)
    );
  });

  it('iniciar debe realizar POST con body y headers requeridos en producción', () => {
    environment.production = true;
    sessionStorage.setItem('canal', '23');

    const request = {
      codigoPortal: '1',
      medioPago: '3',
      montoTotal: '10.00',
      portalNroOrden: '9019900',
      tipoMoneda: '604',
      tipoCompra: '10',
      codOperacion: 'P',
      tipoFlujo: 'P',
      tokenMotor: 'TOKEN_MOTOR'
    };

    let resultado: string;

    service.iniciar(request).subscribe((response: string) => {
      resultado = response;
    });

    const httpRequest = httpMock.expectOne(
      environment.motorPagosApiUrl
    );

    expect(httpRequest.request.method).toBe('POST');
    expect(httpRequest.request.responseType).toBe('text');

    expect(httpRequest.request.body).toBe(
      'jsonBody=' +
      encodeURIComponent(JSON.stringify(request))
    );

    expect(
      httpRequest.request.headers.get('Content-Type')
    ).toBe('application/x-www-form-urlencoded');

    expect(
      httpRequest.request.headers.get('Accept')
    ).toBe('application/json');

    expect(
      httpRequest.request.headers.get('userId')
    ).toBe('23');

    expect(
      httpRequest.request.headers.get('canal')
    ).toBe('23');

    expect(
      httpRequest.request.headers.get('idTransaccion')
    ).toBeTruthy();

    expect(
      httpRequest.request.headers.get('msgId')
    ).toContain('DPS01-');

    expect(
      httpRequest.request.headers.get('timestamp')
    ).toBeTruthy();

    httpRequest.flush(
      '<html><body>Checkout</body></html>'
    );

    expect(resultado).toBe(
      '<html><body>Checkout</body></html>'
    );
  });

  it('iniciar debe usar canal 1 cuando sessionStorage no contiene canal', () => {
    environment.production = true;
    sessionStorage.removeItem('canal');

    const request = {
      portalNroOrden: '9019902',
      tokenMotor: 'TOKEN_TEST'
    };

    service.iniciar(request).subscribe();

    const httpRequest = httpMock.expectOne(
      environment.motorPagosApiUrl
    );

    expect(httpRequest.request.method).toBe('POST');

    expect(
      httpRequest.request.headers.get('userId')
    ).toBe('1');

    expect(
      httpRequest.request.headers.get('canal')
    ).toBe('1');

    httpRequest.flush('<html></html>');
  });

  it('callbackPago debe realizar GET al mock en ambiente de desarrollo', () => {
    environment.production = false;

    const request = {
      numeroOrden: '9019900',
      objeto: 'TOKEN_MOTOR',
      idMetodoPago: '3'
    };

    const respuestaMock = {
      responseAudit: {
        idTransaccion: 'TX-CALLBACK-OK',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Operacion exitosa'
      },
      responseData: {
        respuestaPasarela: {
          code: '00',
          message: 'Autorizado'
        },
        respuestaNotificacion: JSON.stringify({
          numeroOperacion: '9019900'
        })
      }
    };

    let resultado: any;

    service.callbackPago(request).subscribe((response: any) => {
      resultado = response;
    });

    const httpRequest = httpMock.expectOne(
      environment.motorPagosCallbackUrl
    );

    expect(httpRequest.request.method).toBe('GET');

    httpRequest.flush(respuestaMock);

    expect(resultado).toEqual(respuestaMock);
  });

  it('callbackPago debe realizar POST con body y headers requeridos en producción', () => {
    environment.production = true;
    sessionStorage.setItem('canal', '3');

    const request = {
      numeroOrden: '9019900',
      objeto: 'TOKEN_MOTOR',
      idMetodoPago: '3',
      codigoCanal: '3',
      channelCode: '1'
    };

    const respuestaMock = {
      responseAudit: {
        idTransaccion: 'TX-CALLBACK-OK',
        codigoRespuesta: '0',
        mensajeRespuesta: 'Operacion exitosa'
      },
      responseData: {
        respuestaPasarela: {
          code: '00',
          message: 'Autorizado'
        },
        respuestaNotificacion: JSON.stringify({
          numeroOperacion: '9019900'
        })
      }
    };

    let resultado: any;

    service.callbackPago(request).subscribe((response: any) => {
      resultado = response;
    });

    const httpRequest = httpMock.expectOne(
      environment.motorPagosCallbackUrl
    );

    expect(httpRequest.request.method).toBe('POST');

    expect(httpRequest.request.body).toBe(
      'jsonBody=' +
      encodeURIComponent(JSON.stringify(request))
    );

    expect(
      httpRequest.request.headers.get('Content-Type')
    ).toBe('application/x-www-form-urlencoded');

    expect(
      httpRequest.request.headers.get('Accept')
    ).toBe('application/json');

    expect(
      httpRequest.request.headers.get('userId')
    ).toBe('3');

    expect(
      httpRequest.request.headers.get('canal')
    ).toBe('3');

    expect(
      httpRequest.request.headers.get('idTransaccion')
    ).toBeTruthy();

    expect(
      httpRequest.request.headers.get('msgId')
    ).toContain('DPS01-');

    expect(
      httpRequest.request.headers.get('timestamp')
    ).toBeTruthy();

    httpRequest.flush(respuestaMock);

    expect(resultado).toEqual(respuestaMock);
  });

  it('callbackPago debe usar canal 1 cuando sessionStorage no contiene canal', () => {
    environment.production = true;
    sessionStorage.removeItem('canal');

    const request = {
      numeroOrden: '9019903',
      objeto: 'TOKEN_CALLBACK'
    };

    service.callbackPago(request).subscribe();

    const httpRequest = httpMock.expectOne(
      environment.motorPagosCallbackUrl
    );

    expect(httpRequest.request.method).toBe('POST');

    expect(
      httpRequest.request.headers.get('userId')
    ).toBe('1');

    expect(
      httpRequest.request.headers.get('canal')
    ).toBe('1');

    httpRequest.flush({
      responseAudit: {
        codigoRespuesta: '0',
        mensajeRespuesta: 'Operacion exitosa'
      },
      responseData: {}
    });
  });
});