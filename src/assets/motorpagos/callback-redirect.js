(function () {
  var node = document.getElementById('mp-callback');
  var raw = node ? node.textContent : '';
  var body = null;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    body = null;
  }
  if (body && body.respuestaMotor) {
    body = body.respuestaMotor;
  }
  var audit = (body && body.responseAudit) || {};
  var codigo = audit.codigoRespuesta != null ? String(audit.codigoRespuesta) : '';
  var mensaje = audit.mensajeRespuesta ? String(audit.mensajeRespuesta) : '';
  var idTransaccion = audit.idTransaccion ? String(audit.idTransaccion) : '';
  var notificacion = {};
  try {
    var data = body && body.responseData;
    if (data && typeof data.respuestaNotificacion === 'string') {
      notificacion = JSON.parse(data.respuestaNotificacion);
    } else if (data && data.respuestaNotificacion) {
      notificacion = data.respuestaNotificacion;
    }
  } catch (e) {}
  var nroOrden = notificacion && notificacion.numeroOperacion ? String(notificacion.numeroOperacion) : '';
  var normalizado = String(codigo).trim();
  var valorCodigo = Number(normalizado);
  var msg = String(mensaje).toLowerCase();
  var mensajeError = msg.indexOf('error') !== -1 || msg.indexOf('anular') !== -1 || msg.indexOf('rechaz') !== -1;
  var responseData = body && body.responseData;
  var sinDatos = !responseData || (responseData.respuestaPasarela == null && responseData.respuestaNotificacion == null);
  var esError = mensajeError || sinDatos || normalizado === '' || isNaN(valorCodigo) || valorCodigo !== 0;
  if (esError && (normalizado === '' || normalizado === '0')) {
    var inner = String(mensaje).match(/\s[-–]\s(-?\d+)\s*[,.]/);
    if (inner) {
      codigo = inner[1];
    }
  }
  var resultado = {
    status: esError ? 'error' : 'ok',
    nroOrden: nroOrden,
    idTransaccion: idTransaccion,
    codigo: codigo,
    mensaje: mensaje,
    respuestaMotor: body
  };
  var serialized = JSON.stringify(resultado);
  try {
    sessionStorage.setItem('MOTOR_PAGOS_CALLBACK_RESULT', serialized);
  } catch (e) {}
  try {
    localStorage.setItem('MOTOR_PAGOS_CALLBACK_RESULT', serialized);
  } catch (e) {}

  var query = [];
  if (nroOrden) { query.push('nroOrden=' + encodeURIComponent(nroOrden)); }
  if (idTransaccion) { query.push('idTransaccion=' + encodeURIComponent(idTransaccion)); }
  if (codigo) { query.push('codigo=' + encodeURIComponent(codigo)); }
  if (mensaje) { query.push('mensaje=' + encodeURIComponent(mensaje)); }
  var qs = query.length ? '?' + query.join('&') : '';

  function portalBase(loc) {
    var origin = (loc && loc.origin) || window.location.origin || '';
    var path = (loc && loc.pathname) || window.location.pathname || '/';
    path = String(path).replace(/\/index\.html$/i, '/');
    var idx = path.indexOf('/comprasclaro');
    if (idx !== -1) {
      path = path.substring(0, idx) + '/comprasclaro/';
    } else {
      path = '/comprasclaro/';
    }
    if (path.charAt(path.length - 1) !== '/') {
      path = path + '/';
    }
    return origin + path;
  }

  var isIframe = false;
  try {
    isIframe = window.parent && window.parent !== window;
  } catch (e) {
    isIframe = true;
  }

  var portalUrl = '';
  try {
    portalUrl = sessionStorage.getItem('MOTOR_PAGOS_PORTAL_URL') || '';
  } catch (e) {}

  if (isIframe) {
    try {
      window.parent.postMessage({ type: 'MOTOR_PAGOS_CALLBACK', resultado: resultado }, '*');
      return;
    } catch (e) {}
  }

  if (esError) {
    try {
      sessionStorage.setItem('MOTOR_PAGOS_VOLVER_CONFIRMA', '1');
    } catch (e) {}
    window.location.replace(portalUrl || portalBase(window.location));
    return;
  }

  window.location.replace(portalBase(window.location) + '#/confirma' + qs);
})();
