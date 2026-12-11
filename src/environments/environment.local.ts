// Environment para el stack local completo: Angular -> gestionpaquetes (8083)
// -> catalogo-roaming-service (8081) -> Oracle (1521). Usar con:
//   ng serve -c local
// Solo las rutas de categorias/productos (flujo catalogo/Roaming) apuntan al
// backend real; el resto sigue en mock ya que esos flujos no se levantaron.

export const environment = {
  production: false,
  tipoLinea: '',
  urlComprasyPAgosMiClaroApp: {
    token: '',
    linea: ''
  },
  roamingConfig: 'assets/wcm/mocks/',
  motorPagosUrl: 'assets/wcm/mocks/bypassMotor.js',
  motorPagosApiUrl: 'assets/mocks/motorpagos/iniciar.json',
  motorPagosCallbackUrl: 'assets/mocks/motorpagos/callback-pago.json',
  urlComprasyPAgosWef: {
    enviarTokenxSMS: 'assets/mocks/enviarTokenSMS.json',
    validarTokenIngresado: 'assets/mocks/validarTokenSMS.json',
    obtenerCaptcha: 'assets/mocks/obtenerCaptcha.json',
    obtenerTipoCliente: 'assets/mocks/obtenerTipoCliente.json',
    obtenerTipoClienteNoAutenticado: 'assets/mocks/obtenerTipoClienteNoAutenticado.json',

    // -- backend real (catalogo/Roaming) --
    // Rutas relativas: viajan por el proxy del dev-server de Angular (ver
    // proxy.conf.json) hacia gestionpaquetes (8083). Esto evita que el
    // navegador haga la llamada cross-origin (localhost:4300 -> localhost:8083),
    // que gestionpaquetes rechaza con 403 "Invalid CORS request" al no tener
    // configuracion CORS (comportamiento por defecto de Spring MVC sin
    // CorsConfiguration registrada). Con el proxy, el navegador solo ve
    // peticiones same-origin a :4300; el proxy reenvia al backend real.
    obtenerOfertas: '/api/postventa/v1.0.0/comprasypagos/obtenerOfertasxCategoria',
    obtenerCategoria: '/api/postventa/v1.0.0/comprasypagos/obtenercategoria',

    obtenerCategoriasXproducto: 'assets/mocks/compraRapida.json',
    enviarNotificaciones: 'assets/mocks/enviarNotificacion/enviarNotificacion.json',
    obtenerPaquetesSugeridos: 'assets/mocks/obtenerProductosRecomendadosNuevo.json',
    obtenerMetodosdePago: 'assets/mocks/obtenerMetodosDePago/obtenerMetodosPago.json',
    mantenimientoFavoritos: '/api/postventa/v1.0.0/comprasypagos/mantenimientoFavoritos',
    obtenerCreditoSaldoProducto: 'assets/mocks/obtenerCreditoSaldoProducto.json',
    validarProductoCompra: 'assets/mocks/validarProductoCompraRoaming.json',
    validarRoaming: 'assets/mocks/validarRoamingActivo.json',
    confirmarAdelanto: 'assets/mocks/confirmarAdelanto/confirmarAdelanto.json',
    pagarProductoCompra: 'assets/mocks/pagarProductoCompra.json',
    regInicioTransaccionPagoTC: 'assets/mocks/inicioTransaccionTC.json',
    regFinTransaccionPagoTC: 'assets/mocks/finTransaccionTC.json',
    registrarLogSP: 'assets/mocks/registrarLogSP.json',
    registrarRecargaTC: 'assets/mocks/recargas/registros.json',
    finalizarRecargaTC: 'assets/mocks/recargas/tcpagos.json',
    validarDegradacion: 'assets/mocks/validarDegradacion.json',
    obtenerSaldo: 'assets/mocks/creditoSaldo.json',
    desencriptarPC: 'assets/mocks/desencriptarPC.json',
    registrarTrazabilidadOferta: 'assets/mocks/registrarTrazabilidadOferta.json',
  },
  wcmSessionTimeout: '30',
  urlPortal: 'http://localhost:4300?root=1&num=919980210&canal=3&rec=0&admin=0&idxp=0&mp=0',
  urlPortalBase: 'http://localhost:4300',
  wcmResources: {
    mensajeDegradacionesURL: 'assets/wcm/mocks/MensajeDeErrorDegradaciones.json?subtype=js'
  }
};
