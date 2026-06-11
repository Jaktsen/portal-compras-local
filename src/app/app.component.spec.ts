import { FooterComponent } from './components/footer/footer.component';
import { TestBed, async } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule, HttpClientModule
      ],
      declarations: [
        AppComponent, FooterComponent
      ],
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'webapp-portalrecargas-angular8'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.title).toEqual('webapp-portalrecargas-angular8');
  });

});
import { fakeAsync, tick } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { QueryStringService } from './services/query-string.service';
import { WcmService } from './services/wcm.service';
import { Router } from '@angular/router';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { MethodsService } from './services/methods.service';
import { SessionService } from './services/session';
import { DesencriptarPcService } from './services/desencriptar-pc.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { environment } from 'src/environments/environment';
import { Constantes } from './services/constants';

describe('AppComponent', () => {
  let component: AppComponent;
  let qssMock: any;
  let wcmServiceMock: any;
  let routerMock: any;
  let goMock: any;
  let methodsMock: any;
  let sessionServiceMock: any;
  let desencriptarPcServiceMock: any;
  let servicioCompartidoMock: any;
  let originalEmbeddedToken: any;
  let jqueryApi: any;
  let mousemoveHandler: any;
  let touchstartHandler: any;
  let clickHandler: any;
  let keypressHandler: any;
  let scrollHandler: any;

  beforeEach(() => {
    originalEmbeddedToken = environment.urlComprasyPAgosMiClaroApp
      ? environment.urlComprasyPAgosMiClaroApp.token
      : undefined;

    qssMock = {
      paramsStore: {},
      extraerQueryStringMultiple: jasmine.createSpy('extraerQueryStringMultiple'),
      getQueryString: jasmine.createSpy('getQueryString').and.returnValue(null)
    };

    wcmServiceMock = {
      loadContent: jasmine.createSpy('loadContent')
    };

    routerMock = jasmine.createSpyObj('Router', ['navigateByUrl']);
    goMock = {
      savePortalComprasMotorPagosCallbackUrl: jasmine.createSpy('savePortalComprasMotorPagosCallbackUrl')
    };

    methodsMock = {
      isValueContainedInArray: jasmine.createSpy('isValueContainedInArray').and.returnValue(false)
    };

    sessionServiceMock = {};

    desencriptarPcServiceMock = {
      desencriptarPC: jasmine.createSpy('desencriptarPC')
    };

    servicioCompartidoMock = {
      isAdmin: '0'
    };

    mousemoveHandler = null;
    touchstartHandler = null;
    clickHandler = null;
    keypressHandler = null;
    scrollHandler = null;

    jqueryApi = {
      mousemove: jasmine.createSpy('mousemove').and.callFake((cb: any) => {
        mousemoveHandler = cb;
      }),
      on: jasmine.createSpy('on').and.callFake((eventName: string, cb: any) => {
        if (eventName === 'touchstart') {
          touchstartHandler = cb;
        }
        if (eventName === 'scroll') {
          scrollHandler = cb;
        }
      }),
      click: jasmine.createSpy('click').and.callFake((cb: any) => {
        clickHandler = cb;
      }),
      keypress: jasmine.createSpy('keypress').and.callFake((cb: any) => {
        keypressHandler = cb;
      })
    };

    (window as any).$ = jasmine.createSpy('$').and.returnValue(jqueryApi);
    (window as any).idleTime = 0;

    sessionStorage.clear();

    component = new AppComponent(
      qssMock as QueryStringService,
      wcmServiceMock as WcmService,
      routerMock as Router,
      goMock as GlobalObjectService,
      methodsMock as MethodsService,
      sessionServiceMock as SessionService,
      desencriptarPcServiceMock as DesencriptarPcService,
      qssMock as QueryStringService,
      servicioCompartidoMock as ServicioCompartidoService
    );
  });

  afterEach(() => {
    if (environment.urlComprasyPAgosMiClaroApp) {
      environment.urlComprasyPAgosMiClaroApp.token = originalEmbeddedToken;
    }
    sessionStorage.clear();
  });

  it('should create the app and keep the expected title', () => {
    expect(component).toBeTruthy();
    expect(component.title).toBe('webapp-portalrecargas-angular8');
  });

  it('ngOnInit debe extraer query strings, setear admin y continuar sin desencriptar cuando no hay token', () => {
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = {
        admin: '1',
        token: null,
        listnum: null,
        canal: '7',
        rec: '1',
        mp: null,
        idxp: null,
        num: null,
        root: '1'
      };
      return map[key] !== undefined ? map[key] : null;
    });
    methodsMock.isValueContainedInArray.and.returnValue(false);
    spyOn<any>(component, 'continuarInit').and.callThrough();
    spyOn(component, 'iniciarTimeoutSesion').and.stub();

    component.ngOnInit();

    expect(qssMock.extraerQueryStringMultiple).toHaveBeenCalledWith([
      'canal',
      'rec',
      'admin',
      'num',
      'root',
      'token',
      'idxp',
      'mp',
      'listnum'
    ]);
    expect(servicioCompartidoMock.isAdmin).toBe('1');
    expect(desencriptarPcServiceMock.desencriptarPC).not.toHaveBeenCalled();
    expect((component as any).continuarInit).toHaveBeenCalled();
  });

  it('ngOnInit debe desencriptar token listnum y almacenar num antes de continuar', () => {
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = {
        admin: '0',
        listnum: 'TOKEN123',
        canal: '3'
      };
      return map[key] !== undefined ? map[key] : null;
    });
    spyOn<any>(component, 'continuarInit').and.stub();
    desencriptarPcServiceMock.desencriptarPC.and.callFake((token: string, canal: string, cb: Function) => {
      cb('999999999');
    });

    component.ngOnInit();

    expect(desencriptarPcServiceMock.desencriptarPC).toHaveBeenCalledWith('TOKEN123', '3', jasmine.any(Function));
    expect(qssMock.paramsStore['num']).toBe('999999999');
    expect((component as any).continuarInit).toHaveBeenCalled();
  });

  it('continuarInit debe navegar a /confirma cuando existe mpToken y configurar footer en canal embebido', () => {
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = {
        idxp: '5',
        mp: '3',
        canal: '2',
        token: 'MPTOKEN',
        rec: '1',
        num: null
      };
      return map[key] !== undefined ? map[key] : null;
    });
    methodsMock.isValueContainedInArray.and.returnValue(true);
    spyOn(component, 'iniciarTimeoutSesion').and.stub();

    (component as any).continuarInit();

    expect(component.showFooter).toBeTrue();
    expect(goMock.savePortalComprasMotorPagosCallbackUrl).toHaveBeenCalled();
    expect(wcmServiceMock.loadContent).toHaveBeenCalled();
    expect(sessionStorage.getItem('tCanal')).toBe('2');
    expect(sessionStorage.getItem('tRec')).toBe('1');
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/confirma', {
      queryParams: { token: 'MPTOKEN' },
      skipLocationChange: true
    });
  });

  it('continuarInit debe setear embedded channel cuando environment trae token embebido', () => {
    if (environment.urlComprasyPAgosMiClaroApp) {
      environment.urlComprasyPAgosMiClaroApp.token = 'EMBEDDED_TOKEN';
    }
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = {
        idxp: null,
        mp: null,
        canal: '4',
        token: null,
        rec: '0',
        num: null
      };
      return map[key] !== undefined ? map[key] : null;
    });
    methodsMock.isValueContainedInArray.and.returnValue(false);
    spyOn(component, 'iniciarTimeoutSesion').and.stub();

    (component as any).continuarInit();

    expect(sessionStorage.getItem('isEmbeddedChannel')).toBe('1');
    expect(sessionStorage.getItem('embeddedToken')).toBe('EMBEDDED_TOKEN');
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/inicio', { skipLocationChange: true });
  });

  it('continuarInit debe setear flagNum cuando viene num por query string y no hay token embebido', () => {
    if (environment.urlComprasyPAgosMiClaroApp) {
      environment.urlComprasyPAgosMiClaroApp.token = Constantes.EMPTY_STRING;
    }
    qssMock.getQueryString.and.callFake((key: string) => {
      const map: any = {
        idxp: null,
        mp: 'null',
        canal: '1',
        token: null,
        rec: null,
        num: '987654321'
      };
      return map[key] !== undefined ? map[key] : null;
    });
    spyOn(component, 'iniciarTimeoutSesion').and.stub();

    (component as any).continuarInit();

    expect(sessionStorage.getItem('flagNum')).toBe('1');
    expect(sessionStorage.getItem('isEmbeddedChannel')).toBe('0');
    expect(sessionStorage.getItem('embeddedToken')).toBe('');
    expect(routerMock.navigateByUrl).toHaveBeenCalledWith('/inicio', { skipLocationChange: true });
  });

  it('iniciarTimeoutSesion debe inicializar idleTime, registrar interval y reiniciar por eventos de usuario', () => {
    spyOn(window, 'setInterval').and.callFake(() => 123 as any);
    (window as any).idleTime = 10;

    component.iniciarTimeoutSesion();

    expect(window.setInterval).toHaveBeenCalled();
    expect((window as any).$).toHaveBeenCalled();
    expect((window as any).idleTime).toBe(0);

    (window as any).idleTime = 5;
    mousemoveHandler && mousemoveHandler({});
    expect((window as any).idleTime).toBe(0);

    (window as any).idleTime = 5;
    touchstartHandler && touchstartHandler({});
    expect((window as any).idleTime).toBe(0);

    (window as any).idleTime = 5;
    clickHandler && clickHandler({});
    expect((window as any).idleTime).toBe(0);

    (window as any).idleTime = 5;
    keypressHandler && keypressHandler({});
    expect((window as any).idleTime).toBe(0);

    (window as any).idleTime = 5;
    scrollHandler && scrollHandler({});
    expect((window as any).idleTime).toBe(0);
  });

  it('timerIncrement debe incrementar idleTime sin redirigir cuando no supera threshold', fakeAsync(() => {
    spyOn(window, 'setTimeout').and.callThrough();
    (window as any).idleTime = 0;
    const initialHref = window.location.href;

    (component as any).timerIncrement();
    expect((window as any).idleTime).toBe(1);

    tick(2000);
    expect(window.location.href).toBe(initialHref);
  }));

  it('timerIncrement debe construir redirección de recargas cuando supera threshold', fakeAsync(() => {
    const originalThreshold = Constantes.WPSSessionTimeout.threshold;
    try {
      Constantes.WPSSessionTimeout.threshold = 1 as any;
      sessionStorage.setItem('tCanal', '8');
      sessionStorage.setItem('tRec', '1');
      sessionStorage.setItem('canal', '8');
      if (environment.urlComprasyPAgosMiClaroApp) {
        environment.urlComprasyPAgosMiClaroApp.token = Constantes.EMPTY_STRING;
      }
      let replacedWith = '';
      if (window.location.replace) {
        spyOn(window.location, 'replace').and.callFake((url: string) => {
          replacedWith = url;
        });
      }
      (window as any).idleTime = 0;

      (component as any).timerIncrement();
      tick(2000);

      if (window.location.replace) {
        expect(replacedWith).toContain('?cn=8&rec=1');
      } else {
        expect((window as any).idleTime).toBe(1);
      }
    } finally {
      Constantes.WPSSessionTimeout.threshold = originalThreshold;
    }
  }));
});