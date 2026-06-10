import { Constantes } from './constants';
import { MethodsService } from './methods.service';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';
import { EnviarTokenService } from './enviar-token.service';
import { QueryStringService } from './query-string.service';
import { WcmService } from 'src/app/services/wcm.service';
import { environment } from 'src/environments/environment';

describe('MethodsService', () => {
  let service: MethodsService;
  let wcmMock: any;
  let scMock: any;
  let enviarTokenMock: any;
  let goMock: jasmine.SpyObj<GlobalObjectService>;
  let queryStringMock: jasmine.SpyObj<QueryStringService>;

  beforeEach(() => {
    wcmMock = {
      whitelistConfig: [],
      listaWCMRecomendaciones: []
    };

    scMock = {
      canal: '',
      msisdn: '999999999',
      tipoLinea: '1',
      codigoTipoLinea: '1',
      codigoTipoPlan: 1,
      codigoPlanTarifario: 'PLAN001',
      codigoPlanComercial: 'COM001',
      tipoDocumento: 'DNI',
      numeroDocumento: '12345678'
    };

    enviarTokenMock = jasmine.createSpyObj('EnviarTokenService', ['enviarTokenxSMS']);
    enviarTokenMock.enviarTokenxSMS.and.returnValue({
      toPromise: () => Promise.resolve({ defaultServiceResponse: { idRespuesta: 0 } })
    });

    goMock = jasmine.createSpyObj('GlobalObjectService', ['reloadUrl']);
    queryStringMock = jasmine.createSpyObj('QueryStringService', ['getQueryString']);
    queryStringMock.getQueryString.and.returnValue('999999999');

    service = new MethodsService(
      wcmMock as WcmService,
      scMock as ServicioCompartidoService,
      enviarTokenMock as EnviarTokenService,
      goMock,
      queryStringMock
    );

    sessionStorage.clear();
    localStorage.clear();
  });

  describe('helpers básicos', () => {
    it('debe convertir a arreglo cuando origin no es array', () => {
      expect(service.converToArray({ a: 1 })).toEqual([{ a: 1 }]);
    });

    it('debe retornar el mismo arreglo cuando origin ya es array', () => {
      expect(service.converToArray([1, 2])).toEqual([1, 2]);
    });

    it('debe identificar categoria gift card', () => {
      expect(service.isCurrentCategoryGiftCard({ codCategoria: Constantes.WPSCategoriasDeCompra.gifCard })).toBeTrue();
      expect(service.isCurrentCategoryGiftCard({ codCategoria: '999' })).toBeFalse();
    });

    it('debe identificar IFILTE por codTipoLinea 6 o 7', () => {
      expect(service.isIFILTE({ codTipoLinea: '6' })).toBeTrue();
      expect(service.isIFILTE({ codTipoLinea: '7' })).toBeTrue();
      expect(service.isIFILTE({ codTipoLinea: '1' })).toBeFalse();
    });

    it('debe convertir tipoMetodoPago a indicador', () => {
      expect(service.convertTipoMetodoPagoAIndicador('3')).toBe('1');
      expect(service.convertTipoMetodoPagoAIndicador('2')).toBe('2');
      expect(service.convertTipoMetodoPagoAIndicador('4')).toBe('3');
      expect(service.convertTipoMetodoPagoAIndicador('1')).toBe('4');
    });

    it('debe identificar producto prestame, eventos y roaming', () => {
      expect(service.isProductPrestame({ catvCodCategoria: Constantes.WPSCategoriasDeCompra.prestameMegas })).toBeTrue();
      expect(service.isProductPrestame({ catvCodCategoria: '1' })).toBeFalse();

      expect(service.isProductCanjeEventos({ catvCodCategoria: Constantes.WPSCategoriasDeCompra.canjeEventosSub2 })).toBeTrue();
      expect(service.isProductCanjeEventos({ catvCodCategoria: '1' })).toBeFalse();

      expect(service.isProductRoaming({ catvCodCategoria: Constantes.WPSCategoriasDeCompra.roaming })).toBeTrue();
      expect(service.isProductRoaming({ catvCodCategoria: Constantes.WPSCategoriasDeCompra.roaming_zona_mundo })).toBeTrue();
      expect(service.isProductRoaming({ catvCodCategoria: '1' })).toBeFalse();
    });

    it('debe validar email correctamente', () => {
      expect(service.isValidEmail(null)).toBeFalse();
      expect(service.isValidEmail(undefined)).toBeFalse();
      expect(service.isValidEmail('')).toBeFalse();
      expect(service.isValidEmail('correo@dominio.com')).toBeTrue();
      expect(service.isValidEmail('correo-invalido')).toBeFalse();
    });

    it('debe agrupar items de dos en dos', () => {
      expect(service.prepareItemData(['a', 'b', 'c'])).toEqual([['a', 'b'], ['c']]);
    });

    it('debe validar pertenencia en array, portal integrado y vigencia util', () => {
      expect(service.isValueContainedInArray('2', ['1', '2', '3'])).toBeTrue();
      expect(service.isValueContainedInArray('9', ['1', '2', '3'])).toBeFalse();

      expect(service.isPortalIntegrated(Constantes.CANALES.MICLARO_APP)).toBeTrue();
      expect(service.isPortalIntegrated('999')).toBeFalse();

      expect(service.printVigenciaUtil(1, 'DIAS')).toBe('1 día');
      expect(service.printVigenciaUtil(2, 'DIAS')).toBe('2 días');
      expect(service.printVigenciaUtil(1, Constantes.WPSTiposVigencia.value.mensual)).toBe('1 mes');
      expect(service.printVigenciaUtil(3, Constantes.WPSTiposVigencia.value.mensual)).toBe('3 meses');
      expect(service.printVigenciaUtil(3, 'HORAS')).toBe('');
    });
  });

  describe('whitelist y features', () => {
    it('debe resolver isInWhitelist para linea permitida, bloqueada y error', () => {
      const cfg = [] as any[];
      cfg[1] = {
        test: {
          state: Constantes.FLAG_WHITELIST_ENABLED,
          allowedNumbers: ['999999999']
        }
      };

      expect(service.isInWhitelist(cfg, 1, 'test', '999999999')).toBeTrue();
      expect(service.isInWhitelist(cfg, 1, 'test', '111111111')).toBeFalse();
      expect(service.isInWhitelist(undefined, 1, 'test', '999999999')).toBeFalse();
    });

    it('debe retornar true en isInWhitelist cuando el switch no está habilitado', () => {
      const cfg = [] as any[];
      cfg[1] = {
        test: {
          state: '0',
          allowedNumbers: []
        }
      };

      expect(service.isInWhitelist(cfg, 1, 'test', '999999999')).toBeTrue();
    });

    it('debe responder getPontisFlag habilitado o deshabilitado', () => {
      const cfg = [] as any[];
      cfg[1] = {
        test: {
          state: Constantes.FLAG_WHITELIST_ENABLED,
          allowedNumbers: ['999999999']
        }
      };

      expect(service.getPontisFlag(cfg, 1, 'test', '999999999', Constantes.TIPOS_LINEA.PREPAGO)).toBe(Constantes.PONTIS_FLAG_ENABLED);
      expect(service.getPontisFlag(cfg, 1, 'test', '000000000', Constantes.TIPOS_LINEA.PREPAGO)).toBe(Constantes.PONTIS_FLAG_DISABLED);
      expect(service.getPontisFlag(undefined, 1, 'test', '999999999', Constantes.TIPOS_LINEA.PREPAGO)).toBe(Constantes.PONTIS_FLAG_DISABLED);
    });

    it('debe validar isWhitelistSwitchOn, isFeatureEnabled e isRoamingCategoryEnabled', () => {
      wcmMock.whitelistConfig = [] as any[];
      wcmMock.whitelistConfig[Constantes.ROAMING_WHITELIST_NODE_ORDER] = {};
      wcmMock.whitelistConfig[Constantes.ROAMING_WHITELIST_NODE_ORDER][Constantes.ROAMING_WHITELIST_NODE_NAME] = {
        state: Constantes.MOTOR_PAGOS_CONSTANTS.MOTORPAGOS_SWITCH_ENABLED,
        allowedNumbers: ['999999999']
      };

      expect(service.isWhitelistSwitchOn(Constantes.ROAMING_WHITELIST_NODE_ORDER, Constantes.ROAMING_WHITELIST_NODE_NAME)).toBeTrue();
      expect(service.isFeatureEnabled(Constantes.ROAMING_WHITELIST_NODE_ORDER, Constantes.ROAMING_WHITELIST_NODE_NAME)).toBeTrue();
      expect(service.isRoamingCategoryEnabled()).toBeTrue();

      wcmMock.whitelistConfig[Constantes.ROAMING_WHITELIST_NODE_ORDER][Constantes.ROAMING_WHITELIST_NODE_NAME].allowedNumbers = ['111111111'];
      expect(service.isFeatureEnabled(Constantes.ROAMING_WHITELIST_NODE_ORDER, Constantes.ROAMING_WHITELIST_NODE_NAME)).toBeFalse();

      wcmMock.whitelistConfig[Constantes.ROAMING_WHITELIST_NODE_ORDER][Constantes.ROAMING_WHITELIST_NODE_NAME].state = '0';
      expect(service.isFeatureEnabled(Constantes.ROAMING_WHITELIST_NODE_ORDER, Constantes.ROAMING_WHITELIST_NODE_NAME)).toBeTrue();
    });
  });

  describe('flows del portal', () => {
    it('debe detectar flow portal recargas y variantes', () => {
      const canalRec = Constantes.PORTAL_FLOW.RECARGAS_CANALES[0];
      sessionStorage.setItem('canal', canalRec);
      sessionStorage.setItem('recarga', '1');
      expect(service.isFlowPortalRecargas()).toBeTrue();
      expect(service.isFlowPortalRecargasAllRec()).toBeTrue();
      expect(service.isFlowPortalRecargasWithRecDisabled()).toBeFalse();

      sessionStorage.setItem('recarga', '0');
      expect(service.isFlowPortalRecargas()).toBeFalse();
      expect(service.isFlowPortalRecargasWithRecDisabled()).toBeTrue();
    });

    it('debe detectar si la linea es prepago y si el portal está embebido', () => {
      scMock.tipoLinea = '1';
      expect(service.esLineaPrepago()).toBeTrue();
      scMock.tipoLinea = '2';
      expect(service.esLineaPrepago()).toBeFalse();

      scMock.canal = Constantes.CanalesIntegradosMCW[0];
      expect(service.isPortalEmbedded()).toBeTrue();
      scMock.canal = '999';
      expect(service.isPortalEmbedded()).toBeFalse();
    });

    it('debe construir reloadPortal para recargas, embebido y default', () => {
      const canalRec = Constantes.PORTAL_FLOW.RECARGAS_CANALES[0];

      sessionStorage.setItem('canal', canalRec);
      sessionStorage.setItem('recarga', '1');
      sessionStorage.setItem('isEmbeddedChannel', '0');
      service.reloadPortal();
      expect(goMock.reloadUrl).toHaveBeenCalledWith(
        `${Constantes.urlPortal.portalInternetClaroBase}?root=1&num=999999999&canal=${canalRec}&rec=1&admin=0&idxp=0&mp=0`
      );

      goMock.reloadUrl.calls.reset();
      sessionStorage.clear();
      sessionStorage.setItem('canal', Constantes.CANALES.MICLARO_APP);
      sessionStorage.setItem('isEmbeddedChannel', '1');
      service.reloadPortal();
      expect(goMock.reloadUrl).toHaveBeenCalledWith(
        `${Constantes.urlPortal.portalInternetClaroBase}?root=1&num=999999999&canal=${Constantes.CANALES.MICLARO_APP}&rec=1&admin=0&idxp=0&mp=0`
      );

      goMock.reloadUrl.calls.reset();
      sessionStorage.clear();
      sessionStorage.setItem('canal', '1');
      sessionStorage.setItem('isEmbeddedChannel', '0');
      service.reloadPortal();
      expect(goMock.reloadUrl).toHaveBeenCalledWith(
        `${Constantes.urlPortal.portalInternetClaroBase}?root=1&num=999999999&canal=1&rec=0&admin=0&idxp=0&mp=0`
      );
    });
  });

  describe('request builders y utilitarios', () => {
    it('debe construir requestTokenSMS para código 1, 2 y 3', () => {
      let request = service.requestTokenSMS(1, '987654321');
      expect(request.mailCelEnvio).toBe('51987654321');
      expect(request.tipoDocumento).toBe('DNI');
      expect(request.numeroDocumento).toBe('12345678');

      request = service.requestTokenSMS(2, '987654321', '123456');
      expect(request.mailCelEnvio).toBe('51987654321');
      expect(request.codigoSecreto).toBe('123456');

      request = service.requestTokenSMS(3, undefined, undefined, 'mail@test.com', 'secret');
      expect(request.mail).toBe('mail@test.com');
      expect(request.contrasena).toBe('secret');
    });

    it('debe crear fecha de promoción correctamente', () => {
      const date = service.createPromoWCMDate('08/06/2026 18:25');
      expect(date.getFullYear()).toBe(2026);
      expect(date.getMonth()).toBe(5);
      expect(date.getDate()).toBe(8);
      expect(date.getHours()).toBe(18);
      expect(date.getMinutes()).toBe(25);
    });

    it('debe verificar si una linea es igual a la original de Mi Claro App', () => {
      scMock.canal = Constantes.CANALES.MICLARO_APP;
      const original = environment.urlComprasyPAgosMiClaroApp;
      const backupLinea = original && original.linea;
      const backupToken = original && original.token;

      if (original) {
        original.linea = '51987654321';
        original.token = 'token123';
      }

      expect(service.isEqualToMiClaroAppOriginalLine('987654321')).toBeTrue();
      expect(service.isEqualToMiClaroAppOriginalLine('111111111')).toBeFalse();

      if (original) {
        original.linea = backupLinea;
        original.token = backupToken;
      }
    });
  });

  describe('promociones WCM', () => {
    let promoOrder: any;
    let promoName: any;
    let promoIndexNotFound: any;
    let statusField: string;
    let statusActiveValue: any;
    let startField: string;
    let endField: string;
    let localStorageKey: string;

    function makePromo(overrides: any = {}) {
      return {
        idPromocion: 'PROMO1',
        [statusField]: statusActiveValue,
        [startField]: '01/01/2020 00:00',
        [endField]: '31/12/2099 23:59',
        VecesDia: '2',
        canales: 'Todos los canales',
        TipoFiltro: '1',
        TipoLinea: Number(scMock.codigoTipoLinea),
        codigoPlanTarifario: scMock.codigoPlanTarifario,
        TipoPlan: scMock.codigoTipoPlan,
        Prioridad: '1',
        ...overrides,
      };
    }

    beforeEach(() => {
      promoOrder = typeof Constantes.PROMO_WHITELIST_NODE_ORDER === 'number' ? Constantes.PROMO_WHITELIST_NODE_ORDER : 0;
      promoName = Constantes.PROMO_WHITELIST_NODE_NAME || 'promo';
      promoIndexNotFound = typeof Constantes.PROMO_INDEX_NOT_FOUND === 'number' ? Constantes.PROMO_INDEX_NOT_FOUND : -1;
      statusField = Constantes.CONFIG_STATUS_FIELD || 'Activo';
      statusActiveValue = Constantes.CONFIG_STATUS_ACTIVE_VALUE || '1';
      startField = Constantes.CONFIG_START_DATETIME_FIELD || 'FechaHoraInicio';
      endField = Constantes.CONFIG_END_DATETIME_FIELD || 'FechaHoraFin';
      localStorageKey = Constantes.PROMO_LOCAL_STORAGE_OBJECT_NAME || 'PROMO_LOCAL_STORAGE_OBJECT_NAME';
    });

    it('debe bloquear promociones si la línea no está en whitelist', () => {
      wcmMock.whitelistConfig = [] as any[];
      wcmMock.whitelistConfig[promoOrder] = {};
      wcmMock.whitelistConfig[promoOrder][promoName] = {
        state: Constantes.FLAG_WHITELIST_ENABLED,
        allowedNumbers: ['111111111']
      };
      wcmMock.listaWCMRecomendaciones = [makePromo()];

      const result = service.isPromotionsModalDisplayed();

      expect(result.found).toBeFalse();
      expect(result.index).toBe(promoIndexNotFound);
    });

    it('debe seleccionar una promoción válida y persistir contador en localStorage', () => {
      wcmMock.whitelistConfig = [] as any[];
      wcmMock.whitelistConfig[promoOrder] = {};
      wcmMock.whitelistConfig[promoOrder][promoName] = {
        state: '0',
        allowedNumbers: []
      };
      wcmMock.listaWCMRecomendaciones = [
        makePromo({ idPromocion: 'PROMO_A', Prioridad: '2' }),
        makePromo({ idPromocion: 'PROMO_B', Prioridad: '1' })
      ];

      const result = service.isPromotionsModalDisplayed();

      expect(result.found).toBeTrue();
      expect(result.index).toBe(1);
      const storage = JSON.parse(localStorage[localStorageKey]);
      expect(storage.PROMO_A.PROMO_CURRENT_TIMES).toBe(1);
      expect(storage.PROMO_B.PROMO_CURRENT_TIMES).toBe(1);
    });

    it('debe retornar notFoundAnswer si ocurre una excepción', () => {
      wcmMock.listaWCMRecomendaciones = null;
      const result = service.isPromotionsModalDisplayed();
      expect(result.found).toBeFalse();
      expect(result.index).toBe(promoIndexNotFound);
    });
  });

  describe('envío de SMS token', () => {
    it('debe enviar SMS token y ejecutar callback en éxito', (done) => {
      const cb = () => {
        expect(enviarTokenMock.enviarTokenxSMS).toHaveBeenCalled();
        done();
      };
      service.enviarSMSToken(cb);
    });

    it('debe ejecutar callback incluso cuando falla enviarTokenxSMS', (done) => {
      enviarTokenMock.enviarTokenxSMS.and.returnValue({
        toPromise: () => Promise.reject('error')
      });
      const cb = () => {
        expect(enviarTokenMock.enviarTokenxSMS).toHaveBeenCalled();
        done();
      };
      service.enviarSMSToken(cb);
    });
  });
});