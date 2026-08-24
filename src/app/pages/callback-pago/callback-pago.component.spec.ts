import { CallbackPagoComponent } from './callback-pago.component';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

describe('CallbackPagoComponent', () => {
  let component: CallbackPagoComponent;
  let routerMock: jasmine.SpyObj<Router>;
  let routeMock: any;

  beforeEach(() => {
    sessionStorage.clear();
    routerMock = jasmine.createSpyObj('Router', ['navigate']);
    routeMock = {
      queryParams: of({})
    };
    spyOnProperty(window, 'parent', 'get').and.returnValue(window);
    spyOn(window, 'postMessage');
    component = new CallbackPagoComponent(routeMock as ActivatedRoute, routerMock);
  });

  it('en top-level debe mostrar pago exitoso sin llamar pagarDocumento ni ir a confirma', () => {
    routeMock.queryParams = of({
      token: 'TOK-OK',
      nroOrden: 'ORD9',
      idTransaccion: 'TX-1'
    });

    component.ngOnInit();

    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(component.esExito).toBeTrue();
    expect(component.esError).toBeFalse();
    expect(component.mostrarLoading).toBeFalse();
    expect(component.nroOrden).toBe('ORD9');
    expect(component.token).toBe('TOK-OK');
  });

  it('en top-level debe mostrar vista de error cuando el pago falla', () => {
    routeMock.queryParams = of({
      token: 'TOK-ERR',
      nroOrden: 'ORD8',
      codigo: '11',
      mensaje: 'Fondos insuficientes'
    });

    component.ngOnInit();

    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(component.esError).toBeTrue();
    expect(component.esExito).toBeFalse();
    expect(component.mostrarLoading).toBeFalse();
    expect(component.mensaje).toBe('Fondos insuficientes');
  });

  it('codigo vacio de Motor Pagos es exito', () => {
    routeMock.queryParams = of({
      nroOrden: '10051737',
      idTransaccion: 'cb63-test',
      codigo: '',
      mensaje: 'OK'
    });

    component.ngOnInit();

    expect(component.esExito).toBeTrue();
    expect(component.esError).toBeFalse();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('debe completar token desde sessionStorage si no viene en query', () => {
    sessionStorage.setItem('registrarFinTXMotorPagos', JSON.stringify({ objeto: 'TOK-SESS' }));
    routeMock.queryParams = of({
      nroOrden: 'ORD9'
    });

    component.ngOnInit();

    expect(component.token).toBe('TOK-SESS');
    expect(component.esExito).toBeTrue();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
