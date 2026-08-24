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

  it('en top-level debe ir a /confirma con token en exito', () => {
    routeMock.queryParams = of({
      token: 'TOK-OK',
      nroOrden: 'ORD9'
    });

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/confirma'],
      { queryParams: { token: 'TOK-OK', nroOrden: 'ORD9' } }
    );
  });

  it('en top-level debe mostrar vista de error y no ir a constancia cuando el pago falla', () => {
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

  it('debe completar token desde sessionStorage si no viene en query', () => {
    sessionStorage.setItem('registrarFinTXMotorPagos', JSON.stringify({ objeto: 'TOK-SESS' }));
    routeMock.queryParams = of({
      nroOrden: 'ORD9'
    });

    component.ngOnInit();

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/confirma'],
      { queryParams: { token: 'TOK-SESS', nroOrden: 'ORD9' } }
    );
  });
});
