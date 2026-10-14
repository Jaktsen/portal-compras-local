import { ElementRef, SimpleChanges } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';

import { NumeroCapchaComponent } from './numero-capcha.component';
import { CaptchaService } from 'src/app/services/catpchaService';
import { LoginService } from 'src/app/services/loginService';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { MethodsService } from './../../services/methods.service';
import { DataLayerService } from 'src/app/services/data-layer.service';
import { Constantes } from '../../services/constants';

describe('NumeroCapchaComponent', () => {
  let component: NumeroCapchaComponent;

  let captchaServiceMock: any;
  let loginServiceMock: any;
  let routerMock: jasmine.SpyObj<Router>;
  let servicioCompartidoMock: any;
  let methodsServiceMock: any;
  let dataLayerMock: any;
  let elementRefMock: any;

  let inputNumeroMock: any;
  let inputCapchaMock: any;
  let inputNumAutoMock: any;

  let inputNumeroListener: any;
  let inputCapchaListener: any;
  let inputNumAutoListener: any;

  function construirComponente() {
    component = new NumeroCapchaComponent(
      new FormBuilder(),
      captchaServiceMock as CaptchaService,
      loginServiceMock as LoginService,
      routerMock,
      servicioCompartidoMock as ServicioCompartidoService,
      elementRefMock as ElementRef,
      methodsServiceMock as MethodsService,
      dataLayerMock as DataLayerService
    );

    component.tipoLogin = '';
    component.numeroTel = '';
    component.isAuthenticated = false;
    component.cambiaNumero = false;
  }

  beforeEach(() => {
    sessionStorage.clear();

    inputNumeroListener = null;
    inputCapchaListener = null;
    inputNumAutoListener = null;

    inputNumeroMock = {
      value: '',
      focus: jasmine.createSpy('focus'),
      blur: jasmine.createSpy('blur'),
      addEventListener: jasmine
        .createSpy('addEventListener')
        .and.callFake((evento: string, listener: any) => {
          if (evento === 'input') {
            inputNumeroListener = listener;
          }
        })
    };

    inputCapchaMock = {
      value: '',
      focus: jasmine.createSpy('focus'),
      blur: jasmine.createSpy('blur'),
      addEventListener: jasmine
        .createSpy('addEventListener')
        .and.callFake((evento: string, listener: any) => {
          if (evento === 'input') {
            inputCapchaListener = listener;
          }
        })
    };

    inputNumAutoMock = {
      value: '',
      focus: jasmine.createSpy('focus'),
      blur: jasmine.createSpy('blur'),
      addEventListener: jasmine
        .createSpy('addEventListener')
        .and.callFake((evento: string, listener: any) => {
          if (evento === 'input') {
            inputNumAutoListener = listener;
          }
        })
    };

    elementRefMock = {
      nativeElement: {
        querySelector: jasmine
          .createSpy('querySelector')
          .and.callFake((selector: string) => {
            if (selector === '#inputNumero') {
              return inputNumeroMock;
            }

            if (selector === '#inputCapcha') {
              return inputCapchaMock;
            }

            if (selector === '#inputNumAuto') {
              return inputNumAutoMock;
            }

            return null;
          })
      }
    };

    captchaServiceMock = {
      captchaBase64Image: 'data:image/png;base64,CAPTCHA_TEST',
      captcha: 'ABC12',
      getCaptcha: jasmine
        .createSpy('getCaptcha')
        .and.callFake((callback: any) => {
          callback();
        })
    };

    loginServiceMock = {
      obtenerTipoUsuarioResponse: {
        idRespuesta: null,
        datosCliente: {},
        errorService: false
      },
      obtenerClienteNoAutenticadoResponse: {
        idRespuesta: null,
        datosCliente: {},
        errorService: false
      },
      obtenerTipoUsuario: jasmine
        .createSpy('obtenerTipoUsuario')
        .and.callFake((_request: any, callback: any) => {
          callback();
        }),
      getObtenerTipoClienteNoAutenticado: jasmine
        .createSpy('getObtenerTipoClienteNoAutenticado')
        .and.callFake((_request: any, callback: any) => {
          callback();
        })
    };

    routerMock = jasmine.createSpyObj(
      'Router',
      ['navigateByUrl']
    );

    servicioCompartidoMock = {
      canal: '1',
      recarga: false,
      captcha: '',
      isRecargas: jasmine
        .createSpy('isRecargas')
        .and.returnValue(false)
    };

    methodsServiceMock = {
      isEqualToMiClaroAppOriginalLine: jasmine
        .createSpy('isEqualToMiClaroAppOriginalLine')
        .and.returnValue(false)
    };

    dataLayerMock = {
      gtm_Event_term: jasmine.createSpy('gtm_Event_term'),
      gtm_EventLoginSuccess: jasmine.createSpy(
        'gtm_EventLoginSuccess'
      ),
      gtm_EventLoginError: jasmine.createSpy(
        'gtm_EventLoginError'
      ),
      gtm_Event_medio_pago: jasmine.createSpy(
        'gtm_Event_medio_pago'
      )
    };

    construirComponente();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('debe crear el componente y formularios base', () => {
    expect(component).toBeTruthy();
    expect(component.loginForm).toBeTruthy();
    expect(component.loginFormAuto).toBeTruthy();
    expect(component.tipoLinea).toBe('M');
    expect(component.placeHolder).toBe(
      'Ingrese una línea Claro'
    );
  });

  it('ngOnInit debe eliminar tipoLogin de sessionStorage', () => {
    sessionStorage.setItem(
      'tipoLogin',
      'loginAuto'
    );

    component.ngOnInit();

    expect(
      sessionStorage.getItem('tipoLogin')
    ).toBeNull();
  });

  it('ngOnInit debe cargar captcha para loginNoAuto', () => {
    component.tipoLogin = 'loginNoAuto';

    component.ngOnInit();

    expect(
      captchaServiceMock.getCaptcha
    ).toHaveBeenCalled();

    expect(component.captchaImage).toBe(
      'data:image/png;base64,CAPTCHA_TEST'
    );
  });

  it('ngOnInit debe configurar numero y deshabilitarlo para loginAuto', () => {
    component.tipoLogin = 'loginAuto';
    component.numeroTel = '999888777';

    component.ngOnInit();

    expect(
      component.loginFormAuto.controls.numeroAuto.value
    ).toBe('999888777');

    expect(
      component.loginFormAuto.controls.numeroAuto.disabled
    ).toBeTrue();

    expect(
      captchaServiceMock.getCaptcha
    ).not.toHaveBeenCalled();
  });

  it('ngOnInit debe cargar captcha para loginInicio no autenticado', () => {
    component.tipoLogin = 'loginInicio';
    component.isAuthenticated = false;

    component.ngOnInit();

    expect(
      captchaServiceMock.getCaptcha
    ).toHaveBeenCalled();
  });

  it('ngOnInit no debe cargar captcha para loginInicio autenticado', () => {
    component.tipoLogin = 'loginInicio';
    component.isAuthenticated = true;

    component.ngOnInit();

    expect(
      captchaServiceMock.getCaptcha
    ).not.toHaveBeenCalled();
  });

  it('ngOnInit debe ocultar opcion cambiar para canal Mi Claro Corpo', () => {
    servicioCompartidoMock.canal =
      Constantes.CANALES.MICLARO_CORPO;

    component.ngOnInit();

    expect(component.mostrarCambiar).toBeFalse();
    expect(component.placeHolder).toBe('');
  });

  it('ngOnInit debe ocultar opcion cambiar para canal Mi Claro Web', () => {
    servicioCompartidoMock.canal =
      Constantes.CANALES.MICLARO_WEB;

    component.ngOnInit();

    expect(component.mostrarCambiar).toBeFalse();
    expect(component.placeHolder).toBe('');
  });

  it('ngOnChanges debe llamar cambiarNumero cuando cambiaNumero es true', () => {
    component.cambiaNumero = true;

    spyOn(component, 'cambiarNumero');

    component.ngOnChanges(
      {} as SimpleChanges
    );

    expect(
      component.cambiarNumero
    ).toHaveBeenCalledWith('2');
  });

  it('ngOnChanges no debe llamar cambiarNumero cuando cambiaNumero es false', () => {
    component.cambiaNumero = false;

    spyOn(component, 'cambiarNumero');

    component.ngOnChanges(
      {} as SimpleChanges
    );

    expect(
      component.cambiarNumero
    ).not.toHaveBeenCalled();
  });

  it('ngAfterViewInit debe registrar filtros para numero y captcha en loginInicio', () => {
    component.tipoLogin = 'loginInicio';

    component.ngAfterViewInit();

    expect(
      inputNumeroMock.addEventListener
    ).toHaveBeenCalledWith(
      'input',
      jasmine.any(Function)
    );

    expect(
      inputCapchaMock.addEventListener
    ).toHaveBeenCalledWith(
      'input',
      jasmine.any(Function)
    );
  });

  it('ngAfterViewInit debe eliminar caracteres no numericos del telefono', () => {
    component.tipoLogin = 'loginNoAuto';

    component.ngAfterViewInit();

    const contexto = {
      value: '9A8-7B6'
    };

    inputNumeroListener.call(contexto);

    expect(contexto.value).toBe('9876');
  });

  it('ngAfterViewInit debe eliminar caracteres especiales del captcha', () => {
    component.tipoLogin = 'loginNoAuto';

    component.ngAfterViewInit();

    const contexto = {
      value: 'A1-@b2!'
    };

    inputCapchaListener.call(contexto);

    expect(contexto.value).toBe('A1b2');
  });

  it('ngAfterViewInit debe limpiar caracteres no numericos en loginAuto', () => {
    component.tipoLogin = 'loginAuto';

    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '1234A567'
    );

    component.ngAfterViewInit();

    inputNumAutoListener();

    expect(
      component.loginFormAuto.controls.numeroAuto.value
    ).toBe('1234567');
  });

  it('ngAfterViewInit debe enviar linea movil automatica al completar 9 digitos', () => {
    component.tipoLogin = 'loginAuto';
    component.cambiandoNumero = true;

    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    spyOn(component, 'onSubmitAuto');

    component.ngAfterViewInit();

    inputNumAutoListener();

    expect(
      component.loginFormAuto.controls.numeroAuto.disabled
    ).toBeTrue();

    expect(component.cambiandoNumero).toBeFalse();

    expect(
      component.onSubmitAuto
    ).toHaveBeenCalled();
  });

  it('ngAfterViewInit debe enviar codigo fijo automatico al completar 8 digitos', () => {
    component.tipoLogin = 'loginAuto';
    component.cambiandoNumero = true;

    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '12345678'
    );

    spyOn(component, 'onSubmitAuto');

    component.ngAfterViewInit();

    inputNumAutoListener();

    expect(
      component.loginFormAuto.controls.numeroAuto.disabled
    ).toBeTrue();

    expect(
      component.onSubmitAuto
    ).toHaveBeenCalled();
  });

  it('cambiarTipoLinea debe configurar validadores y placeholder movil', () => {
    component.cambiarTipoLinea('M');

    expect(component.tipoLinea).toBe('M');
    expect(component.placeHolder).toBe(
      'Ingrese una Línea Claro'
    );

    component.loginForm.controls.telephone.setValue(
      '12345678'
    );

    component.loginForm.controls.telephone.updateValueAndValidity();

    expect(
      component.loginForm.controls.telephone.hasError(
        'minlength'
      )
    ).toBeTrue();
  });

  it('cambiarTipoLinea debe configurar validadores y placeholder fijo', () => {
    component.cambiarTipoLinea('F');

    expect(component.tipoLinea).toBe('F');
    expect(component.placeHolder).toBe(
      'Ingrese tu Código de Pago'
    );

    component.loginForm.controls.telephone.setValue(
      '1234567'
    );

    component.loginForm.controls.telephone.updateValueAndValidity();

    expect(
      component.loginForm.controls.telephone.valid
    ).toBeTrue();
  });

  it('cargaModalHogar debe alternar modalAbierto', () => {
    expect(component.modalAbierto).toBeFalse();

    component.cargaModalHogar();

    expect(component.modalAbierto).toBeTrue();

    component.cargaModalHogar();

    expect(component.modalAbierto).toBeFalse();
  });

  it('cargaModalHomeHogar debe alternar modalHomeAbierto', () => {
    expect(component.modalHomeAbierto).toBeFalse();

    component.cargaModalHomeHogar();

    expect(component.modalHomeAbierto).toBeTrue();

    component.cargaModalHomeHogar();

    expect(component.modalHomeAbierto).toBeFalse();
  });

  it('getErrorMessage debe devolver error requerido para linea movil', () => {
    component.tipoLinea = 'M';

    component.loginForm.controls.telephone.setValue('');
    component.loginForm.controls.telephone.markAsTouched();
    component.loginForm.controls.telephone.updateValueAndValidity();

    expect(
      component.getErrorMessage('telephone')
    ).toBe('Tienes que ingresar un número');
  });

  it('getErrorMessage debe devolver error requerido para codigo de pago', () => {
    component.tipoLinea = 'F';

    component.loginForm.controls.telephone.setValue('');
    component.loginForm.controls.telephone.updateValueAndValidity();

    expect(
      component.getErrorMessage('telephone')
    ).toBe(
      'Tienes que ingresar tu código de pago'
    );
  });

  it('getErrorMessage debe devolver mensajes de servidor y numero no Claro', () => {
    component.loginForm.controls.telephone.setErrors({
      serverError: true
    });

    expect(
      component.getErrorMessage('telephone')
    ).toBe(
      Constantes.WPSMensajeError.value.upps_descripcion01 +
      Constantes.WPSMensajeError.value.upps_descripcion02
    );

    component.loginForm.controls.telephone.setErrors({
      noClaro: true
    });

    expect(
      component.getErrorMessage('telephone')
    ).toBe(
      Constantes.WPSMensajeError.value.noClaro
    );
  });

  it('getErrorMessage debe devolver mensajes del captcha', () => {
    component.loginForm.controls.capcha.setErrors({
      incorrect: true
    });

    expect(
      component.getErrorMessage('capcha')
    ).toBe('Código captcha incorrecto');

    component.loginForm.controls.capcha.setErrors({
      required: true
    });

    expect(
      component.getErrorMessage('capcha')
    ).toBe('Ingresa el captcha');
  });

  it('getErrorMessage debe devolver mensajes para numeroAuto', () => {
    component.loginFormAuto.controls.numeroAuto.setErrors({
      required: true
    });

    expect(
      component.getErrorMessage('numeroAuto')
    ).toBe('Tienes que ingresar un número');

    component.loginFormAuto.controls.numeroAuto.setErrors({
      serverError: true
    });

    expect(
      component.getErrorMessage('numeroAuto')
    ).toBe(
      Constantes.WPSMensajeError.value.upps_descripcion01 +
      Constantes.WPSMensajeError.value.upps_descripcion02
    );

    component.loginFormAuto.controls.numeroAuto.setErrors({
      noClaro: true
    });

    expect(
      component.getErrorMessage('numeroAuto')
    ).toBe(
      Constantes.WPSMensajeError.value.noClaro
    );
  });

  it('getErrorMessage debe usar validacion de telephone en caso default', () => {
    component.loginForm.controls.telephone.setErrors({
      required: true
    });

    expect(
      component.getErrorMessage('otro')
    ).toBe('Tienes que ingresar un número');

    component.loginForm.controls.telephone.setErrors(
      null
    );

    expect(
      component.getErrorMessage('otro')
    ).toBe('');
  });

  it('cargarCaptcha debe obtener la imagen y limpiar el campo captcha', () => {
    component.loginForm.controls.capcha.setValue(
      'ABCDE'
    );

    component.cargarCaptcha();

    expect(
      captchaServiceMock.getCaptcha
    ).toHaveBeenCalled();

    expect(component.captchaImage).toBe(
      'data:image/png;base64,CAPTCHA_TEST'
    );

    expect(
      component.loginForm.controls.capcha.value
    ).toBe('');
  });

  it('onSubmit debe construir request de usuario no autenticado', () => {
    component.loginForm.controls.telephone.setValue(
      '999888777'
    );

    component.loginForm.controls.capcha.setValue(
      'ABC12'
    );

    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: false
    };

    component.onSubmit();

    expect(
      loginServiceMock.obtenerTipoUsuario
    ).toHaveBeenCalled();

    const request =
      loginServiceMock.obtenerTipoUsuario.calls
        .mostRecent().args[0];

    expect(request.msisdn).toBe('999888777');
    expect(request.codigocaptcha).toBe('ABC12');
    expect(request.codigocaptchasesion).toBe('ABC12');
    expect(request.fuenteIngreso).toBe('OTRO');
    expect(request.autenticado).toBeFalse();
    // El mock devuelve idRespuesta null.
    // El componente retorna antes de desactivar el loading.
    expect(component.isLoading).toBeTrue();
  });

  it('onSubmit debe emitir error de servicio', () => {
    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: true
    };

    spyOn(component.flagErrorService, 'emit');

    component.onSubmit();

    expect(
      component.flagErrorService.emit
    ).toHaveBeenCalledWith(true);

    expect(component.isLoading).toBeFalse();
  });

  it('onSubmit debe procesar login exitoso', () => {
    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idExito,
      datosCliente: {
        tipoLinea: '1',
        tipoCliente: '1'
      },
      errorService: false
    };

    spyOn(component.mostrarContenidoEvent, 'emit');

    component.onSubmit();

    expect(
      component.loginForm.controls.telephone.disabled
    ).toBeTrue();

    expect(
      component.mostrarContenidoEvent.emit
    ).toHaveBeenCalledWith(true);

    expect(
      routerMock.navigateByUrl
    ).toHaveBeenCalledWith(
      '/home',
      {
        skipLocationChange: true
      }
    );

    expect(
      sessionStorage.getItem('tipoLogin')
    ).toBe('loginAuto');

    expect(component.isLoading).toBeFalse();
  });

  it('onSubmit debe registrar login exitoso para Recargas', () => {
    servicioCompartidoMock.isRecargas.and.returnValue(
      true
    );

    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idExito,
      datosCliente: {
        tipoLinea: '1'
      },
      errorService: false
    };

    component.onSubmit();

    expect(
      dataLayerMock.gtm_Event_term
    ).toHaveBeenCalledWith(
      'recargas_inicio_sesion_click',
      'continuar'
    );

    expect(
      dataLayerMock.gtm_EventLoginSuccess
    ).toHaveBeenCalledWith(
      'recargas_inicio_sesion',
      'success'
    );
  });

  it('onSubmit no debe guardar loginAuto cuando corresponde a flujo Recargas', () => {
    servicioCompartidoMock.canal =
      Constantes.PORTAL_FLOW.RECARGAS_CANALES[0];

    servicioCompartidoMock.recarga = true;

    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idExito,
      datosCliente: {},
      errorService: false
    };

    component.onSubmit();

    expect(
      sessionStorage.getItem('tipoLogin')
    ).toBeNull();
  });

  it('onSubmit debe marcar captcha incorrecto y solicitar uno nuevo', () => {
    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idErroCapcha,
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');
    spyOn(component, 'cargarCaptcha');

    component.onSubmit();

    expect(
      component.loginForm.controls.capcha.errors
    ).toEqual({
      incorrect: true
    });

    expect(
      inputCapchaMock.focus
    ).toHaveBeenCalled();

    expect(
      component.cargarCaptcha
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);
  });

  it('onSubmit debe registrar error de captcha para Recargas', () => {
    servicioCompartidoMock.isRecargas.and.returnValue(
      true
    );

    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idErroCapcha,
      datosCliente: {},
      errorService: false
    };

    spyOn(component, 'cargarCaptcha');

    component.onSubmit();

    expect(
      dataLayerMock.gtm_EventLoginError
    ).toHaveBeenCalledWith(
      'recargas_inicio_sesion',
      'failure',
      'error capcha'
    );
  });

  it('onSubmit debe marcar numero no Claro', () => {
    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idNoEsClaro,
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');
    spyOn(component, 'cargarCaptcha');

    component.onSubmit();

    expect(
      component.loginForm.controls.telephone.errors
    ).toEqual({
      noClaro: true
    });

    expect(
      inputNumeroMock.focus
    ).toHaveBeenCalled();

    expect(
      component.cargarCaptcha
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);
  });

  it('onSubmit debe marcar error de servidor para respuesta no controlada', () => {
    loginServiceMock.obtenerTipoUsuarioResponse = {
      idRespuesta: '999',
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');
    spyOn(component, 'cargarCaptcha');

    component.onSubmit();

    expect(
      component.loginForm.controls.telephone.errors
    ).toEqual({
      serverError: true
    });

    expect(
      inputNumeroMock.focus
    ).toHaveBeenCalled();

    expect(
      component.cargarCaptcha
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);
  });

  it('cambiarNumero con opcion 1 debe habilitar telefono y cargar captcha', () => {
    component.loginForm.controls.telephone.disable();

    spyOn(component.resetEvent, 'emit');
    spyOn(component, 'cargarCaptcha');

    component.cambiarNumero('1');

    expect(
      dataLayerMock.gtm_Event_medio_pago
    ).toHaveBeenCalledWith(
      'compras_inicio_sesion_click',
      'cambiar'
    );

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);

    expect(
      component.loginForm.controls.telephone.enabled
    ).toBeTrue();

    expect(
      component.cargarCaptcha
    ).toHaveBeenCalled();

    expect(
      inputNumeroMock.focus
    ).toHaveBeenCalled();
  });

  it('cambiarNumero con opcion 2 debe habilitar numeroAuto', () => {
    component.loginFormAuto.controls.numeroAuto.disable();

    spyOn(component.resetEvent, 'emit');

    component.cambiarNumero('2');

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);

    expect(component.cambiandoNumero).toBeTrue();

    expect(
      component.loginFormAuto.controls.numeroAuto.enabled
    ).toBeTrue();

    expect(
      inputNumAutoMock.focus
    ).toHaveBeenCalled();
  });

  it('cambiarNumero debe registrar evento adicional para Recargas', () => {
    servicioCompartidoMock.isRecargas.and.returnValue(
      true
    );

    component.cambiarNumero('2');

    expect(
      dataLayerMock.gtm_Event_term
    ).toHaveBeenCalledWith(
      'recargas_inicio_sesion_click',
      'cambiar'
    );
  });

  it('onSubmitAuto no debe consultar cuando el numero esta vacio', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '   '
    );

    component.onSubmitAuto();

    expect(
      loginServiceMock
        .getObtenerTipoClienteNoAutenticado
    ).not.toHaveBeenCalled();

    expect(component.isLoading).toBeFalse();
  });

  it('onSubmitAuto debe construir request no autenticado para otra linea', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    methodsServiceMock
      .isEqualToMiClaroAppOriginalLine
      .and.returnValue(false);

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: false
    };

    component.onSubmitAuto();

    const request =
      loginServiceMock
        .getObtenerTipoClienteNoAutenticado
        .calls.mostRecent().args[0];

    expect(request).toEqual({
      msisdn: '999888777',
      codigocaptcha: '',
      fuenteIngreso: 'HEADER',
      autenticado: false,
      isPontisEnabled: null
    });

    // El mock devuelve idRespuesta null.
    // El componente retorna antes de desactivar el loading.
    expect(component.isLoading).toBeTrue();
  });

  it('onSubmitAuto debe construir request autenticado para la linea original', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    methodsServiceMock
      .isEqualToMiClaroAppOriginalLine
      .and.returnValue(true);

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: false
    };

    component.onSubmitAuto();

    const request =
      loginServiceMock
        .getObtenerTipoClienteNoAutenticado
        .calls.mostRecent().args[0];

    expect(request.autenticado).toBeTrue();
  });

  it('onSubmitAuto debe emitir error de servicio', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: true
    };

    spyOn(component.flagErrorService, 'emit');

    component.onSubmitAuto();

    expect(
      component.flagErrorService.emit
    ).toHaveBeenCalledWith(true);

    expect(component.isLoading).toBeFalse();
  });

  it('onSubmitAuto debe mantener loading activo cuando idRespuesta es null', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: null,
      datosCliente: {},
      errorService: false
    };

    component.onSubmitAuto();

    expect(component.isLoading).toBeTrue();

    expect(component.loginFormAuto.controls.numeroAuto.enabled).toBeTrue();
  });

  it('onSubmitAuto debe procesar respuesta exitosa', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idExito,
      datosCliente: {
        tipoLinea: '1',
        tipoCliente: '1'
      },
      errorService: false
    };

    spyOn(component.mostrarContenidoEvent, 'emit');

    component.onSubmitAuto();

    expect(
      component.loginFormAuto.controls.numeroAuto.disabled
    ).toBeTrue();

    expect(
      component.mostrarContenidoEvent.emit
    ).toHaveBeenCalledWith(true);

    expect(component.isLoading).toBeFalse();
  });

  it('onSubmitAuto debe marcar noClaro cuando la linea no es Claro', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value.idNoEsClaro,
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');

    component.onSubmitAuto();

    expect(
      component.loginFormAuto.controls.numeroAuto.errors
    ).toEqual({
      noClaro: true
    });

    expect(
      inputNumAutoMock.blur
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);
  });

  it('onSubmitAuto debe marcar noClaro cuando la linea fija no tiene paquetes', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '12345678'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta:
        Constantes.WPSCodigoError.value
          .idFijaSinPaquetes,
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');

    component.onSubmitAuto();

    expect(
      component.loginFormAuto.controls.numeroAuto.errors
    ).toEqual({
      noClaro: true
    });

    expect(
      inputNumAutoMock.blur
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);
  });

  it('onSubmitAuto debe marcar error de servidor para respuesta no controlada', () => {
    component.loginFormAuto.controls.numeroAuto.enable();
    component.loginFormAuto.controls.numeroAuto.setValue(
      '999888777'
    );

    loginServiceMock.obtenerClienteNoAutenticadoResponse = {
      idRespuesta: '999',
      datosCliente: {},
      errorService: false
    };

    spyOn(component.resetEvent, 'emit');

    component.onSubmitAuto();

    expect(
      component.loginFormAuto.controls.numeroAuto.errors
    ).toEqual({
      serverError: true
    });

    expect(
      inputNumAutoMock.blur
    ).toHaveBeenCalled();

    expect(
      component.resetEvent.emit
    ).toHaveBeenCalledWith(true);

    expect(component.isLoading).toBeFalse();
  });
});