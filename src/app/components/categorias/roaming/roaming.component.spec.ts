import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

import { RoamingComponent } from './roaming.component';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { ValidarCompraRoamingService } from 'src/app/services/validar-compra-roaming.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { ProductosOfertaService } from 'src/app/services/productos-oferta.service';
import { ObtenerMetodosPagoService } from './../../../services/obtener-metodos-pago.service';
import { MethodsService } from 'src/app/services/methods.service';
import { UiServiceService } from 'src/app/services/ui-service.service';
import { ValidarDegradacionService } from 'src/app/services/validar-degradacion.service';
import { SessionService } from 'src/app/services/session';
import { Constantes } from 'src/app/services/constants';

describe('RoamingComponent', () => {
  let component: RoamingComponent;
  let fixture: ComponentFixture<RoamingComponent>;

  let globalObjectServiceMock: any;
  let validarCompraRoamingServiceMock: any;
  let servicioCompartidoMock: any;
  let productosOfertaServiceMock: any;
  let obtenerMetodosPagoServiceMock: any;
  let methodsServiceMock: any;
  let uiServiceMock: any;
  let validarDegradacionServiceMock: any;
  let sessionServiceMock: any;

  const paisesMock = [
    { country: 'Argentina', zone: 'Claro', zone_code: '7', country_code: '48' },
    { country: 'Chile', zone: 'Claro Extendida', zone_code: '8', country_code: '23' },
    { country: 'Peru', zone: 'Mundo', zone_code: '96', country_code: '51' }
  ];

  const paisesSinFronteraMock = [
    { country_code: '48', country: 'Argentina' },
    { country_code: '23', country: 'Chile' }
  ];

  beforeEach(async(() => {
    globalObjectServiceMock = {
      getObject: jasmine.createSpy('getObject').and.callFake((key: string) => {
        if (key === 'paisesRoaming') {
          return paisesMock;
        }
        if (key === 'paisesRoamingSinFrontera') {
          return paisesSinFronteraMock;
        }
        return [];
      })
    };

    validarCompraRoamingServiceMock = {
      validarRoamingResponse: {
        idRespuesta: '0',
        errorService: false,
        mensaje: ''
      },
      validarProductodeCompraRoaming: jasmine.createSpy('validarProductodeCompraRoaming').and.callFake((req, callback) => callback())
    };

    servicioCompartidoMock = {
      msisdn: '966789703',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678',
      tipoLinea: '1',
      tipoCliente: '1',
      tipoPermiso: '1',
      planRoaming: '',
      idProductoServicio: '51966789703',
      isAdmin: false,
      codigoPlanTarifario: 'TM01',
      idSesion: 'SESSION_LOCAL',
      isONE: false,
      tipoVal: ''
    };

    productosOfertaServiceMock = {
      obtenerOfertas: jasmine.createSpy('obtenerOfertas').and.returnValue(Promise.resolve([]))
    };

    obtenerMetodosPagoServiceMock = {
      obtenerMetodosDePago: jasmine.createSpy('obtenerMetodosDePago').and.returnValue(
        of({
          listMetodoPago: [{ idMetodoPago: '4', nombre: 'Saldo de Recarga' }],
          idRespuesta: '0',
          tipoMetodoPagoStar: 'STAR'
        })
      )
    };

    methodsServiceMock = {
      scroll: jasmine.createSpy('scroll')
    };

    uiServiceMock = {
      openPopup: jasmine.createSpy('openPopup')
    };

    validarDegradacionServiceMock = {
      validarDegradacionResponse: {
        idRespuesta: '0',
        degradado: true,
        IdentificadorUsuarioToBeRequestType: 'ID_TEST'
      },
      validarDegradacionServ: jasmine.createSpy('validarDegradacionServ').and.callFake((callback, req) => callback())
    };

    sessionServiceMock = {
      getSessionId: jasmine.createSpy('getSessionId').and.returnValue('SESSION_TEST')
    };

    TestBed.configureTestingModule({
      declarations: [RoamingComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: GlobalObjectService, useValue: globalObjectServiceMock },
        { provide: ValidarCompraRoamingService, useValue: validarCompraRoamingServiceMock },
        { provide: ServicioCompartidoService, useValue: servicioCompartidoMock },
        { provide: ProductosOfertaService, useValue: productosOfertaServiceMock },
        { provide: ObtenerMetodosPagoService, useValue: obtenerMetodosPagoServiceMock },
        { provide: MethodsService, useValue: methodsServiceMock },
        { provide: UiServiceService, useValue: uiServiceMock },
        { provide: ValidarDegradacionService, useValue: validarDegradacionServiceMock },
        { provide: SessionService, useValue: sessionServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .overrideComponent(RoamingComponent, {
        set: { template: '' }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RoamingComponent);
    component = fixture.componentInstance;

    component.categoriaEscogida = { codCategoria: '5' };
    component.creditoSaldo = { lblSaldoPrepago: '10' };
    component.zonaRoaming = { zone_code: '7', country_code: '48', country: 'Argentina', zone: 'Claro' };
    component.productoElegido = {
      idProductoDeCompra: '1001',
      codTipoLinea: '1',
      catnId: '2'
    };
  });

  it('debe inicializar opciones de paises en ngOnInit y filtrar cuando se ingresa texto', (done) => {
    fixture.detectChanges();

    expect(component.paises.length).toBe(3);
    expect(globalObjectServiceMock.getObject).toHaveBeenCalledWith('paisesRoaming');

    component.opcionesPaises.subscribe((options) => {
      if (component.paisElegido.value === 'Ar') {
        expect(options.length).toBeGreaterThan(0);
        expect(options[0].country).toEqual('Argentina');
        done();
      }
    });

    component.paisElegido.setValue('Ar');
  });

  it('debe armar requestRoaming y hacer scroll cuando validarCompraRoaming responde OK para clic mensual', () => {
    fixture.detectChanges();

    component.validarCompraRoaming(Constantes.WPSTipoClic.value.clicMensual);

    expect(validarCompraRoamingServiceMock.validarProductodeCompraRoaming).toHaveBeenCalled();
    expect(component.requestRoaming.idSesion).toEqual('SESSION_TEST');
    expect(component.requestRoaming.idProductoServicio).toEqual('966789703');
    expect(methodsServiceMock.scroll).toHaveBeenCalled();
  });

  it('debe habilitar medios de pago cuando productoElegido existe y la validacion roaming es correcta', () => {
    fixture.detectChanges();

    component.habilitarMetodoPago(true);

    expect(validarCompraRoamingServiceMock.validarProductodeCompraRoaming).toHaveBeenCalled();
    expect(component.requestRoaming.idSesion).toEqual('SESSION_TEST');
    expect(obtenerMetodosPagoServiceMock.obtenerMetodosDePago).toHaveBeenCalled();
    expect(component.listaMetodosPago.length).toBe(1);
    expect(component.obtenerMetodosPagoIdRespuesta).toEqual('0');
    expect(component.tipoMetodoPagoStar).toEqual('STAR');
    expect(component.mostrarMedioPagos).toBe(true);
  });

  it('debe mostrar medios de pago cuando no existe producto elegido', () => {
    fixture.detectChanges();
    component.productoElegido = null;

    component.habilitarMetodoPago(true);

    expect(component.mostrarMedioPagos).toBe(true);
  });
});