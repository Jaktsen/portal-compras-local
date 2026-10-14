import { ServicioCompartidoService } from './servicio-compartido.service';
import { Constantes } from 'src/app/services/constants';

describe('ServicioCompartidoService', () => {
  let service: ServicioCompartidoService;

  function buildDatosCliente(overrides: any = {}) {
    return {
      msisdn: '966789703',
      idProductoServicio: '51966789703',
      fuenteIngreso: 'WEB',
      autenticado: true,
      esMiClaro: '1',
      tipoCliente: '1',
      tipoLinea: 'POSTPAGO',
      tipoPermiso: '4',
      planRoaming: 'PLAN_ROAMING',
      codigoPlanComercial: 'PP01',
      codigoPlanTarifario: 'TM01',
      codigoBloqueo: '',
      codigoTipoLinea: '1',
      codigoTipoPlan: 'POSTPAGO',
      pivot: '1',
      canal: '3',
      contractNumber: 'CT001',
      csIdPub: 'PUB001',
      numeroDocumento: '12345678',
      tipoDocumento: 'DNI',
      tipoDocumentoEnc: 'DNI_ENC',
      numeroDocumentoEnc: 'DOCUMENTO_ENC',
      idCuenta: 'CUENTA001',
      idRecibo: 'RECIBO001',
      custCode: 'CUST001',
      codCliente: 'CLIENTE001',
      origen: 'IN',
      emailNotificacion: 'test@correo.com',
      idSesion: 'SESSION001',
      ...overrides
    };
  }

  beforeEach(() => {
    sessionStorage.clear();
    service = new ServicioCompartidoService();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('debe crearse correctamente e inicializar documentos cifrados vacios', () => {
    expect(service).toBeTruthy();
    expect(service.tipoDocumentoEnc).toBe(Constantes.EMPTY_STRING);
    expect(service.numeroDocumentoEnc).toBe(Constantes.EMPTY_STRING);
  });

  it('debe restaurar documentos cifrados desde sessionStorage al crear el servicio', () => {
    sessionStorage.setItem(
      Constantes.TIPO_DOCUMENTO_ENC,
      'TIPO_DOCUMENTO_SESSION'
    );

    sessionStorage.setItem(
      Constantes.NUMERO_DOCUMENTO_ENC,
      'NUMERO_DOCUMENTO_SESSION'
    );

    service = new ServicioCompartidoService();

    expect(service.tipoDocumentoEnc).toBe(
      'TIPO_DOCUMENTO_SESSION'
    );

    expect(service.numeroDocumentoEnc).toBe(
      'NUMERO_DOCUMENTO_SESSION'
    );
  });

  it('actualizarDatos debe poblar todos los campos del servicio', () => {
    const datosCliente = buildDatosCliente();

    service.actualizarDatos(datosCliente);

    expect(service.msisdn).toBe('966789703');
    expect(service.idProductoServicio).toBe('51966789703');
    expect(service.fuenteIngreso).toBe('WEB');
    expect(service.autenticado).toBeTrue();
    expect(service.esMiClaro).toBe('1');
    expect(service.tipoCliente).toBe('1');
    expect(service.tipoLinea).toBe('POSTPAGO');
    expect(service.tipoPermiso).toBe('4');
    expect(service.planRoaming).toBe('PLAN_ROAMING');
    expect(service.codigoPlanComercial).toBe('PP01');
    expect(service.codigoPlanTarifario).toBe('TM01');
    expect(service.codigoBloqueo).toBe('');
    expect(service.codigoTipoLinea).toBe('1');
    expect(service.codigoTipoPlan).toBe('POSTPAGO');
    expect(service.pivot).toBe('1');
    expect(service.isONE).toBeTrue();
    expect(service.canal).toBe('3');
    expect(service.contractNumber).toBe('CT001');
    expect(service.csIdPub).toBe('PUB001');
    expect(service.numeroDocumento).toBe('12345678');
    expect(service.tipoDocumento).toBe('DNI');
    expect(service.tipoDocumentoEnc).toBe('DNI_ENC');
    expect(service.numeroDocumentoEnc).toBe('DOCUMENTO_ENC');
    expect(service.idCuenta).toBe('CUENTA001');
    expect(service.idRecibo).toBe('RECIBO001');
    expect(service.custCode).toBe('CUST001');
    expect(service.codCliente).toBe('CLIENTE001');
    expect(service.origen).toBe('IN');
    expect(service.emailNotificacion).toBe('test@correo.com');
    expect(service.idSesion).toBe('SESSION001');
  });

  it('actualizarDatos debe persistir documentos cifrados en sessionStorage', () => {
    service.actualizarDatos(buildDatosCliente({
      tipoDocumentoEnc: 'TIPO_ENCRIPTADO',
      numeroDocumentoEnc: 'NUMERO_ENCRIPTADO'
    }));

    expect(
      sessionStorage.getItem(
        Constantes.TIPO_DOCUMENTO_ENC
      )
    ).toBe('TIPO_ENCRIPTADO');

    expect(
      sessionStorage.getItem(
        Constantes.NUMERO_DOCUMENTO_ENC
      )
    ).toBe('NUMERO_ENCRIPTADO');
  });

  it('actualizarDatos debe conservar documentos cifrados anteriores cuando recibe null', () => {
    service.tipoDocumentoEnc = 'TIPO_ANTERIOR';
    service.numeroDocumentoEnc = 'NUMERO_ANTERIOR';

    service.actualizarDatos(buildDatosCliente({
      tipoDocumentoEnc: null,
      numeroDocumentoEnc: null
    }));

    expect(service.tipoDocumentoEnc).toBe(
      'TIPO_ANTERIOR'
    );

    expect(service.numeroDocumentoEnc).toBe(
      'NUMERO_ANTERIOR'
    );

    expect(
      sessionStorage.getItem(
        Constantes.TIPO_DOCUMENTO_ENC
      )
    ).toBe('TIPO_ANTERIOR');

    expect(
      sessionStorage.getItem(
        Constantes.NUMERO_DOCUMENTO_ENC
      )
    ).toBe('NUMERO_ANTERIOR');
  });

  it('actualizarDatos debe conservar documentos cifrados anteriores cuando recibe undefined', () => {
    service.tipoDocumentoEnc = 'TIPO_ANTERIOR';
    service.numeroDocumentoEnc = 'NUMERO_ANTERIOR';

    service.actualizarDatos(buildDatosCliente({
      tipoDocumentoEnc: undefined,
      numeroDocumentoEnc: undefined
    }));

    expect(service.tipoDocumentoEnc).toBe(
      'TIPO_ANTERIOR'
    );

    expect(service.numeroDocumentoEnc).toBe(
      'NUMERO_ANTERIOR'
    );

    expect(
      sessionStorage.getItem(
        Constantes.TIPO_DOCUMENTO_ENC
      )
    ).toBe('TIPO_ANTERIOR');

    expect(
      sessionStorage.getItem(
        Constantes.NUMERO_DOCUMENTO_ENC
      )
    ).toBe('NUMERO_ANTERIOR');
  });

  it('actualizarDatos debe permitir limpiar documentos cifrados con cadena vacia', () => {
    service.tipoDocumentoEnc = 'TIPO_ANTERIOR';
    service.numeroDocumentoEnc = 'NUMERO_ANTERIOR';

    service.actualizarDatos(buildDatosCliente({
      tipoDocumentoEnc: '',
      numeroDocumentoEnc: ''
    }));

    expect(service.tipoDocumentoEnc).toBe(
      Constantes.EMPTY_STRING
    );

    expect(service.numeroDocumentoEnc).toBe(
      Constantes.EMPTY_STRING
    );

    expect(
      sessionStorage.getItem(
        Constantes.TIPO_DOCUMENTO_ENC
      )
    ).toBe(Constantes.EMPTY_STRING);

    expect(
      sessionStorage.getItem(
        Constantes.NUMERO_DOCUMENTO_ENC
      )
    ).toBe(Constantes.EMPTY_STRING);
  });

  it('actualizarDatos debe persistir cadena vacia cuando no existen documentos cifrados', () => {
    service.tipoDocumentoEnc = '';
    service.numeroDocumentoEnc = '';

    service.actualizarDatos(buildDatosCliente({
      tipoDocumentoEnc: null,
      numeroDocumentoEnc: null
    }));

    expect(
      sessionStorage.getItem(
        Constantes.TIPO_DOCUMENTO_ENC
      )
    ).toBe(Constantes.EMPTY_STRING);

    expect(
      sessionStorage.getItem(
        Constantes.NUMERO_DOCUMENTO_ENC
      )
    ).toBe(Constantes.EMPTY_STRING);
  });

  it('getTipoDocumentoEnc debe priorizar el valor almacenado en memoria', () => {
    sessionStorage.setItem(
      Constantes.TIPO_DOCUMENTO_ENC,
      'TIPO_SESSION'
    );

    service.tipoDocumentoEnc = 'TIPO_MEMORIA';

    expect(service.getTipoDocumentoEnc()).toBe(
      'TIPO_MEMORIA'
    );
  });

  it('getTipoDocumentoEnc debe usar sessionStorage cuando el valor en memoria esta vacio', () => {
    service.tipoDocumentoEnc = '';

    sessionStorage.setItem(
      Constantes.TIPO_DOCUMENTO_ENC,
      'TIPO_SESSION'
    );

    expect(service.getTipoDocumentoEnc()).toBe(
      'TIPO_SESSION'
    );
  });

  it('getTipoDocumentoEnc debe devolver cadena vacia cuando no existe valor', () => {
    service.tipoDocumentoEnc = '';

    sessionStorage.removeItem(
      Constantes.TIPO_DOCUMENTO_ENC
    );

    expect(service.getTipoDocumentoEnc()).toBe(
      Constantes.EMPTY_STRING
    );
  });

  it('getNumeroDocumentoEnc debe priorizar el valor almacenado en memoria', () => {
    sessionStorage.setItem(
      Constantes.NUMERO_DOCUMENTO_ENC,
      'NUMERO_SESSION'
    );

    service.numeroDocumentoEnc = 'NUMERO_MEMORIA';

    expect(service.getNumeroDocumentoEnc()).toBe(
      'NUMERO_MEMORIA'
    );
  });

  it('getNumeroDocumentoEnc debe usar sessionStorage cuando el valor en memoria esta vacio', () => {
    service.numeroDocumentoEnc = '';

    sessionStorage.setItem(
      Constantes.NUMERO_DOCUMENTO_ENC,
      'NUMERO_SESSION'
    );

    expect(service.getNumeroDocumentoEnc()).toBe(
      'NUMERO_SESSION'
    );
  });

  it('getNumeroDocumentoEnc debe devolver cadena vacia cuando no existe valor', () => {
    service.numeroDocumentoEnc = '';

    sessionStorage.removeItem(
      Constantes.NUMERO_DOCUMENTO_ENC
    );

    expect(service.getNumeroDocumentoEnc()).toBe(
      Constantes.EMPTY_STRING
    );
  });

  it('actualizarDatos debe marcar isONE cuando pivot es 1', () => {
    service.actualizarDatos(buildDatosCliente({
      pivot: '1'
    }));

    expect(service.pivot).toBe('1');
    expect(service.isONE).toBeTrue();
  });

  it('actualizarDatos no debe marcar isONE cuando pivot es distinto de 1', () => {
    service.actualizarDatos(buildDatosCliente({
      pivot: '0'
    }));

    expect(service.pivot).toBe('0');
    expect(service.isONE).toBeFalse();
  });

  it('actualizarDatos no debe marcar isONE cuando pivot es null', () => {
    service.actualizarDatos(buildDatosCliente({
      pivot: null
    }));

    expect(service.pivot).toBeNull();
    expect(service.isONE).toBeFalse();
  });

  it('actualizarDatos debe asignar canal cuando el valor esta definido', () => {
    service.canal = '1';

    service.actualizarDatos(buildDatosCliente({
      canal: '23'
    }));

    expect(service.canal).toBe('23');
  });

  it('actualizarDatos debe conservar canal cuando recibe undefined', () => {
    service.canal = 'CANAL_ANTERIOR';

    service.actualizarDatos(buildDatosCliente({
      canal: undefined
    }));

    expect(service.canal).toBe('CANAL_ANTERIOR');
  });

  it('actualizarDatos debe conservar canal cuando recibe null', () => {
    service.canal = 'CANAL_ANTERIOR';

    service.actualizarDatos(buildDatosCliente({
      canal: null
    }));

    expect(service.canal).toBe('CANAL_ANTERIOR');
  });

  it('actualizarDatos debe identificar una linea IFI LTE', () => {
    service.actualizarDatos(buildDatosCliente({
      msisdn: '812345678'
    }));

    expect(service.isIFILTE).toBeTrue();
  });

  it('actualizarDatos no debe identificar como IFI LTE una linea que no inicia con 8', () => {
    service.actualizarDatos(buildDatosCliente({
      msisdn: '912345678'
    }));

    expect(service.isIFILTE).toBeFalse();
  });

  it('actualizarDatos no debe identificar como IFI LTE una linea con longitud distinta de 9', () => {
    service.actualizarDatos(buildDatosCliente({
      msisdn: '81234567'
    }));

    expect(service.isIFILTE).toBeFalse();
  });

  it('actualizarDatos debe conservar isIFILTE cuando msisdn es null', () => {
    service.isIFILTE = true;

    service.actualizarDatos(buildDatosCliente({
      msisdn: null
    }));

    expect(service.isIFILTE).toBeTrue();
  });

  it('actualizarDatos debe conservar isIFILTE cuando msisdn es undefined', () => {
    service.isIFILTE = true;

    service.actualizarDatos(buildDatosCliente({
      msisdn: undefined
    }));

    expect(service.isIFILTE).toBeTrue();
  });

  it('isRecargas debe devolver true para canal de recargas con flag recarga activo', () => {
    const canalRecargas =
      Constantes.PORTAL_FLOW.RECARGAS_CANALES[0];

    service.canal = canalRecargas;
    service.recarga = true;

    expect(service.isRecargas()).toBeTrue();
  });

  it('isRecargas debe devolver false cuando el canal no pertenece a recargas', () => {
    service.canal = 'CANAL_NO_RECARGAS';
    service.recarga = true;

    expect(service.isRecargas()).toBeFalse();
  });

  it('isRecargas debe devolver false cuando el flag recarga esta desactivado', () => {
    const canalRecargas =
      Constantes.PORTAL_FLOW.RECARGAS_CANALES[0];

    service.canal = canalRecargas;
    service.recarga = false;

    expect(service.isRecargas()).toBeFalse();
  });
});
