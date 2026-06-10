import { DataLayerService } from './data-layer.service';
import { GlobalObjectService } from './global-object.service';

describe('DataLayerService', () => {
  let service: DataLayerService;
  let nativeWindowMock: any;
  let globalObjectMock: any;

  beforeEach(() => {
    nativeWindowMock = {
      dataLayer: []
    };

    globalObjectMock = {
      nativeWindow: nativeWindowMock
    };

    spyOn(console, 'log');

    service = new DataLayerService(globalObjectMock as GlobalObjectService);
  });

  function lastMetric() {
    return nativeWindowMock.dataLayer[nativeWindowMock.dataLayer.length - 1];
  }

  it('debe crear el servicio e inicializar window desde GlobalObjectService', () => {
    expect(service).toBeTruthy();
    expect((service as any).window).toBe(nativeWindowMock);
  });

  it('debe remover tildes y calcular monto/monto2', () => {
    expect(service.removerTildes('Canción ÁÉÍÓÚ')).toBe('Cancion AEIOU');
    expect(service.monto('S/5')).toBe('5');
    expect(service.monto2('a S/ 15')).toBe(' 15');
  });

  it('debe no hacer push cuando _pushEvent recibe null', () => {
    expect(nativeWindowMock.dataLayer.length).toBe(0);

    (service as any)._pushEvent(null);

    expect(nativeWindowMock.dataLayer.length).toBe(0);
  });

  it('debe empujar métricas simples de page view y eventos ATM', () => {
    service.gtm_PageView('/home');
    expect(lastMetric()).toEqual({
      event: 'content-view',
      pageName: '/home'
    });

    service.gtm_Event('evento_test', 'elemento_test', '5', '30 dias');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_test',
      elemento: 'elemento_test',
      recarga: '5',
      vigencia: '30 dias'
    });

    service.gtm_Event_check('evento_check', 'acepto', 'on');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_check',
      elemento: 'acepto',
      estado: 'on'
    });

    service.gtm_Event_check_express('evento_check_express', 'acepto', 'off', 'express');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_check_express',
      elemento: 'acepto',
      estado: 'off',
      origen_compra: 'express'
    });

    service.gtm_Event_term('evento_term', 'terminos');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_term',
      elemento: 'terminos'
    });

    service.gtm_Event_pago('evento_pago', 'failure', 'error backend');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_pago',
      estado: 'failure',
      nombre_error: 'error backend'
    });

    service.gtm_Event_pagoSucces('evento_pago_ok', 'success');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_pago_ok',
      estado: 'success'
    });

    service.gtm_Event_compra('evento_compra', 'comprar');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_compra',
      elemento: 'comprar'
    });

    service.gtm_Event_compra_2('evento_compra_2', 'express');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_compra_2',
      origen_compra: 'express'
    });

    service.gtm_Event_recargaEtiosa('evento_recarga_exitosa', 'finalizar');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_recarga_exitosa',
      elemento: 'finalizar'
    });

    service.gtm_EventLoginSuccess('login_ok', 'success');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'login_ok',
      estado: 'success'
    });

    service.gtm_EventLoginError('login_error', 'failure', 'credenciales invalidas');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'login_error',
      estado: 'failure',
      nombre_error: 'credenciales invalidas'
    });
  });

  it('debe empujar métricas ATM de recarga y cargo a recibo', () => {
    service.gtm_Event_recargar(
      'recargas_confirmacion_pago_click',
      'recargar',
      '5',
      '08 de junio 2026',
      'paquetes de internet',
      'saldo de recarga',
      'S/5'
    );

    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'recargas_confirmacion_pago_click',
      elemento: 'recargar',
      operacion: '5 soles',
      fecha: '08 de junio 2026',
      producto: 'paquetes de internet',
      metodo_pago: 'saldo de recarga',
      monto: '5'
    });

    service.gtm_event_cargoRecibo('compras_confirmacion_pago_click', 'ingrese codigo temporal');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'compras_confirmacion_pago_click',
      elemento: 'ingrese codigo temporal'
    });

    service.gtm_event_RecargarC(
      'compras_confirmacion_pago_click',
      'comprar',
      'paquetes de internet',
      '08 de junio 2026',
      '1.3 gb x 5 dias',
      'tarjeta',
      '5'
    );

    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'compras_confirmacion_pago_click',
      elemento: 'comprar',
      tipo_paquete: 'paquetes de internet',
      fecha: '08 de junio 2026',
      producto: '1.3 gb x 5 dias',
      metodo_pago: 'tarjeta',
      monto: '5'
    });
  });

  it('debe empujar métricas ATM normalizadas para categorias, paquetes y medios de pago', () => {
    service.gtm_Event_categoria('compras_tipo_paquete_click', 'Paquetes de Música');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'compras_tipo_paquete_click',
      elemento: 'paquetes de musica'
    });

    service.gtm_Event_paquete('evento_paquete', 'Paquete Full', '5 Días', 'S/5');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_paquete',
      elemento: 'paquete full',
      vigencia: '5 dias',
      monto: '5'
    });

    service.gtm_Event_paquete_pelicula('evento_pelicula', 'Pelicula HD', '2 Días', '10');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_pelicula',
      elemento: 'pelicula hd',
      vigencia: '2 dias',
      monto: 's/ 10'
    });

    service.gtm_Event_paquete_gift('evento_gift', 'Gift Card', '30 Días', '20');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_gift',
      elemento: 'gift card',
      vigencia: '30 dias',
      monto: 's/ 20.00'
    });

    service.gtm_Event_paquete_cambiar('evento_cambiar', 'cambiar');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_cambiar',
      elemento: 'cambiar'
    });

    service.gtm_Event_paquete_cambiar_deep('evento_cambiar_deep', 'cambiar', 'deeplink');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_cambiar_deep',
      elemento: 'cambiar',
      origen_compra: 'deeplink'
    });

    service.gtm_Event_medio_pago('evento_medio_pago', 'Tarjeta de Crédito');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_medio_pago',
      elemento: 'tarjeta de credito'
    });

    service.gtm_Event_compra_exitosa(
      'compras_pago_exitoso_click',
      'agregar este paquete a favoritos',
      'on',
      'Paquete Full',
      'Paquetes de Música'
    );
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'compras_pago_exitoso_click',
      elemento: 'agregar este paquete a favoritos',
      estado: 'on',
      tipo_paquete: 'paquetes de musica',
      producto: 'paquete full'
    });

    service.gtm_Event_compra_exitosa_cambiar_volver('compras_pago_exitoso_click', 'volver al inicio');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'compras_pago_exitoso_click',
      elemento: 'volver al inicio'
    });

    service.gtm_Event_carrousel('evento_carrousel', 'Banner Principal', 'internet', 'banner1.png');
    expect(lastMetric()).toEqual({
      event: 'atm.event',
      event_name: 'evento_carrousel',
      elemento: 'banner principal',
      categoria: 'internet',
      nombre_imagen: 'banner1.png'
    });
  });

  it('debe empujar métricas ecommerce view_item_list', () => {
    service.gtm_view_item_list([
      { nombreProducto: 'Producto A', codigoPaquete: 'S/5' },
      { nombreProducto: 'Producto B', codigoPaquete: 'S/9' }
    ]);

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'view_item_list',
      ecommerce: {
        items: [
          {
            item_name: 'Producto A',
            currency: 'PEN',
            price: '5'
          },
          {
            item_name: 'Producto B',
            currency: 'PEN',
            price: '9'
          }
        ]
      }
    });
  });

  it('debe empujar métricas ecommerce checkout y payment info', () => {
    const producto = {
      nombreProducto: 'Paquete Música',
      precio: '10',
      precioMoneda: '10'
    };

    service.gtm_checkout_shipping('add_shipping_info', { nombre: 'Tarjeta' }, producto);
    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'add_shipping_info',
      ecommerce: {
        currency: 'PEN',
        value: '10.00',
        items: [
          {
            item_name: 'paquete musica',
            currency: 'PEN',
            price: '10.00'
          }
        ]
      }
    });

    service.gtm_checkout_shipping_rec('add_shipping_info', { nombre: 'Tarjeta' }, producto);
    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'add_shipping_info',
      ecommerce: {
        currency: 'PEN',
        value: '10.00',
        items: [
          {
            item_name: 'paquete musica',
            currency: 'PEN',
            price: '10.00'
          }
        ]
      }
    });

    service.gtm_add_payment_info(
      { nombre: 'Tarjeta de Crédito' },
      { nombreProducto: 'Paquete Música', precioMoneda: '10' }
    );
    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'add_payment_info',
      ecommerce: {
        currency: 'PEN',
        value: '10.00',
        payment_type: 'tarjeta de credito',
        items: [
          {
            item_name: 'paquete musica',
            currency: 'PEN',
            price: '10.00'
          }
        ]
      }
    });
  });

  it('debe empujar purchase con igv y sin igv para compras', () => {
    service.gtm_purchase({
      nombreProd: 'Paquete Full',
      precioMoneda: '15',
      numeroOperacion: 'OP123',
      igv: '2.70',
      idTransaccionCompra: 'TRX123'
    });

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'purchase',
      origin: 'compras',
      ecommerce: {
        currency: 'PEN',
        value: '15.00',
        transaction_id: 'OP123',
        tax: '2.70',
        shipping: 'TRX123',
        items: [
          {
            item_name: 'paquete full',
            currency: 'PEN',
            price: '15.00'
          }
        ]
      }
    });

    service.gtm_purchase({
      nombreProd: 'Paquete Full',
      precioMoneda: '15',
      numeroOperacion: 'OP123'
    });

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'purchase',
      origin: 'compras',
      ecommerce: {
        currency: 'PEN',
        value: '15.00',
        transaction_id: 'OP123',
        tax: '',
        shipping: '',
        items: [
          {
            item_name: 'paquete full',
            currency: 'PEN',
            price: '15.00'
          }
        ]
      }
    });
  });

  it('debe empujar purchase con igv y sin igv para recargas', () => {
    service.gtm_purchase_recarga({
      nombreProd: 'Recarga 5',
      precioMoneda: '5',
      numeroOperacion: 'OP999',
      igv: '0.90',
      idTransaccionCompra: 'TRX999'
    });

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'purchase',
      origin: 'recargas',
      ecommerce: {
        currency: 'PEN',
        value: '5.00',
        transaction_id: 'OP999',
        tax: '0.90',
        shipping: 'TRX999',
        items: [
          {
            item_name: 'recarga 5',
            currency: 'PEN',
            price: '5.00'
          }
        ]
      }
    });

    service.gtm_purchase_recarga({
      nombreProd: 'Recarga 5',
      precioMoneda: '5',
      numeroOperacion: 'OP999'
    });

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'purchase',
      ecommerce: {
        currency: 'PEN',
        value: '5.00',
        transaction_id: 'OP999',
        tax: '',
        shipping: '',
        items: [
          {
            item_name: 'recarga 5',
            currency: 'PEN',
            price: '5.00'
          }
        ]
      }
    });
  });

  it('debe empujar métricas view_item_list de compras, recargas y gift', () => {
    service.gtm_view_item_list_compras([
      {
        nombreProducto: 'Producto Uno',
        listaCaracteristicasProducto: [
          { nombre: '200MB' },
          { nombre: 'x 2 días' },
          { nombre: 'a S/ 3' }
        ]
      }
    ]);

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'view_item_list',
      ecommerce: {
        items: [
          {
            item_name: 'producto uno',
            currency: 'PEN',
            price: ' 3.00'
          }
        ]
      }
    });

    service.gtm_view_item_list_comprass([
      {
        nombreProducto: 'Producto Dos',
        precio: '5.'
      }
    ]);

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'view_item_list',
      ecommerce: {
        items: [
          {
            item_name: 'producto dos',
            currency: 'PEN',
            price: '5.0'
          }
        ]
      }
    });

    service.gtm_view_item_list_compras_gift([
      {
        nombreProducto: 'Gift Card 10',
        precio: '10'
      }
    ]);

    expect(lastMetric()).toEqual({
      event: 'atm.ga4.ecommerce',
      event_name: 'view_item_list',
      ecommerce: {
        items: [
          {
            item_name: 'gift card 10',
            currency: 'PEN',
            price: '10.00'
          }
        ]
      }
    });
  });
});