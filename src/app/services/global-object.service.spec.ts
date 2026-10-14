import { TestBed } from '@angular/core/testing';

import { GlobalObjectService } from './global-object.service';

describe('GlobalObjectService', () => {
  let service: GlobalObjectService;
  let originalUrl: string;

  beforeEach(() => {
    originalUrl = window.location.href;

    TestBed.configureTestingModule({
      providers: [
        GlobalObjectService
      ]
    });

    service = TestBed.get(GlobalObjectService);

    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
    window.onpopstate = null;

    try {
      window.history.replaceState(
        null,
        '',
        originalUrl
      );
    } catch (e) { }

    delete (window as any).objetoGlobalTest;
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('getWindow debe devolver la ventana global', () => {
    expect(service.getWindow()).toBe(window);
  });

  it('nativeWindow debe devolver la ventana global', () => {
    expect(service.nativeWindow).toBe(window);
  });

  it('getWindowLocationHref debe devolver la URL actual', () => {
    expect(service.getWindowLocationHref()).toBe(
      window.location.href
    );
  });

  it('goToLink debe abrir la URL en una nueva ventana', () => {
    const openSpy = spyOn(window, 'open');

    service.goToLink(
      'https://www.claro.com.pe/'
    );

    expect(openSpy).toHaveBeenCalledWith(
      'https://www.claro.com.pe/',
      '_blank'
    );
  });

  it('deshabilitarRetrocederNavegador debe registrar el estado actual', () => {
    const pushStateSpy = spyOn(
      window.history,
      'pushState'
    );

    service.deshabilitarRetrocederNavegador();

    expect(pushStateSpy).toHaveBeenCalledWith(
      null,
      '',
      window.location.href
    );

    expect(window.onpopstate).toEqual(
      jasmine.any(Function)
    );
  });

  it('deshabilitarRetrocederNavegador debe volver a registrar el estado al ejecutar popstate', () => {
    const pushStateSpy = spyOn(
      window.history,
      'pushState'
    );

    service.deshabilitarRetrocederNavegador();

    pushStateSpy.calls.reset();

    const popStateEvent = new PopStateEvent(
      'popstate',
      {
        state: null
      }
    );

    window.dispatchEvent(popStateEvent);

    expect(pushStateSpy).toHaveBeenCalledWith(
      null,
      '',
      window.location.href
    );
  });

  it('getObject debe devolver una propiedad registrada en window', () => {
    const objetoGlobal = {
      id: 'OBJ-001',
      nombre: 'Objeto global de prueba'
    };

    (window as any).objetoGlobalTest =
      objetoGlobal;

    expect(
      service.getObject('objetoGlobalTest')
    ).toBe(objetoGlobal);
  });

  it('getObject debe devolver undefined cuando la propiedad no existe', () => {
    expect(
      service.getObject(
        'propiedadGlobalQueNoExiste'
      )
    ).toBeUndefined();
  });

  it('sessionStorageSave debe guardar un valor en sessionStorage', () => {
    service.sessionStorageSave(
      'clave-test',
      'valor-test'
    );

    expect(
      sessionStorage.getItem('clave-test')
    ).toBe('valor-test');
  });

  it('sessionStorageRetrieve debe recuperar un valor de sessionStorage', () => {
    sessionStorage.setItem(
      'clave-test',
      'valor-test'
    );

    expect(
      service.sessionStorageRetrieve(
        'clave-test'
      )
    ).toBe('valor-test');
  });

  it('sessionStorageRetrieve debe devolver null cuando la clave no existe', () => {
    expect(
      service.sessionStorageRetrieve(
        'clave-inexistente'
      )
    ).toBeNull();
  });

  it('savePortalComprasMotorPagosCallbackUrl debe apuntar a la base /comprasclaro/', () => {
    window.history.replaceState(
      null,
      '',
      '/comprasclaro/'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );

    expect(service.callbackUrl).not.toContain(
      'callback-pago'
    );
  });

  it('savePortalComprasMotorPagosCallbackUrl debe eliminar index.html', () => {
    window.history.replaceState(
      null,
      '',
      '/comprasclaro/index.html'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );

    expect(service.callbackUrl).not.toContain(
      'index.html'
    );
  });

  it('savePortalComprasMotorPagosCallbackUrl debe eliminar callback-pago de la ruta', () => {
    window.history.replaceState(
      null,
      '',
      '/comprasclaro/callback-pago/'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );

    expect(service.callbackUrl).not.toContain(
      'callback-pago'
    );
  });

  it('savePortalComprasMotorPagosCallbackUrl debe agregar slash final cuando la ruta no lo contiene', () => {
    window.history.replaceState(
      null,
      '',
      '/comprasclaro'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );

    expect(
      service.callbackUrl.charAt(
        service.callbackUrl.length - 1
      )
    ).toBe('/');
  });

  it('savePortalComprasMotorPagosCallbackUrl debe usar /comprasclaro/ cuando la ruta actual no pertenece al portal', () => {
    window.history.replaceState(
      null,
      '',
      '/otra-aplicacion/inicio'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );
  });

  it('savePortalComprasMotorPagosCallbackUrl debe retirar el contenido posterior al signo de admiracion', () => {
    window.history.replaceState(
      null,
      '',
      '/comprasclaro/!ruta-interna'
    );

    service.savePortalComprasMotorPagosCallbackUrl();

    expect(service.callbackUrl).toBe(
      window.location.origin +
      '/comprasclaro/'
    );

    expect(service.callbackUrl).not.toContain(
      '!ruta-interna'
    );
  });
});