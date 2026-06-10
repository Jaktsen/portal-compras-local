import { ServicioCompartidoExitoService } from './servicio-compartido-exito.service';
import { Constantes } from 'src/app/services/constants';

describe('ServicioCompartidoExitoService', () => {
  let service: ServicioCompartidoExitoService;

  beforeEach(() => {
    service = new ServicioCompartidoExitoService();
  });

  function buildCompraResponse(overrides: any = {}) {
    return {
      fechaCompra: '2026-06-10',
      descripcion: 'Compra exitosa',
      descripcionResultadoOperacion: 'Operacion exitosa',
      tiempoActualizacion: 'inmediato',
      numeroCompra: '999999999',
      emailNotificacion: 'user@test.com',
      idTransaccionCompra: 'TRX123',
      numeroOperacion: 'OP123',
      pincodeEncriptado: 'PIN123',
      archivoPdfClaro: 'PDF_BASE64',
      flagCopiaComprador: '1',
      ...overrides
    };
  }

  function buildProducto(overrides: any = {}) {
    return {
      flagPontis: '1',
      lblNombre: 'Producto Test',
      fechaVigencia: '2026-06-20',
      lblCosto: 'S/ 10',
      codigo: 'COD1',
      simboloMoneda: 'S/',
      precioMoneda: '10',
      subtituloConfirma: 'Subtitulo prestamo',
      vigencia: 5,
      tipoVigencia: 'DIAS',
      idProductoDeCompra: 'PROD1',
      ...overrides
    };
  }

  function buildCategoria(overrides: any = {}) {
    return {
      titulo: 'Categoria Test',
      codCategoria: '1',
      wcm: {
        LinkCondicionesSorteo: 'https://example.com/condiciones',
        urlNotificacion: 'https://example.com/notificacion',
        asuntoCorreo: 'Asunto WCM',
        fechaSorteo: '2026-07-01',
        mostrarFechaSorteo: '1',
        textoNotificacion: 'Texto WCM'
      },
      ...overrides
    };
  }

  function buildMedio(overrides: any = {}) {
    return {
      nombre: 'Tarjeta',
      idMetodoPago: '3',
      ...overrides
    };
  }

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('printVigenciaUtil debe devolver dias, meses o vacio segun tipo', () => {
    expect(service.printVigenciaUtil(1, 'DIAS')).toBe('1 día');
    expect(service.printVigenciaUtil(3, 'DIAS')).toBe('3 días');
    expect(service.printVigenciaUtil(1, Constantes.WPSTiposVigencia.value.mensual)).toBe('1 mes');
    expect(service.printVigenciaUtil(4, Constantes.WPSTiposVigencia.value.mensual)).toBe('4 meses');
    expect(service.printVigenciaUtil(10, 'HORAS')).toBe('');
  });

  it('actualizarDatos debe poblar todos los campos cuando recibe response, producto, categoria, medio y gift card', () => {
    const compraResponse = buildCompraResponse();
    const prodSelecc = buildProducto();
    const catSelecc = buildCategoria();
    const medioSelecc = buildMedio();
    const giftCard = { para: 'gift@test.com' };

    service.actualizarDatos(compraResponse, prodSelecc, catSelecc, medioSelecc, true, giftCard);

    expect(service.fechaCompra).toBe('2026-06-10');
    expect(service.descripcion).toBe('Compra exitosa');
    expect(service.tiempoActualizacion).toBe('inmediato');
    expect(service.flagPontis).toBe('1');
    expect(service.esExito).toBeTrue();
    expect(service.nombreProd).toBe('Producto Test');
    expect(service.fecVigProd).toBe('2026-06-20');
    expect(service.costo).toBe('S/ 10');
    expect(service.lblCosto).toBe('S/ 10');
    expect(service.codigo).toBe('COD1');
    expect(service.simboloMoneda).toBe('S/');
    expect(service.precioMoneda).toBe('10');
    expect(service.constanciaPrestamoSubTitle).toBe('Subtitulo prestamo');
    expect(service.linkCondicionesCanje).toBe('https://example.com/condiciones');
    expect(service.canjeEventosNotificacionUrl).toBe('https://example.com/notificacion');
    expect(service.canjeAsuntoCorreo).toBe('Asunto WCM');
    expect(service.canjeFechaSorteo).toBe('2026-07-01');
    expect(service.canjeMostrarFechaSorteoConstConfirmacion).toBeTrue();
    expect(service.canjeTextoNotificacionCorreo).toBe('Texto WCM');
    expect(service.nombreCat).toBe('Categoria Test');
    expect(service.idCategoria).toBe('1');
    expect(service.metodoPago).toBe('Tarjeta');
    expect(service.tipoMetodoPago).toBe('3');
    expect(service.numeroCompra).toBe('999999999');
    expect(service.emailNotificacion).toBe('user@test.com');
    expect(service.idTransaccionCompra).toBe('TRX123');
    expect(service.numeroOperacion).toBe('OP123');
    expect(service.pinCode).toBe('PIN123');
    expect(service.pdfBite).toBe('PDF_BASE64');
    expect(service.conCopia).toBeTrue();
    expect(service.vigencia).toBe('5 días');
    expect(service.idProducto).toBe('PROD1');
    expect(service.mailGiftCardPara).toBe('gift@test.com');
  });

  it('actualizarDatos debe usar descripcionResultadoOperacion cuando descripcion es null', () => {
    const compraResponse = buildCompraResponse({ descripcion: null, descripcionResultadoOperacion: 'Descripcion resultado' });

    service.actualizarDatos(
      compraResponse,
      buildProducto(),
      buildCategoria(),
      buildMedio(),
      false,
      { para: 'gift@test.com' }
    );

    expect(service.descripcion).toBe('Descripcion resultado');
    expect(service.esExito).toBeFalse();
  });

  it('actualizarDatos debe aplicar valores por defecto cuando faltan response, wcm, medio y gift card', () => {
    const producto = buildProducto({
      flagPontis: undefined,
      subtituloConfirma: undefined,
      vigencia: 1,
      tipoVigencia: Constantes.WPSTiposVigencia.value.mensual
    });
    const categoria = buildCategoria({ wcm: null, titulo: 'Categoria Sin WCM', codCategoria: '99' });

    service.actualizarDatos(null, producto, categoria, null, true, null);

    expect(service.flagPontis).toBe('0');
    expect(service.fechaCompra).toBeUndefined();
    expect(service.descripcion).toBeUndefined();
    expect(service.tiempoActualizacion).toBeUndefined();
    expect(service.constanciaPrestamoSubTitle).toBe('');
    expect(service.linkCondicionesCanje).toBe('');
    expect(service.canjeEventosNotificacionUrl).toBe('');
    expect(service.canjeAsuntoCorreo).toBe('');
    expect(service.canjeFechaSorteo).toBe('');
    expect(service.canjeMostrarFechaSorteoConstConfirmacion).toBeFalse();
    expect(service.canjeTextoNotificacionCorreo).toBe('');
    expect(service.metodoPago).toBe('');
    expect(service.tipoMetodoPago).toBe('');
    expect(service.numeroCompra).toBe('');
    expect(service.emailNotificacion).toBe('');
    expect(service.idTransaccionCompra).toBe('');
    expect(service.numeroOperacion).toBe('');
    expect(service.pinCode).toBe('');
    expect(service.pdfBite).toBe('');
    expect(service.conCopia).toBeFalse();
    expect(service.vigencia).toBe('1 mes');
    expect(service.mailGiftCardPara).toBe('');
  });

  it('actualizarDatosCompra debe actualizar campos cuando recibe compraResponse', () => {
    service.actualizarDatosCompra(buildCompraResponse({
      descripcionResultadoOperacion: 'Compra actualizada',
      flagCopiaComprador: '0',
      pincodeEncriptado: 'PIN999',
      archivoPdfClaro: 'PDF999'
    }));

    expect(service.fechaCompra).toBe('2026-06-10');
    expect(service.descripcion).toBe('Compra actualizada');
    expect(service.tiempoActualizacion).toBe('inmediato');
    expect(service.emailNotificacion).toBe('user@test.com');
    expect(service.idTransaccionCompra).toBe('TRX123');
    expect(service.numeroOperacion).toBe('OP123');
    expect(service.pinCode).toBe('PIN999');
    expect(service.pdfBite).toBe('PDF999');
    expect(service.conCopia).toBeFalse();
  });

  it('actualizarDatosCompra no debe cambiar valores si compraResponse es null', () => {
    service.fechaCompra = 'valor_previo';
    service.descripcion = 'descripcion_previa';
    service.actualizarDatosCompra(null);

    expect(service.fechaCompra).toBe('valor_previo');
    expect(service.descripcion).toBe('descripcion_previa');
  });
});