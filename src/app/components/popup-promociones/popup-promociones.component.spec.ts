import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';

import { PopupPromocionesComponent } from './popup-promociones.component';
import { Constantes } from 'src/app/services/constants';

describe('PopupPromocionesComponent', () => {
  let component: PopupPromocionesComponent;
  let formBuilder: FormBuilder;

  let mockEnviarCorreo: any;
  let mockPopupService: any;
  let mockMethodsService: any;
  let mockServicioCompartido: any;
  let mockTrazabilidadService: any;
  let mockSessionService: any;

  beforeEach(() => {
    formBuilder = new FormBuilder();

    mockEnviarCorreo = jasmine.createSpyObj('CorreoEnviarService', ['enviarNotificacion']);
    mockEnviarCorreo.enviarNotificacion.and.returnValue(
      of({
        comunResponseType: {
          MessageResponse: {
            Body: {
              defaultServiceResponse: {
                idRespuesta: '0'
              }
            }
          }
        }
      })
    );

    mockPopupService = jasmine.createSpyObj('PopupService', ['changeActionMessage']);

    mockMethodsService = jasmine.createSpyObj('MethodsService', [
      'isFlowPortalRecargas',
      'isPortalIntegrated'
    ]);
    mockMethodsService.isFlowPortalRecargas.and.returnValue(false);
    mockMethodsService.isPortalIntegrated.and.returnValue(false);

    mockServicioCompartido = {
      idProductoServicio: '51966789703',
      msisdn: '966789703',
      canal: '3',
      tipoLinea: '1',
      autenticado: true
    };

    mockTrazabilidadService = jasmine.createSpyObj(
      'RegistrarTrazabilidadOfertaService',
      ['registrarTrazabilidadOferta']
    );

    mockSessionService = jasmine.createSpyObj('SessionService', ['getSessionId']);
    mockSessionService.getSessionId.and.returnValue('SESSION_TEST');

    component = new PopupPromocionesComponent(
      formBuilder,
      mockEnviarCorreo,
      mockPopupService,
      mockMethodsService,
      mockServicioCompartido,
      mockTrazabilidadService,
      mockSessionService
    );

    component.infoPopUp = {
      reload: false,
      idTransaccionCompra: 'TRX001',
      idCategoria: '1',
      canjeEventosNotificacionUrl: 'http://imagen',
      canjeFechaSorteo: '2099-12-31',
      canjeAsuntoCorreo: 'Asunto',
      canjeTextoNotificacionCorreo: 'Texto',
      linkCondicionesCanje: 'http://condiciones'
    };

    component.nombrePopUp = 'Constancia';
  });

  it('debe crear el componente y asignar variable en ngOnInit', () => {
    component.ngOnInit();

    expect(component).toBeTruthy();
    expect(component.variable).toBeDefined();
    expect(component.variable).toBeGreaterThan(0);
  });

  it('debe emitir false al cerrar el popup', () => {
    spyOn(component.popupAbierto, 'emit');

    component.cerrarPop();

    expect(component.popupAbierto.emit).toHaveBeenCalledWith(false);
  });

  it('debe llamar finalizarError cuando cerrarMessagePop tiene reload=true', () => {
    spyOn(component, 'finalizarError');
    component.infoPopUp = { reload: true };

    component.cerrarMessagePop();

    expect(component.finalizarError).toHaveBeenCalled();
  });

  it('debe llamar cerrarPop cuando cerrarMessagePop tiene reload=false', () => {
    spyOn(component, 'cerrarPop');
    component.infoPopUp = { reload: false };

    component.cerrarMessagePop();

    expect(component.cerrarPop).toHaveBeenCalled();
  });

  it('debe emitir estado false y email vacio al cerrar popup email', () => {
    spyOn(component.popupAbierto, 'emit');

    component.cerrarPopEmail();

    expect(component.popupAbierto.emit).toHaveBeenCalledWith({
      state: false,
      email: ''
    });
  });

  it('debe actualizar email y emitir la informacion del correo', async () => {
    spyOn(component.popupAbierto, 'emit');
    component.correoForm.controls.correo.setValue('nuevo@correo.com');

    component.actualizarEmail();

    expect(mockEnviarCorreo.enviarNotificacion).toHaveBeenCalled();
    expect(component.popupAbierto.emit).toHaveBeenCalledWith({
      state: false,
      email: 'nuevo@correo.com'
    });
  });

  it('debe construir request auto para flujo no eventos', () => {
    component.infoPopUp.idCategoria = '1';
    component.correoForm.controls.correo.setValue('normal@correo.com');

    const request = component.getRequestAuto();

    expect(request.idProductoServicio).toEqual('51966789703');
    expect(request.email).toEqual('normal@correo.com');
    expect(request.idTransaccionCompra).toEqual('TRX001');
    expect(request.codigoCategoria).toEqual('1');
  });

  it('debe construir request auto para flujo de eventos', () => {
    component.infoPopUp.idCategoria = Constantes.WPSCategoriasDeCompra.canjeEventosSub1;
    component.correoForm.controls.correo.setValue('evento@correo.com');

    const request = component.getRequestAuto();

    expect(component.esEventos).toBeTrue();
    expect(request.idProductoServicio).toEqual('51966789703');
    expect(request.email).toEqual('evento@correo.com');
    expect(request.idTransaccionCompra).toEqual('TRX001');
    expect(request.notificacionURLImage).toEqual('http://imagen');
    expect(request.fechaSorteoCanje).toEqual('2099-12-31');
    expect(request.asuntoCorreoCanje).toEqual('Asunto');
    expect(request.textoNotificacionCorreoCanje).toEqual('Texto');
    expect(request.linkCondicionesSorteo).toEqual('http://condiciones');
  });

  it('no debe ejecutar accion si CallToAction es distinto de 1', () => {
    spyOn(component, 'cerrarPop');

    component.callToActionRecomendacion({
      CallToAction: '0',
      idProductoDeCompra: '123',
      codigoCategoria: ''
    });

    expect(mockTrazabilidadService.registrarTrazabilidadOferta).not.toHaveBeenCalled();
    expect(mockPopupService.changeActionMessage).not.toHaveBeenCalled();
    expect(component.cerrarPop).not.toHaveBeenCalled();
  });

  it('debe generar action_recomendados cuando codigoCategoria viene vacio', () => {
    spyOn(component, 'cerrarPop');

    component.callToActionRecomendacion({
      CallToAction: '1',
      idProductoDeCompra: '12345',
      codigoCategoria: ''
    });

    expect(mockTrazabilidadService.registrarTrazabilidadOferta).toHaveBeenCalled();
    expect(mockPopupService.changeActionMessage).toHaveBeenCalledWith(
      'action_recomendados_12345'
    );
    expect(component.cerrarPop).toHaveBeenCalled();
  });

  it('debe generar action_recargas cuando codigoCategoria es recargas', () => {
    spyOn(component, 'cerrarPop');

    component.callToActionRecomendacion({
      CallToAction: '1',
      idProductoDeCompra: '777',
      codigoCategoria: Constantes.WPSCategoriasDeCompra.recargas
    });

    expect(mockPopupService.changeActionMessage).toHaveBeenCalledWith(
      `action_recargas_777_${Constantes.WPSCategoriasDeCompra.recargas}`
    );
    expect(component.cerrarPop).toHaveBeenCalled();
  });

  it('debe generar action_categorias cuando codigoCategoria tiene valor distinto de recargas', () => {
    spyOn(component, 'cerrarPop');

    component.callToActionRecomendacion({
      CallToAction: '1',
      idProductoDeCompra: '888',
      codigoCategoria: '10'
    });

    expect(mockPopupService.changeActionMessage).toHaveBeenCalledWith(
      'action_categorias_888_10'
    );
    expect(component.cerrarPop).toHaveBeenCalled();
  });
});