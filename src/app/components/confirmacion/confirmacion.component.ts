import { RegistrarLogService } from './../../services/registrar-log.service';
import { EnviarTokenService } from 'src/app/services/enviar-token.service';
import { ObtenerMetodosPagoService } from './../../services/obtener-metodos-pago.service';
import { ConfirmationItem } from './../../shared/entities/confirmationItem';
import { MethodsService } from 'src/app/services/methods.service';
import { Component, EventEmitter, OnInit, OnDestroy, Output, Input } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ServicioCompartidoExitoService } from 'src/app/core/services/servicio-compartido-exito.service';
import { ServicioCompartidoService } from 'src/app/core/services/servicio-compartido.service';
import { ConfirmarAdelantoService } from 'src/app/services/confirmar-adelanto.service';
import { ServiciosPagosService } from 'src/app/services/servicios-pagos.service';
import { WcmService } from 'src/app/services/wcm.service';
import { PopupService } from './../../services/popup.service';
import { PagarProductoCompraService } from 'src/app/services/pagar-producto-compra.service';
import { Constantes } from 'src/app/services/constants';
import { DatePipe, DecimalPipe, SlicePipe } from '@angular/common';
import { GlobalObjectService } from 'src/app/services/global-object.service';
import { UiServiceService } from './../../services/ui-service.service';
import { ButtonBehavior } from '../dialog/dialog.component';
import { DataLayerService } from '../../services/data-layer.service';
import { WefClientService } from 'src/app/core/http/wef-client.service';
import { SessionService } from 'src/app/services/session';
import { uuidv4 } from 'src/app/shared/utils/uuid';
import { environment } from 'src/environments/environment.prod';
import { MotorPagosGatewayService } from 'src/app/services/motor-pagos-gateway.service';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-confirmacion',
  templateUrl: './confirmacion.component.html',
  styleUrls: ['./confirmacion.component.scss'],
})
export class ConfirmacionComponent implements OnInit, OnDestroy {
  showPopup = false;
  infoPopUp: any;
  nombrePopUp: any;
  shouldGoBackToCategoriesAfterClosingPopup = false;
  @Output() cerrarConfirmacion = new EventEmitter<boolean>();
  @Input() seleccionData: any;
  @Input() creditoSaldo: any;
  @Input() primerPago: string;
  @Input() tipoSeccion: string;
  @Input() isDeepLink: boolean;
  @Input() isExpress: boolean;
  @Input() isRecarga: boolean;
  segundoPago = '';

  textoForm: FormGroup;

  esDebitoCredito = false;
  indCompraExito = false;
  tipoMetodo = '';
  autenticado: boolean;
  isProductPrestame: boolean;
  isLoading = false;
  terminosAceptados = false;
  mostrarTYC = false;
  mostrarTYCCargoRecibo = false;
  mostrarLoading = false;
  isIFILTE = false;
  numeroPaso = '';
  mensajeConfirmar = '';
  paqueteVigencia = '';
  paqueteMoneda = '';
  monedaSaldoRecarga = '';
  numeroCelular = '';
  placeHolder = 'Ingresa código temporal';
  popUpGeneral = false;
  enProceso = true;
  isProductRecarga = false;
  fechaDeCompraLabel = 'Fecha de Compra:';
  title = 'Confirma tu compra';
  productoLabel = 'Producto';
  showMensajePuedespagarconvisaomastercard = false;
  labelComprarTC = 'Comprar';
  tipoRoaming = '';
  eventoCanje: any;
  esEventos = false;
  esCargoRecibo = false;
  terminosCargoRecibo = '';
  subtitle = 'Por favor, confirma que deseas realizar la compra de:';
  infoBoxPairs = [];
  showFooter = true;

  // === Motor de Pagos Gateway (iframe) ===
  mostrarIframeMotorPagos = false;
  iframeMotorPagosHtml: SafeHtml = '';
  iframeMotorPagosUrl: SafeResourceUrl | string = '';
  // true when the user closed the modal without finishing the payment
  private motorPagosAbandonado = false;

  // Listener para recibir el resultado del pago desde el webview/iframe
  private motorPagosStorageListener: any;
  private motorPagosMessageListener: any;
  private motorPagosIframePoll: any;
  private motorPagosCallbackProcesado = false;
  private motorPagosConsultaEnCurso = false;
  private motorPagosConsultaEn = 0;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    public servicioCompartido: ServicioCompartidoService,
    public confirmarAdelantoService: ConfirmarAdelantoService,
    private popupService: PopupService,
    private pagarProductoCompraService: PagarProductoCompraService,
    private wcmService: WcmService,
    private servicioPago: ServiciosPagosService,
    private servicioCompartidoExito: ServicioCompartidoExitoService,
    public methodsService: MethodsService,
    private datePipe: DatePipe,
    private slicePipe: SlicePipe,
    private decimalPipe: DecimalPipe,
    private omp: ObtenerMetodosPagoService,
    private go: GlobalObjectService,
    private ets: EnviarTokenService,
    private logSP: RegistrarLogService,
    private uiService: UiServiceService,
    private readonly _dataLayer: DataLayerService,
    private readonly wcs: WefClientService,
    private readonly sessionService: SessionService,
    private readonly motorPagosGateway: MotorPagosGatewayService,
    private readonly sanitizer: DomSanitizer
  ) {
    this.textoForm = this.formBuilder.group({
      telephone: [
        '',
        [Validators.required, Validators.minLength(6), Validators.maxLength(6)],
      ],
    });
  }


  ngOnInit() {

    this.escucharResultadoMotorPagos();
    this.escucharCierreModalMotorPagos();

    // if(this.seleccionData.productoSeleccionado.catnId !== 11){
    //   console.log(this.seleccionData.metodoSeleccionada);
    //   console.log(this.seleccionData.productoSeleccionado);


    //   this._dataLayer.gtm_add_payment_info(this.seleccionData.metodoSeleccionada, this.seleccionData.productoSeleccionado);
    // }

    this.terminosCargoRecibo = this.wcmService.terminos.cargo_recibo;

    if (this.omp.medioSeleccionado != null) {
      this.seleccionData.metodoSeleccionada = this.omp.medioSeleccionado;
    }

    if (this.methodsService.isCurrentCategoryGiftCard(this.seleccionData.categoriaSeleccionada)) {
      this.seleccionData.giftCardPersonalizationData.de = this.seleccionData.productoSeleccionado.dedicatoria.nombre_solicitante;
      this.seleccionData.giftCardPersonalizationData.mensaje = this.seleccionData.productoSeleccionado.dedicatoria.mensaje_opc;
      this.seleccionData.giftCardPersonalizationData.para = this.seleccionData.productoSeleccionado.dedicatoria.nombre_destinatario;
    }

    if (this.methodsService.isPortalEmbedded()) {
      this.showFooter = true;
    }

    if (this.servicioCompartido.isIFILTE) {
      this.isIFILTE = true;
    }

    //console.log('==============VENTANA CONFIRMACION==================');
    //console.log(this.seleccionData);
    //console.log('====================================================');
    this.esDebitoCredito = ((this.seleccionData.metodoSeleccionada.tipoMetodoPago == '3') ? true : false);
    this.isProductPrestame = ((this.seleccionData.productoSeleccionado.isProductPrestame) ? true : false);
    this.segundoPago = this.seleccionData.metodoSeleccionada.tipoMetodoPago;

    this.tipoMetodo = this.seleccionData.metodoSeleccionada.tipoMetodoPago;
    this.numeroPaso = this.getNumeroPaso();
    this.tipoRoaming = this.getTipoRoaming();
    this.numeroCelular = this.servicioCompartido.msisdn;
    this.autenticado = this.servicioCompartido.autenticado;
    this.monedaSaldoRecarga = this.seleccionData.metodoSeleccionada.simboloMoneda;

    if (this.autenticado || this.isIFILTE) {
      this.esCargoRecibo = ((this.seleccionData.metodoSeleccionada.tipoMetodoPago == '2') ? true : false);
    }

    this.isEventosFunc();
    this.isProductRecarga = this.methodsService.isFlowPortalRecargas();
    this.showMensajePuedespagarconvisaomastercard =
      this.esDebitoCredito && this.seleccionData.categoriaSeleccionada.codCategoria != 13
      && !this.methodsService.isCurrentCategoryGiftCard(this.seleccionData.categoriaSeleccionada)
      && !this.methodsService.isProductCanjeEventos(this.seleccionData.productoSeleccionado)
      && !this.isProductPrestame;

    if (this.isProductRecarga) {
      this.title = 'Confirma tu recarga';
      this.labelComprarTC = 'Recargar';
      this.subtitle = 'Por favor, confirma que deseas realizar la recarga de:';
      this.infoBoxPairs.push(new ConfirmationItem('Operación', this.seleccionData.productoSeleccionado.nombreProducto, ''));
      const slicedDate = this.slicePipe.transform(this.seleccionData.metodoSeleccionada.fechaCompra, 0, 10);
      const fechaCompra = this.datePipe.transform(slicedDate, Constantes.formatos.fechaConstanciaFormato);
      this.infoBoxPairs.push(new ConfirmationItem('Fecha de Recarga', fechaCompra, ''));
      this.infoBoxPairs.push(new ConfirmationItem('Costo (inc. IGV)',
        this.getCostoConIGVValue(), ''));
      this.infoBoxPairs.push(new ConfirmationItem('Método de pago', this.seleccionData.metodoSeleccionada.nombre, ''));

      // this._dataLayer.gtm_checkout_shipping('add_shipping_info', '', this.seleccionData.productoSeleccionado);

    } else if (this.seleccionData.categoriaSeleccionada.codCategoria == 13) {
      this.subtitle = 'Estás a punto de comprar un código de alquiler de película:';
    } else if (this.methodsService.isCurrentCategoryGiftCard(this.seleccionData.categoriaSeleccionada)) {
      this.subtitle = '¡Estás a punto de comprar una gift card!';
    } else if (this.isProductPrestame) {
      this.title = 'Confirma tu Préstamo';
      this.subtitle = this.seleccionData.productoSeleccionado.tituloConfirma;
    } else if (this.methodsService.isProductCanjeEventos(this.seleccionData.productoSeleccionado)) {
      this.subtitle = 'Estás a punto de realizar el canje de tus <strong>Claro Puntos</strong> <br><br><br>';
    }

    console.log(this.seleccionData.metodoSeleccionada);
    console.log(this.seleccionData.productoSeleccionado);

    this._dataLayer.gtm_add_payment_info(this.seleccionData.metodoSeleccionada, this.seleccionData.productoSeleccionado);
    this.mostrarErrorPendienteMotorPagos();
  }

  private guardarContextoRetornoMotorPagos() {
    try {
      const portalUrl = String(window.location.href || '').split('#')[0];
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_PORTAL_URL, portalUrl);
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_SELECCION, JSON.stringify({
        seleccionData: this.seleccionData,
        primerPago: this.primerPago,
        tipoSeccion: this.tipoSeccion,
        isDeepLink: this.isDeepLink,
        isExpress: this.isExpress,
        isRecarga: this.isRecarga,
        creditoSaldo: this.creditoSaldo
      }));
      window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_VOLVER_CONFIRMA);
    } catch (e) { }
  }

  private mostrarErrorPendienteMotorPagos() {
    let raw = null;
    try {
      raw = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
    } catch (e) {
      return;
    }
    let resultado: any = null;
    try {
      resultado = raw ? JSON.parse(raw) : null;
    } catch (e) {
      return;
    }
    if (!resultado || resultado.status !== 'error') {
      return;
    }
    this.mostrarPopupErrorMotorPagos(resultado.mensaje, resultado.codigo);
  }

  private getCostoConIGVValue() {
    const simboloMoneda = this.seleccionData.metodoSeleccionada.simboloMoneda;
    const precioMoneda = this.seleccionData.productoSeleccionado.precioMoneda;
    return simboloMoneda + this.decimalPipe.transform(precioMoneda, '1.2-2');
  }

  private getTipoRoaming() {
    return this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra == '7' ? this.seleccionData.productoSeleccionado.vigencia : '';
  }

  private getNumeroPaso() {
    if (this.methodsService.isFlowPortalRecargas()) {
      return '3';
    } else if (this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra == '7') {
      return '6';
    } else {
      return '4';
    }
  }

  volver() {
    this.popupService.changeResetActionMessage('reset_metodo');
    this.cerrarConfirmacion.emit(false);
  }

  abreTerminos() {
    if (this.servicioCompartido.isRecargas()) {
      this._dataLayer.gtm_Event_term('recargas_confirmacion_pago_click', 'terminos y condiciones');
    } else {
      this._dataLayer.gtm_Event_term('compras_confirmacion_pago_click', 'terminos y condiciones');
    }
    this.mostrarTYC = true;
  }

  abreTerminosCargo() {
    this.mostrarTYCCargoRecibo = true;
  }

  estadoTermino() {
    if (this.isExpress) {
      if (!this.terminosAceptados) {
        this._dataLayer.gtm_Event_check_express('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'on', 'express');
      }
      if (this.terminosAceptados) {
        this._dataLayer.gtm_Event_check_express('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'off', 'express');
      }
    } else if (this.isDeepLink) {
      if (!this.terminosAceptados) {
        this._dataLayer.gtm_Event_check_express('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'on', 'deeplink');
      }
      if (this.terminosAceptados) {
        this._dataLayer.gtm_Event_check_express('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'off', 'deeplink');
      }
    } else if (this.servicioCompartido.isRecargas() && !this.terminosAceptados) {
      this._dataLayer.gtm_Event_check('recargas_confirmacion_pago_change', 'acepto los terminos y condiciones', 'on');
    } else if (this.servicioCompartido.isRecargas() && this.terminosAceptados) {
      this._dataLayer.gtm_Event_check('recargas_confirmacion_pago_change', 'acepto los terminos y condiciones', 'off');
    } else {

      if (!this.terminosAceptados) {
        this._dataLayer.gtm_Event_check('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'on');
      }
      if (this.terminosAceptados) {
        this._dataLayer.gtm_Event_check('compras_confirmacion_pago_change', 'acepto los terminos y condiciones', 'off');
      }
    }
    console.log(this.terminosAceptados);

    this.terminosAceptados = !this.terminosAceptados;
  }

  aceptarTYC() {
    this.terminosAceptados = true;
    this.mostrarTYC = false;
    this.mostrarTYCCargoRecibo = false;
  }

  cerrarTYC() {
    this.mostrarTYC = false;
  }


  comprar() {
    this.mostrarLoading = true;

    console.log('recargarrrrr');
    console.log(this.seleccionData);

    const removeAccents = (str) => {
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    };

    const metodoPago = removeAccents(this.seleccionData.metodoSeleccionada.nombre.toLowerCase());
    const slicedDate = this.slicePipe.transform(this.seleccionData.metodoSeleccionada.fechaCompra, 0, 10);
    const fechaCompra = this.datePipe.transform(slicedDate, Constantes.formatos.fechaConstanciaFormato);

    if (this.servicioCompartido.isRecargas()) {
      console.log(this.seleccionData.metodoSeleccionada.nombre);
      const listaTemporal = this.methodsService.converToArray(this.seleccionData.productoSeleccionado.listaCaracteristicasProducto);
      console.log(listaTemporal);

      this._dataLayer.gtm_Event_recargar('recargas_confirmacion_pago_click', 'recargar', this.seleccionData.productoSeleccionado.lblNombre.toLowerCase(), fechaCompra, this.seleccionData.productoSeleccionado.catvTitulo.toLowerCase(),
        metodoPago, listaTemporal[0].nombre.toLowerCase());
      this._dataLayer.gtm_add_payment_info(this.seleccionData.metodoSeleccionada, this.seleccionData.productoSeleccionado);

    }
    console.log('confirmacion', this.seleccionData.metodoSeleccionada)
    if (this.seleccionData.metodoSeleccionada.idMetodoPago == 1) {
      this._dataLayer.gtm_event_RecargarC('compras_confirmacion_pago_click', 'confirmar',
        this.seleccionData.productoSeleccionado.catvTitulo.toLowerCase(),
        fechaCompra, this.seleccionData.productoSeleccionado.nombreProducto.toLowerCase(), metodoPago, this.seleccionData.productoSeleccionado.lblCosto);
    } else if (this.seleccionData.metodoSeleccionada.idMetodoPago == 3) {
      if (!this.servicioCompartido.isRecargas()) {
        this._dataLayer.gtm_event_RecargarC('compras_confirmacion_pago_click', 'comprar',
          this.seleccionData.productoSeleccionado.catvTitulo.toLowerCase(),
          fechaCompra, this.seleccionData.productoSeleccionado.nombreProducto.toLowerCase(), metodoPago,
          this.seleccionData.productoSeleccionado.simboloMoneda.toLowerCase() + ' ' + this.seleccionData.productoSeleccionado.cantidad);
      }

    } else if (this.seleccionData.metodoSeleccionada.idMetodoPago == 4) {
      this._dataLayer.gtm_event_RecargarC('compras_confirmacion_pago_click', 'confirmar',
        this.seleccionData.productoSeleccionado.catvTitulo.toLowerCase(),
        fechaCompra, this.seleccionData.productoSeleccionado.nombreProducto.toLowerCase(), metodoPago,
        this.seleccionData.productoSeleccionado.simboloMoneda.toLowerCase() + ' ' + this.seleccionData.productoSeleccionado.cantidad);
    } else {
      this._dataLayer.gtm_event_RecargarC('compras_confirmacion_pago_click', 'comprar',
        this.seleccionData.productoSeleccionado.catvTitulo.toLowerCase(),
        fechaCompra, this.seleccionData.productoSeleccionado.nombreProducto.toLowerCase(), metodoPago,
        this.seleccionData.productoSeleccionado.simboloMoneda.toLowerCase() + ' ' + this.seleccionData.productoSeleccionado.cantidad);
    }

    // Variables de metodos de pago para favoritos
    if (this.tipoSeccion == 'favoritos') {
      sessionStorage.setItem('favMedioPagos', this.primerPago + ',' + this.segundoPago);
    }

    if (Constantes.WPSMediosDePago.tarjetaCredito.codigo === this.seleccionData.metodoSeleccionada.codigo) {
      this.hacerCompraTC();
    } else if (Constantes.WPSMediosDePago.puntosClaro.codigo === this.seleccionData.metodoSeleccionada.codigo) {
      this.otrasCompras(true);
    } else {
      this.otrasCompras(false);
    }


  }

  abrirUps() {
    this.mostrarPopupUps('Por favor inténtalo otra vez');
  }

  mostrarPopupUps(messageError, title = 'Lo sentimos, la operación no pudo ser completada') {
    this.uiService.openPopup({
      content: messageError,
      mainButtonBehavior: ButtonBehavior.Reload,
      title,
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    });
    this.mostrarLoading = false;
  }

  requesConfirmarCompraExitosa(response: any) {
    this.servicioCompartidoExito.actualizarDatos(response,
      this.seleccionData.productoSeleccionado,
      this.seleccionData.categoriaSeleccionada,
      this.seleccionData.metodoSeleccionada,
      true, '');

  }

  hacerCompraTC() {
    const request = this.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorCompraTC, '');

    // if (this.isExpress) {
    //   request.flagFavorito = 'E';
    //   this._dataLayer.gtm_Event_compra(
    //     'compras_express_pago_exitoso',
    //     'express'
    //   );
    // }
    //
    // if (this.isDeepLink) {
    //   request.flagFavorito = 'D';
    //   this._dataLayer.gtm_Event_compra(
    //     'compras_deeplink_pago_exitoso',
    //     'deeplink'
    //   );
    // }

    const popupErrordData = {
      content: Constantes.WPSMensajeError.value.MOTOR_PAGOS_GENERICO_REGISTRO_INICIO,
      mainButtonBehavior: ButtonBehavior.Reload,
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    };

    this.logSP.registrarLogSP(
      'Inicio : hacerCompraTC - getrequestComprasyPagos',
      request
    );

    this.servicioPago
      .regInicioTransaccionPagoTC(request)
      .toPromise()
      .then((response: any) => {
        const idRespuesta =
          response.defaultServiceResponse.idRespuesta;

        this.logSP.registrarLogSP(
          'Obteniendo respuesta idRespuestaTC: ',
          idRespuesta
        );

        if (parseInt(idRespuesta, 10) == 0) {
          const inicioTransaccionTCResponse = response;

          this.logSP.registrarLogSP(
            'inicioTransaccionTCResponseTC:',
            inicioTransaccionTCResponse
          );

          if (!this.go.callbackUrl || this.go.callbackUrl.trim() === '') {
            this.go.savePortalComprasMotorPagosCallbackUrl();
          }

          if (!this.go.callbackUrl || this.go.callbackUrl.trim() === '') {
            const origin = window.location.origin;

            this.go.callbackUrl = origin + environment.urlPortalBase;
          }

          const motorOrden = String(inicioTransaccionTCResponse.numeroOrden);

          const tokenMotor = inicioTransaccionTCResponse.motorPagosToken || Constantes.EMPTY_STRING;

          const iniciarRequest = this.buildIniciarRequest(motorOrden, tokenMotor);

          console.log('[MP-Gateway] iniciarRequest:', iniciarRequest);

          this.logSP.registrarLogSP('iniciarRequest:', iniciarRequest);

          try {
            this.servicioCompartidoExito.actualizarDatos(
              {
                numeroCompra: this.servicioCompartido.msisdn,
                numeroOperacion: motorOrden,
                emailNotificacion: this.servicioCompartido.emailNotificacion,
                fechaCompra: this.getFechaCompraMotorPagos(),
                descripcion: 'La transacción fue realizada con éxito.',
                tiempoActualizacion: 'Inmediato'
              },
              this.seleccionData.productoSeleccionado,
              this.seleccionData.categoriaSeleccionada,
              this.seleccionData.metodoSeleccionada,
              true,
              this.seleccionData.giftCardPersonalizationData
            );

            this.completarDatosExitoMotorPagos(
              motorOrden
            );

            window.sessionStorage.setItem(
              Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA,
              JSON.stringify(
                this.servicioCompartidoExito
              )
            );

            window.sessionStorage.setItem(
              'SERVICIO_COMPARTIDO_DATA',
              JSON.stringify(
                this.servicioCompartido
              )
            );

            this.guardarContextoRetornoMotorPagos();

            const numeroOrden = inicioTransaccionTCResponse.numeroOrden;

            const tokenId =
              inicioTransaccionTCResponse
                .motorPagosToken ||
              Constantes.EMPTY_STRING;

            const regFinTx =
              this.getrequestFinTransaccion(
                numeroOrden,
                tokenId,
                this.servicioCompartido
                  .emailNotificacion
              );

            regFinTx.isPaymentEngine = tokenId;

            console.log(
              'regFinTx===>',
              regFinTx
            );

            console.log(
              '[PIVOT-TRACE] regFinTx.flagPivot:',
              regFinTx.flagPivot,
              '| JSON:',
              JSON.stringify({
                flagPivot: regFinTx.flagPivot
              })
            );

            window.sessionStorage.setItem(
              Constantes
                .MOTOR_PAGOS_REG_FIN_TRANSACCION,
              JSON.stringify(regFinTx)
            );

            this.logSP.registrarLogSP('reg_fin_tx:', regFinTx);

            setTimeout(() => {
              // console.log('cerrar loading');
            }, 650);

            this.mostrarLoading = false;

            // Llamada al API Gateway del Motor de Pagos.
            this.motorPagosGateway
              .iniciar(iniciarRequest)
              .toPromise()
              .then((iniciarResponse: string) => {
                this.logSP.registrarLogSP(
                  'iniciarResponse:',
                  iniciarResponse
                );

                this.mostrarIframeMotorPagosFromResponse(iniciarResponse);

                if (this.isExpress) {
                  request.flagFavorito = 'E';

                  this._dataLayer.gtm_Event_compra_2(
                    'compras_express_pago_exitoso',
                    'express'
                  );
                }

                if (this.isDeepLink) {
                  request.flagFavorito = 'D';

                  this._dataLayer.gtm_Event_compra_2(
                    'compras_deeplink_pago_exitoso',
                    'deeplink'
                  );
                }

                if (
                  this.servicioCompartido.isRecargas()
                ) {
                  this._dataLayer.gtm_Event_pagoSucces(
                    'recargas_confirmacion_pago',
                    'success'
                  );
                }
              })
              .catch((error: any) => {
                if (
                  this.servicioCompartido.isRecargas()
                ) {
                  this._dataLayer.gtm_Event_pago(
                    'recargas_confirmacion_pago',
                    'failure',
                    'fallo del servidor'
                  );
                }

                console.error(
                  'Ocurrio error al iniciar gateway motorpagos: ',
                  error
                );

                this.logSP.registrarLogSP(
                  'Ocurrio error al iniciar gateway motorpagos:',
                  error
                );

                const loaderVisa =
                  document.getElementById(
                    'loaderVisa'
                  ) as HTMLElement;

                if (loaderVisa) {
                  loaderVisa.style.display = 'none';
                }

                let responseError: any = null;

                try {
                  if (
                    error &&
                    typeof error.error === 'string'
                  ) {
                    responseError = JSON.parse(
                      error.error
                    );
                  } else if (
                    error &&
                    error.error
                  ) {
                    responseError = error.error;
                  }
                } catch (parseError) {
                  responseError = null;

                  this.logSP.registrarLogSP(
                    'No se pudo parsear el error de /iniciar:',
                    parseError
                  );
                }

                /*
                * Un 4xx o 5xx hace que Angular ingrese
                * directamente al catch. Si el body tiene
                * el formato funcional del Motor, se reutiliza
                * el mismo tratamiento usado para respuestas 200.
                */
                if (
                  this.esRespuestaErrorIniciarMotorPagos(
                    responseError
                  )
                ) {
                  this.manejarErrorIniciarMotorPagos(
                    responseError
                  );

                  return;
                }

                /*
                * Error técnico sin la estructura funcional
                * responseAudit/responseData.
                */
                this.uiService.openPopup(
                  popupErrordData
                );

                this.mostrarLoading = false;
              });
          } catch (error) {
            if (
              this.servicioCompartido.isRecargas()
            ) {
              this._dataLayer.gtm_Event_pago(
                'recargas_confirmacion_pago',
                'failure',
                'fallo del servidor'
              );
            }

            console.error(
              'Ocurrio error al iniciar flujoPago de motorpagos: ',
              error
            );

            this.logSP.registrarLogSP(
              'Ocurrio error al iniciar flujoPago de motorpagos:',
              error
            );

            const loaderVisa =
              document.getElementById(
                'loaderVisa'
              ) as HTMLElement;

            if (loaderVisa) {
              loaderVisa.style.display = 'none';
            }

            this.uiService.openPopup(
              popupErrordData
            );

            this.mostrarLoading = false;
          }
        } else {
          this.logSP.registrarLogSP(
            'Ocurrio error al iniciar regInicioTransaccionPagoTC de motorpagos : ',
            idRespuesta
          );

          this.uiService.openPopup(
            popupErrordData
          );

          this.mostrarLoading = false;

          if (
            this.servicioCompartido.isRecargas()
          ) {
            this._dataLayer.gtm_Event_pago(
              'recargas_confirmacion_pago',
              'failure',
              'fallo del servidor'
            );
          }
        }
      })
      .catch((err) => {
        this.logSP.registrarLogSP(
          'Ocurrio error tecnico : ',
          err
        );

        this.indCompraExito = false;
        this.mostrarLoading = false;

        this.uiService.openPopup(
          popupErrordData
        );
      });
  }

  /**
   * Procesa la respuesta del endpoint /iniciar y muestra el contenido
   * en un iframe con src https (nunca srcdoc).
   * Izipay LoadForm lee window.location.origin; en srcdoc eso es "null"
   * y onCancel queda "about:srcdoc".
   * Soporta:
   *  - JSON { url } → src directo (checkout hosted)
   *  - JSON { html } o HTML crudo → src a assets/motorpagos/form-frame.html
   *  - JSON { redirectUrl } → redirección del navegador
   */
  mostrarIframeMotorPagosFromResponse(response: string) {
    let parsed: any = null;

    try {
      parsed = JSON.parse(response);
    } catch (e) {
      parsed = null;
    }

    // Si /iniciar devuelve un JSON con error funcional,
    // no se debe interpretar la respuesta como HTML ni abrir el iframe.
    if (this.esRespuestaErrorIniciarMotorPagos(parsed)) {
      this.manejarErrorIniciarMotorPagos(parsed);
      return;
    }

    if (parsed && parsed.redirectUrl) {
      this.logSP.registrarLogSP('redirectUrl from gateway:', parsed.redirectUrl);

      window.location.href = parsed.redirectUrl;
      return;
    }

    const hostedUrl =
      parsed &&
      (
        parsed.url ||
        parsed.iframeUrl ||
        parsed.formUrl ||
        parsed.checkoutUrl
      );

    if (hostedUrl) {
      this.asignarUrlIframeMotorPagos(String(hostedUrl));
      this.motorPagosAbandonado = false;
      this.motorPagosCallbackProcesado = false;
      this.mostrarIframeMotorPagos = true;
      this.iniciarPollIframeMotorPagos();
      return;
    }

    const html = parsed && parsed.html ? parsed.html : response;

    this.abrirIframeMotorPagosConHtml(String(html || ''));
  }

  private esRespuestaErrorIniciarMotorPagos(response: any): boolean {
    if (!response || !response.responseAudit) {
      return false;
    }

    const codigoRespuesta = response.responseAudit.codigoRespuesta;

    if (codigoRespuesta == null || String(codigoRespuesta).trim() === '') {
      return true;
    }

    const codigo = Number(String(codigoRespuesta).trim());

    return isNaN(codigo) || codigo !== 0;
  }

  private manejarErrorIniciarMotorPagos(response: any) {
    const audit = response && response.responseAudit ? response.responseAudit : {};

    const data = response && response.responseData ? response.responseData : {};

    this.logSP.registrarLogSP(
      'Error funcional al iniciar Motor de Pagos:',
      {
        idTransaccion: audit.idTransaccion || '',
        codigoRespuesta: audit.codigoRespuesta || '',
        mensajeRespuesta: audit.mensajeRespuesta || '',
        portalNroOrden: data.portalNroOrden || '',
        codigoPasarela: data.codigoPasarela || '',
        flujo: data.flujo || '',
        pasoFallido: data.pasoFallido || ''
      }
    );

    // Garantiza que no quede un iframe anterior abierto.
    this.ocultarIframeMotorPagos();

    this.mostrarLoading = false;

    this.uiService.openPopup({
      content: 'Ocurrió un error inesperado. Por favor, inténtalo nuevamente.',
      mainButtonBehavior: ButtonBehavior.SimplyClose,
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    });
  }

  private abrirIframeMotorPagosConHtml(html: string) {
    try {
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_IFRAME_HTML, html);
    } catch (e) {
      try {
        localStorage.setItem(Constantes.MOTOR_PAGOS_IFRAME_HTML, html);
      } catch (ignored) { }
    }
    this.asignarUrlIframeMotorPagos(this.buildMotorPagosFrameUrl());
    this.motorPagosAbandonado = false;
    this.motorPagosCallbackProcesado = false;
    this.mostrarIframeMotorPagos = true;
    this.iniciarPollIframeMotorPagos();
  }

  private asignarUrlIframeMotorPagos(url: string) {
    this.iframeMotorPagosHtml = '';
    this.iframeMotorPagosUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  private buildMotorPagosFrameUrl(): string {
    const origin = window.location.origin || '';
    let path = window.location.pathname || '/';
    path = path.replace(/\/index\.html$/i, '/');
    const comprasClaro = path.indexOf('/comprasclaro');
    if (comprasClaro !== -1) {
      path = path.substring(0, comprasClaro) + '/comprasclaro/';
    } else {
      const lastSlash = path.lastIndexOf('/');
      path = lastSlash <= 0 ? '/' : path.substring(0, lastSlash + 1);
    }
    if (path.charAt(path.length - 1) !== '/') {
      path = path + '/';
    }
    return origin + path + 'assets/motorpagos/form-frame.html';
  }

  private limpiarHtmlIframeMotorPagos() {
    try {
      window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_IFRAME_HTML);
    } catch (e) { }
    try {
      localStorage.removeItem(Constantes.MOTOR_PAGOS_IFRAME_HTML);
    } catch (e) { }
  }

  /**
   * User closed the Motor Pagos modal. Destroy the iframe and drop the
   * pending session so a later callback/token cannot continue the purchase.
   */
  cerrarIframeMotorPagos() {
    this.motorPagosAbandonado = true;
    this.ocultarIframeMotorPagos();
    this.limpiarEstadoPendienteMotorPagos();
  }

  private ocultarIframeMotorPagos() {
    this.mostrarIframeMotorPagos = false;
    this.iframeMotorPagosHtml = '';
    this.iframeMotorPagosUrl = '';
    this.detenerPollIframeMotorPagos();
    this.limpiarHtmlIframeMotorPagos();
  }

  /**
   * Izipay and Niubiz redirect the iframe (or the top window) to
   * /api/motorpagos/callback/pago. Read that document, close the webview
   * and either open Compra exitosa or restore this confirmation step.
   */
  alCargarIframeMotorPagos(event: Event) {
    if (this.motorPagosAbandonado || !this.mostrarIframeMotorPagos) {
      return;
    }
    const iframe = event && event.target as HTMLIFrameElement;
    this.intentarInterceptarCallbackIframe(iframe);
  }

  private iniciarPollIframeMotorPagos() {
    this.detenerPollIframeMotorPagos();
    this.motorPagosIframePoll = setInterval(() => {
      const iframe = document.querySelector('.motor-pagos-iframe') as HTMLIFrameElement;
      this.intentarInterceptarCallbackIframe(iframe);
    }, 400);
  }

  private detenerPollIframeMotorPagos() {
    if (this.motorPagosIframePoll) {
      clearInterval(this.motorPagosIframePoll);
      this.motorPagosIframePoll = null;
    }
  }

  private intentarInterceptarCallbackIframe(iframe: HTMLIFrameElement, depth = 0) {
    const contenido = this.leerContenidoIframeMotor(iframe);
    if (!contenido) {
      if (depth < 3) {
        this.revisarIframesHijos(iframe, depth);
      }
      return;
    }
    const respuesta = this.extraerRespuestaMotorDesdeTexto(contenido.text);
    if (respuesta) {
      this.mostrarReciboDesdeRespuestaMotor(respuesta);
      return;
    }
    if (this.textoIndicaPasarelaLista(contenido.text) || this.urlEsCallback(contenido.href)) {
      this.consultarResultadoMotorPagos();
    }
    if (depth < 3) {
      this.revisarIframesHijos(iframe, depth);
    }
  }

  private revisarIframesHijos(iframe: HTMLIFrameElement, depth: number) {
    try {
      const doc = iframe && (iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document));
      if (!doc) {
        return;
      }
      const hijos = doc.querySelectorAll('iframe');
      for (let i = 0; i < hijos.length; i++) {
        this.intentarInterceptarCallbackIframe(hijos[i] as HTMLIFrameElement, depth + 1);
      }
    } catch (e) { }
  }

  private textoIndicaPasarelaLista(text: string): boolean {
    const value = String(text || '').toLowerCase();
    return value.indexOf('operación exitosa') !== -1
      || value.indexOf('operacion exitosa') !== -1
      || value.indexOf('pago exitoso') !== -1
      || value.indexOf('transacción exitosa') !== -1
      || value.indexOf('transaccion exitosa') !== -1;
  }

  private urlEsCallback(href: string): boolean {
    return String(href || '').indexOf('callback/pago') !== -1;
  }

  private consultarResultadoMotorPagos() {
    if (this.motorPagosAbandonado || this.motorPagosCallbackProcesado || this.motorPagosConsultaEnCurso) {
      return;
    }
    const ahora = Date.now();
    if (ahora - this.motorPagosConsultaEn < 2000) {
      return;
    }
    this.motorPagosConsultaEn = ahora;
    let request = null;
    try {
      const raw = window.sessionStorage.getItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION);
      request = raw ? JSON.parse(raw) : null;
    } catch (e) {
      request = null;
    }
    if (!request) {
      return;
    }
    this.motorPagosConsultaEnCurso = true;
    this.motorPagosGateway.callbackPago(request).subscribe((response) => {
      this.motorPagosConsultaEnCurso = false;
      const body = this.normalizarCuerpoCallback(response);
      if (!body || !this.respuestaListaParaCerrar(body)) {
        return;
      }
      this.mostrarReciboDesdeRespuestaMotor(body);
    }, () => {
      this.motorPagosConsultaEnCurso = false;
    });
  }

  private normalizarCuerpoCallback(response: any): any {
    if (response == null || response === '') {
      return null;
    }
    if (typeof response === 'string') {
      return this.parsearRespuestaMotor(response);
    }
    const body = response.respuestaMotor || response;
    if (body && (body.responseAudit || body.responseData)) {
      return body;
    }
    return null;
  }

  private respuestaListaParaCerrar(body: any): boolean {
    const audit = (body && body.responseAudit) || {};
    const data = body && body.responseData;
    const tieneDatos = !!(data && (data.respuestaPasarela != null || data.respuestaNotificacion != null));
    if (tieneDatos) {
      return true;
    }
    const msg = String(audit.mensajeRespuesta || '').toLowerCase();
    return msg.indexOf('anular') !== -1 || msg.indexOf('error') !== -1 || msg.indexOf('rechaz') !== -1;
  }

  private leerContenidoIframeMotor(iframe: HTMLIFrameElement): { href: string, text: string } | null {
    if (!iframe) {
      return null;
    }
    try {
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || (win && win.document);
      if (!doc) {
        return null;
      }
      const href = (win && win.location && win.location.href) || '';
      const scriptNode = doc.getElementById('mp-callback');
      const scriptText = scriptNode && (scriptNode.textContent || scriptNode.innerHTML);
      const bodyText = (doc.body && (doc.body.innerText || doc.body.textContent)) || '';
      const text = String(scriptText || bodyText || '');
      return { href: String(href), text: text };
    } catch (e) {
      return null;
    }
  }

  private extraerRespuestaMotorDesdeTexto(text: string): any {
    const raw = String(text || '').trim();
    if (!raw || raw.charAt(0) !== '{') {
      const start = raw.indexOf('{');
      const end = raw.lastIndexOf('}');
      if (start === -1 || end <= start) {
        return null;
      }
      return this.parsearRespuestaMotor(raw.substring(start, end + 1));
    }
    return this.parsearRespuestaMotor(raw);
  }

  private parsearRespuestaMotor(raw: string): any {
    try {
      const parsed = JSON.parse(raw);
      const body = parsed && (parsed.respuestaMotor || parsed);
      if (body && (body.responseAudit || body.responseData)) {
        return body;
      }
    } catch (e) { }
    return null;
  }

  private mostrarReciboDesdeRespuestaMotor(respuestaMotor: any) {
    if (this.motorPagosCallbackProcesado) {
      return;
    }
    const audit = respuestaMotor.responseAudit || {};
    const data = respuestaMotor.responseData || {};
    let notificacion: any = {};
    try {
      if (typeof data.respuestaNotificacion === 'string') {
        notificacion = JSON.parse(data.respuestaNotificacion);
      } else if (data.respuestaNotificacion) {
        notificacion = data.respuestaNotificacion;
      }
    } catch (e) { }
    const codigo = audit.codigoRespuesta != null ? String(audit.codigoRespuesta) : '';
    const mensaje = audit.mensajeRespuesta ? String(audit.mensajeRespuesta) : '';
    const esError = this.esFalloRespuestaMotor(codigo, mensaje, respuestaMotor.responseData);
    const resultado = {
      status: esError ? 'error' : 'ok',
      nroOrden: notificacion.numeroOperacion ? String(notificacion.numeroOperacion) : '',
      idTransaccion: audit.idTransaccion ? String(audit.idTransaccion) : '',
      codigo: codigo,
      mensaje: mensaje,
      respuestaMotor: respuestaMotor
    };
    this.aplicarResultadoCallbackMotor(resultado);
  }

  private aplicarResultadoCallbackMotor(resultado: any) {
    if (this.motorPagosAbandonado || this.motorPagosCallbackProcesado || !resultado) {
      return;
    }
    this.motorPagosCallbackProcesado = true;
    const serialized = JSON.stringify(resultado);
    try {
      window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, serialized);
    } catch (e) { }
    try {
      localStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, serialized);
    } catch (e) { }

    this.ocultarIframeMotorPagos();

    const esError = resultado.status === 'error'
      || (resultado.status !== 'ok' && this.esErrorCodigoMotor(resultado.codigo));
    if (esError) {
      this.mostrarPopupErrorMotorPagos(resultado.mensaje, resultado.codigo);
      return;
    }

    const queryParams: any = {};
    if (resultado.nroOrden) { queryParams.nroOrden = resultado.nroOrden; }
    if (resultado.idTransaccion) { queryParams.idTransaccion = resultado.idTransaccion; }
    if (resultado.codigo) { queryParams.codigo = resultado.codigo; }
    if (resultado.mensaje) { queryParams.mensaje = resultado.mensaje; }
    if (resultado.token) { queryParams.token = resultado.token; }
    this.router.navigate(['/confirma'], { queryParams: queryParams, replaceUrl: true });
  }

  private esFalloRespuestaMotor(codigo: any, mensaje: any, responseData: any): boolean {
    const normalizado = String(codigo == null ? '' : codigo).trim();
    const valor = Number(normalizado);
    const codigoMal = normalizado === '' || isNaN(valor) || valor !== 0;
    const msg = String(mensaje || '').toLowerCase();
    const mensajeError = msg.indexOf('error') !== -1 || msg.indexOf('anular') !== -1 || msg.indexOf('rechaz') !== -1;
    const sinDatos = responseData == null
      || (responseData.respuestaPasarela == null && responseData.respuestaNotificacion == null);
    return codigoMal || mensajeError || sinDatos;
  }

  private esErrorCodigoMotor(codigo: any): boolean {
    if (codigo == null || String(codigo).trim() === '') {
      return true;
    }
    const value = Number(String(codigo).trim());
    return isNaN(value) || value !== 0;
  }

  private mostrarPopupErrorMotorPagos(_mensaje?: string, _codigo?: any) {
    this.uiService.openPopup({
      content: '',
      mainButtonBehavior: ButtonBehavior.SimplyClose,
      title: Constantes.WPSMensajeError.value.MOTOR_PAGOS_FALLA_DEFAULT_TITLE,
      buttonMessage: 'Entendido',
      isInvertedButton: false,
      imagen: null
    });

    this.mostrarLoading = false;

    try {
      localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);

      window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
    } catch (e) { }
  }

  private limpiarEstadoPendienteMotorPagos() {
    window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_COMPRA_COMPARTIDA);
    window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_REG_FIN_TRANSACCION);
    window.sessionStorage.removeItem('SERVICIO_COMPARTIDO_DATA');
    this.limpiarHtmlIframeMotorPagos();
    try {
      localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
      window.sessionStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
    } catch (e) { }
  }

  escucharResultadoMotorPagos() {
    this.motorPagosStorageListener = (event: StorageEvent) => {
      if (event.key !== Constantes.MOTOR_PAGOS_CALLBACK_RESULT || !event.newValue) {
        return;
      }

      let resultado: any = {};
      try {
        resultado = JSON.parse(event.newValue);
      } catch (e) {
        return;
      }

      try {
        window.sessionStorage.setItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT, event.newValue);
      } catch (e) { }
      try {
        localStorage.removeItem(Constantes.MOTOR_PAGOS_CALLBACK_RESULT);
      } catch (e) { }

      if (this.motorPagosAbandonado) {
        this.limpiarEstadoPendienteMotorPagos();
        return;
      }

      this.aplicarResultadoCallbackMotor(resultado);
    };

    window.addEventListener('storage', this.motorPagosStorageListener);
  }

  private escucharCierreModalMotorPagos() {
    this.motorPagosMessageListener = (event: MessageEvent) => {
      const crudo = event && event.data;
      const texto = typeof crudo === 'string' ? crudo : JSON.stringify(crudo || '');
      if (this.textoIndicaPasarelaLista(texto)) {
        this.consultarResultadoMotorPagos();
      }
      const payload = this.leerEventoMotor(event);
      if (!payload) {
        return;
      }
      if (payload.tipo === 'MP_CLOSE') {
        console.log('[Portal] Evento recibido del Motor de Pagos', payload);
        console.log('[Portal] Cerrando pasarela. Motivo:', payload.motivo);
        this.cerrarIframeMotorPagos();
        return;
      }
      if (payload.type === 'MOTOR_PAGOS_CALLBACK' && payload.resultado) {
        this.aplicarResultadoCallbackMotor(payload.resultado);
        return;
      }
      if (payload.type === 'MOTOR_PAGOS_CLOSE_MODAL') {
        this.ocultarIframeMotorPagos();
      }
    };
    window.addEventListener('message', this.motorPagosMessageListener);
  }

  private leerEventoMotor(event: MessageEvent): any {
    let data = event && event.data;

    if (data == null || data === '') {
      return null;
    }

    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch (e) {
        return null;
      }
    }

    if (typeof data !== 'object') {
      return null;
    }

    // Evento directo:
    // { tipo: 'MP_CLOSE', motivo: 'CANCEL' }
    if (data.tipo || data.type) {
      return data;
    }

    // Evento dentro de "data":
    // { data: { tipo: 'MP_CLOSE' } }
    if (data.data && typeof data.data === 'object' && (data.data.tipo || data.data.type)) {
      return data.data;
    }

    // Evento enviado por el nuevo Motor:
    // { evento: { tipo: 'MP_CLOSE', motivo: 'CANCEL' } }
    if (data.evento && typeof data.evento === 'object' && (data.evento.tipo || data.evento.type)) {
      return data.evento;
    }

    return null;
  }

  ngOnDestroy() {
    this.detenerPollIframeMotorPagos();
    if (this.motorPagosStorageListener) {
      window.removeEventListener('storage', this.motorPagosStorageListener);
    }
    if (this.motorPagosMessageListener) {
      window.removeEventListener('message', this.motorPagosMessageListener);
    }
  }

  getrequestFinTransaccion(orden: any, tokenId: any, email: any) {
    const request = {
      idProductoDeCompra: null,
      idCategoriaDeCompra: null,
      numeroOrden: null,
      idMetodoPago: null,
      objeto: null,
      emailNotificacion: null,
      nombreComprador: null,
      nombreBeneficiario: null,
      emailBeneficiario: null,
      mensaje: null,
      flagCopiaComprador: null,
      flagFavorito: null,
      isPaymentEngine: null,
      codigoCategoria: null,
      marketActivity: null,

      // NUEVOS CAMPOS
      tipoDocumento: null,
      numeroDocumento: null,
      nombres: null,
      apellidos: null,
      flagPivot: null,
      idSesion: null,
      tmCode: null,
      prepagoCode: null,
      productoServicioBeneficiario: null,
      razonSocial: null,
      direccion: null,
      ciudad: null,
      codCliente: null,
      csIdPub: null,


      // CAMPOS ADICIONALES PARA finalizarRecargaTC
      idTransaccion: null,
      idAplicacionSolicitante: null,
      productoServicioPagador: null,
      codigoCanal: null,
      channelCode: null,
      endpointURI: null,
      msgid: null,
      notificacionBeneficiario: {
        emailBeneficiario: null,
        nombreBeneficiario: null,
        mensaje: null,
        nombreComprador: null,
        flagCopiaComprador: null
      },
      identificadorUsuarioRequest: {
        email: null,
        tipoDocumento: null,
        numeroDocumento: null
      },
      tmCodePagador: null,
      prepagoCodePagador: null

    };

    request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra;
    request.idCategoriaDeCompra = this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra;
    request.idMetodoPago = this.seleccionData.metodoSeleccionada.idMetodoPago;
    request.numeroOrden = orden;
    request.objeto = tokenId;
    request.emailNotificacion = email;
    request.flagFavorito = window.sessionStorage.getItem(Constantes.flagFav);
    request.flagFavorito = ''
    // if(this.isExpress){
    //   request.flagFavorito = 'E'
    //   this._dataLayer.gtm_Event_compra('compras_express_pago_exitoso','express');
    // }
    // if(this.isDeepLink){
    //   this._dataLayer.gtm_Event_compra('compras_deeplink_pago_exitoso','deeplink');
    //   request.flagFavorito = 'D'
    // }
    request.nombreComprador = this.seleccionData.giftCardPersonalizationData.de;
    request.nombreBeneficiario = '';
    request.emailBeneficiario = this.seleccionData.giftCardPersonalizationData.para;
    request.mensaje = this.seleccionData.giftCardPersonalizationData.mensaje.replace(/\n/g, '\\n');
    request.flagCopiaComprador = this.seleccionData.giftCardPersonalizationData.conCopia ? '1' : '0';
    request.codigoCategoria = this.seleccionData.categoriaSeleccionada.codCategoria;
    request.marketActivity = this.getMarketActivity();

    // NUEVOS CAMPOS

    request.tipoDocumento = this.servicioCompartido.tipoDocumento;
    request.numeroDocumento = this.servicioCompartido.numeroDocumento;
    request.nombres = '';
    request.apellidos = '';
    request.flagPivot = this.servicioCompartido.pivot;
    // COMENTANDO PARA VALIDAR EL PIVOT - TRACE //
    console.log('[PIVOT-TRACE] servicioCompartido.pivot:', this.servicioCompartido.pivot,'| request.flagPivot:', request.flagPivot,'| isONE:', this.servicioCompartido.isONE);
    request.idSesion = this.sessionService.getSessionId();
    request.tmCode = this.servicioCompartido.codigoPlanTarifario;
    request.prepagoCode = this.servicioCompartido.codigoPlanComercial;
    request.productoServicioBeneficiario = this.servicioCompartido.idProductoServicio;
    request.razonSocial = '';
    request.direccion = '';
    request.ciudad = '';
    request.codCliente = this.servicioCompartido.codCliente;
    request.csIdPub = this.servicioCompartido.csIdPub;

    // ********************** necesarios para la recarga ************************

    request.identificadorUsuarioRequest.email = this.servicioCompartido.emailNotificacion;
    request.identificadorUsuarioRequest.tipoDocumento = this.servicioCompartido.tipoDocumento;
    request.identificadorUsuarioRequest.numeroDocumento = this.servicioCompartido.numeroDocumento;


    request.endpointURI = '/gestionrecargasrs/resources/recargas/tcpagos';
    request.channelCode = '23';
    request.msgid = request.msgid || `xxxx-${uuidv4()}`;

    request.idTransaccion = request.idTransaccion || uuidv4();


    request.idAplicacionSolicitante = null;
    //request.codigoCanal = this.servicioCompartido.canal;
    request.codigoCanal = '3';
    

    request.productoServicioPagador = this.servicioCompartido.idProductoServicio;
    request.tmCode = this.servicioCompartido.codigoPlanTarifario;
    request.prepagoCode = this.servicioCompartido.codigoPlanComercial;

    request.tmCodePagador = this.servicioCompartido.codigoPlanTarifario;
    request.prepagoCodePagador = this.servicioCompartido.codigoPlanComercial;

    request.emailNotificacion = this.servicioCompartido.emailNotificacion;
    request.nombres = '';
    request.apellidos = '';
    request.razonSocial = '';
    request.direccion = '';
    request.ciudad = '';

    request.notificacionBeneficiario.emailBeneficiario = this.servicioCompartido.emailNotificacion;
    request.notificacionBeneficiario.nombreBeneficiario = '';
    request.notificacionBeneficiario.mensaje = '';
    request.notificacionBeneficiario.nombreComprador = '';
    request.notificacionBeneficiario.flagCopiaComprador = '0';




    return request;
  }

  private getMarketActivity() {
    const flagPontis = this.seleccionData.productoSeleccionado.flagPontis;
    return (flagPontis == undefined || flagPontis == '0') ? null : '1';
  }

  getrequestComprasyPagos(indicador: any, zona: any) {
    const request = {
      userAgent: null,
      idProductoDeCompra: null,
      idCategoriaDeCompra: null,
      idCategoria: null,
      codigoCategoria: null,
      idMetodoPago: null,
      claroPuntosCliente: null,
      importePago: null,
      precioPuntos: null,
      precioMoneda: null,
      tipoValidacion: null,
      vigenciaProducto: null,
      codTipoLinea: null,
      nombreComprador: null,
      nombreBeneficiario: null,
      emailBeneficiario: null,
      mensaje: null,
      flagCopiaComprador: null,
      isPaymentEngine: null,
      flagFavorito: null,
      admin: null,
      notificacionURLImage: null,
      fechaSorteoCanje: null,
      asuntoCorreoCanje: null,
      textoNotificacionCorreoCanje: null,
      linkCondicionesSorteo: null,
      canalTemporal: null,
      marketActivity: null,
      tipoPermiso: Constantes.WPSTipoPermiso.value.administrador,
      

       notificacionBeneficiario: {
        emailBeneficiario: null,
        nombreBeneficiario: null,
        mensaje: null,
        nombreComprador: null,
        flagCopiaComprador: null
      },

      // -----------CAMPOS ADICIONALES -----------
      tipoTransaccion: null,
      codigoMoneda: null,
      idProductoServicio: null,
      nombres: null,
      apellidos: null,
      emailNotificacion: null,
      razonSocial: null,

      identificadorUsuarioRequest: {
        email: null,
        tipoDocumento: null,
        numeroDocumento: null
      },
      endpointURI: null,
      msgid: null,



      // ===== NUEVOS CAMPOS AGREGADOS =====

      idTransaccion: uuidv4(),
      channelCode: '1',
      idAplicacionSolicitante: '3',
      idSesion: this.sessionService.getSessionId(),
      email: this.servicioCompartido.emailNotificacion,
      tipoDocumento: this.servicioCompartido.tipoDocumento,
      numeroDocumento: this.servicioCompartido.numeroDocumento,
      tmCode: this.servicioCompartido.codigoPlanTarifario,
      idContrato: this.servicioCompartido.contractNumber,
      idCuenta: this.servicioCompartido.idCuenta,
      idRecibo: this.servicioCompartido.idRecibo,
      tipoLinea: this.servicioCompartido.codigoTipoLinea,
      custCode: this.servicioCompartido.custCode,
      codCliente: this.servicioCompartido.codCliente,
      origen: this.servicioCompartido.origen,
      productoServicioPagador: this.servicioCompartido.idProductoServicio,
      productoServicioBeneficiario: this.servicioCompartido.idProductoServicio,
      productoServicio: this.servicioCompartido.idProductoServicio,
      codigoCanal: this.servicioCompartido.canal,
      tipoCliente: this.servicioCompartido.tipoCliente,
      flagPivot: this.servicioCompartido.pivot,
      prepagoCode: this.servicioCompartido.codigoPlanComercial,
      prepagoCodePagador: this.servicioCompartido.codigoPlanComercial
      //this.notificacionBeneficiario.emailBeneficiario = this.servicioCompartido.emailNotificacion;
      // ===== FIN NUEVOS CAMPOS =====

    };
    request.notificacionBeneficiario.emailBeneficiario = this.servicioCompartido.emailNotificacion

    if (sessionStorage.getItem('canal') != null) {
      request.canalTemporal = sessionStorage.getItem('canal');
    } else {
      request.canalTemporal = '1';
    }

    request.admin = this.servicioCompartido.isAdmin;
    request.flagFavorito = window.sessionStorage.getItem(Constantes.flagFav);
    if (indicador == Constantes.WPSIndicadorRequest.value.indicadorOfertas) {
      if (zona != '' && zona != undefined) {
        request.idCategoria = this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra;
        request.codigoCategoria = zona;
      } else {
        request.idCategoria = this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra;
        request.codigoCategoria = this.seleccionData.categoriaSeleccionada.codCategoria;
      }
    } else if (
      indicador == Constantes.WPSIndicadorRequest.value.indicadorFavoritos
    ) {
      request.idCategoria = this.servicioCompartido.msisdn;
      request.codigoCategoria = '51' + this.servicioCompartido.msisdn;
    } else if (indicador == Constantes.WPSIndicadorRequest.value.indicadorRoaming) {
      if (this.servicioCompartido.tipoVal == Constantes.WPSTipoClic.value.clicCategoria) {
        request.tipoValidacion = this.servicioCompartido.tipoVal;
      } else if (this.servicioCompartido.tipoVal == Constantes.WPSTipoClic.value.clicPaises) {
        request.idCategoriaDeCompra = this.seleccionData.productoSeleccionado.catnId;
        request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra;
        request.idMetodoPago = this.seleccionData.metodoSeleccionada.idMetodoPago;
        request.codTipoLinea = this.seleccionData.productoSeleccionado.codTipoLinea;
        request.tipoValidacion = this.servicioCompartido.tipoVal;
        if (sessionStorage.getItem('zone_pais')) {
          request.asuntoCorreoCanje = sessionStorage.getItem('zone_pais');
        }
        if (this.tipoRoaming != '' && this.tipoRoaming != undefined) {
          request.vigenciaProducto = this.seleccionData.productoSeleccionado.vigencia;
        }
      } else {
        request.tipoValidacion = this.servicioCompartido.tipoVal;
        request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra;
      }
    } else if (
      indicador == Constantes.WPSIndicadorRequest.value.indicadorCompraTC
    ) {
      request.codigoCategoria = this.seleccionData.categoriaSeleccionada.codCategoria;
      request.idCategoriaDeCompra = this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra;
      if (this.methodsService.isFlowPortalRecargas()) {
        request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra;
        request.idMetodoPago = this.seleccionData.productoSeleccionado.idMetodoPago;

        // === Constantes locales estrictamente para Recargas + TC (no altera lógica global) ===
        const ENDPOINT_URI_REGISTRAR_RECARGA = '/gestionrecargasrs/resources/recargas/registros';
        const CHANNEL_CODE_RECARGAS = '23';
        const MSGID_PREFIX = 'probando-necesidaDany';

        // === Campos adicionales requeridos por WEF: registrarRecargaTC ===
        request.identificadorUsuarioRequest = {
          email: this.servicioCompartido.emailNotificacion,
          tipoDocumento: this.servicioCompartido.tipoDocumento,
          numeroDocumento: this.servicioCompartido.numeroDocumento
        };

        request.tipoTransaccion = '1';
        request.codigoMoneda = '1'

        request.idProductoServicio = this.servicioCompartido.idProductoServicio;
        request.nombres = '';
          request.apellidos = '';
          request.razonSocial = '';
          request.channelCode = CHANNEL_CODE_RECARGAS;
        request.endpointURI = ENDPOINT_URI_REGISTRAR_RECARGA;
        request.msgid = request.msgid || `${MSGID_PREFIX}${uuidv4()}`;
        request.tipoLinea = '1';

        //this.servicioCompartido.emailNotificacion


      } else {
        request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra + '-' +
          this.seleccionData.productoSeleccionado.idMetodoPago;
      }

      request.identificadorUsuarioRequest = {
      email: this.servicioCompartido.emailNotificacion,
      tipoDocumento: this.servicioCompartido.tipoDocumento,
      numeroDocumento: this.servicioCompartido.numeroDocumento
      };
      request.importePago = this.seleccionData.productoSeleccionado.precioMoneda;
      request.codTipoLinea = this.seleccionData.productoSeleccionado.codTipoLinea;
      if (
        this.currentLineIsInWhitelist(
          Constantes.MOTOR_PAGOS_WHITELIST_NODE_ORDER,
          Constantes.MOTOR_PAGOS_WHITELIST_NODE_NAME
        )
      ) {
        request.idMetodoPago = this.seleccionData.productoSeleccionado.idMetodoPago;
        request.nombreComprador = this.seleccionData.giftCardPersonalizationData.de;
        request.nombreBeneficiario = '';
        request.emailBeneficiario = this.seleccionData.giftCardPersonalizationData.para;
        request.mensaje = this.seleccionData.giftCardPersonalizationData.mensaje.replace(
          /\n/g,
          '\\n'
        );
        request.flagCopiaComprador = this.seleccionData
          .giftCardPersonalizationData.conCopia
          ? '1'
          : '0';
        request.isPaymentEngine = '1';
      }
    } else if (indicador == Constantes.WPSIndicadorRequest.value.indicadorOtrasCompras) {
      request.codigoCategoria = this.seleccionData.categoriaSeleccionada.codCategoria;
      request.idCategoriaDeCompra = this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra;
      request.idProductoDeCompra = this.seleccionData.productoSeleccionado.idProductoDeCompra;
      request.idMetodoPago = this.seleccionData.metodoSeleccionada.idMetodoPago;
      request.codTipoLinea = this.seleccionData.productoSeleccionado.codTipoLinea;
      request.marketActivity = this.getMarketActivity();

      if (Constantes.WPSMediosDePago.puntosClaro.codigo === this.seleccionData.metodoSeleccionada.codigo) {
        request.claroPuntosCliente = this.seleccionData.metodoSeleccionada.totalClaroPuntos;
      }

      // HLR
      // canje eventos inicio >>    campos extra
      request.notificacionURLImage = this.catHasWCM() ? this.seleccionData.categoriaSeleccionada.wcm.urlNotificacion : '';
      request.fechaSorteoCanje = this.catHasWCM() ? this.seleccionData.categoriaSeleccionada.wcm.fechaSorteo : '';
      request.asuntoCorreoCanje = this.catHasWCM() ? this.seleccionData.categoriaSeleccionada.wcm.asuntoCorreo : '';
      request.textoNotificacionCorreoCanje = this.catHasWCM() ? this.seleccionData.categoriaSeleccionada.wcm.textoNotificacion : '';
      request.linkCondicionesSorteo = this.catHasWCM() ? this.seleccionData.categoriaSeleccionada.wcm.LinkCondicionesSorteo : '';
      // canje eventos fin >> campos extra

      request.identificadorUsuarioRequest = {
      email: this.servicioCompartido.emailNotificacion,
      tipoDocumento: this.servicioCompartido.tipoDocumento,
      numeroDocumento: this.servicioCompartido.numeroDocumento
    };

    }
    //console.log("Request Antes de la compra");

    //console.log(request);
    // PARA OTROS MEDIOS DE PAGOS
    


     

    

    return request;
  }

  private catHasWCM() {
    return this.seleccionData.categoriaSeleccionada && this.seleccionData.categoriaSeleccionada.wcm;
  }

  /**
   * Construye el objeto ordenAdicionalesPago (sin auditoria ni seguridad)
   * que va stringificado dentro del request body del endpoint /iniciar.
   * Los campos sin valor conocido se setean a null.
   */
  buildOrdenAdicionalesPago(motorOrden: string, token: string): any {
    const isRecargas = this.methodsService.isFlowPortalRecargas();
    const endpointURI = isRecargas
      ? '/gestionrecargasrs/resources/recargas/tcpagos'
      : '/claro-post-pagoPaquete/resources/pagos/pagarDocumento';
    const channelCode = isRecargas ? '23' : '1';
    const codigoCanal = '3';
    //const codigoCanal = isRecargas ? '3' : this.servicioCompartido.canal;

    return {
      idTransaccion: motorOrden,
      numeroDocumento: null,
      tipoDocumento: null,
      channelCode: channelCode,
      endpointURI: endpointURI,
      msgid: `DPS01-${uuidv4()}`,
      idAplicacionSolicitante: null,
      wsIp: null,
      correo: '[email]',
      flagFavorito: 'N',
      tmCodePagador: this.servicioCompartido.codigoPlanTarifario,
      prepagoCodePagador: this.servicioCompartido.codigoPlanComercial,
      idSesion: this.sessionService.getSessionId(),
      identificadorUsuarioRequest: {
        email: '[email]',
        tipoDocumento: '[tipoDocumento]',
        numeroDocumento: '[numeroDocumento]'
      },
      numeroOrden: motorOrden,
      objeto: motorOrden,
      idCategoriaDeCompra: this.seleccionData.categoriaSeleccionada.idCategoriaDeCompra,
      idProductoDeCompra: this.seleccionData.productoSeleccionado.idProductoDeCompra,
      emailNotificacion: '[email]',
      productoServicioPagador: this.servicioCompartido.idProductoServicio,
      productoServicioBeneficiario: this.servicioCompartido.idProductoServicio,
      tmCode: this.servicioCompartido.codigoPlanTarifario,
      prepagoCode: this.servicioCompartido.codigoPlanComercial,
      codigoCanal: codigoCanal,
      idMetodoPago: this.seleccionData.metodoSeleccionada.idMetodoPago,
      nombres: '[nombres]',
      apellidos: '[apellidos]',
      razonSocial: '[razonSocial]',
      direccion: '[direccion]',
      ciudad: '[ciudad]',
      notificacionBeneficiario: {
        flagCopiaComprador: '0',
        nombreBeneficiario: '[nombres]',
        correoBeneficiario: '[email]',
        mensaje: null
      },
      numeroTransaccionMP: null,
      isPaymentEngine: null,
      codCliente: this.servicioCompartido.codCliente,
      flagPivot: this.servicioCompartido.pivot,
      csIdPub: null,
      marketActivity: null,
      numeroOrdenMotor: null
    };
  }

  /**
   * Construye el request body completo para el endpoint /iniciar
   * del API Gateway de Motor de Pagos.
   */
  buildIniciarRequest(motorOrden: string, token: string): any {
    const ordenAdicionalesPago = this.buildOrdenAdicionalesPago(motorOrden, token);
    const returnUrl = this.getMotorPagosReturnUrl();
    return {
      codigoPortal: Constantes.MOTOR_PAGOS_CODIGO_PORTAL,
      medioPago: String(this.seleccionData.metodoSeleccionada.idMetodoPago),
      montoTotal: this.formatPriceTwoDecimals(this.seleccionData.productoSeleccionado.precioMoneda),
      portalNroOrden: motorOrden,
      tipoMoneda: '604',
      tipoCompra: this.getMotorPagosTipoCompra(this.seleccionData.productoSeleccionado.catvCodCategoria),
      codOperacion: this.getMotorPagosCodOperacion(),
      tipoFlujo: this.getMotorPagosTipoFlujo(),
      customerId: this.servicioCompartido.codCliente || Constantes.EMPTY_STRING,
      tipoDocumento: this.getTipoDocumentoEncForMotorPagos(),
      nroDocumento: this.getNumeroDocumentoEncForMotorPagos(),
      ordenAdicionalesPago: JSON.stringify(ordenAdicionalesPago),
      tokenMotor: token,
      listaOpcional: returnUrl
        ? [
            { clave: 'urlRetorno', valor: returnUrl },
            { clave: 'urlPortal', valor: returnUrl }
          ]
        : null,
      detalleOrden: this.buildDetalleOrden()
    };
  }

  private buildDetalleOrden(): any[] {
    const producto = (this.seleccionData && this.seleccionData.productoSeleccionado) || {};
    return [{
      prodCodigo: String(producto.codigoProducto || producto.idProductoDeCompra || Constantes.EMPTY_STRING),
      prodDesc: producto.nombreProducto || producto.lblNombre || producto.catvTitulo || Constantes.EMPTY_STRING,
      paraAdicionales: Constantes.EMPTY_STRING,
      monto: this.formatPriceTwoDecimals(producto.precioMoneda),
      codServicio: this.servicioCompartido.msisdn || Constantes.EMPTY_STRING
    }];
  }

  private getTipoDocumentoEncForMotorPagos(): string {
    if (this.servicioCompartido.getTipoDocumentoEnc) {
      return this.servicioCompartido.getTipoDocumentoEnc();
    }
    return this.servicioCompartido.tipoDocumentoEnc
      || window.sessionStorage.getItem(Constantes.TIPO_DOCUMENTO_ENC)
      || Constantes.EMPTY_STRING;
  }

  private getNumeroDocumentoEncForMotorPagos(): string {
    if (this.servicioCompartido.getNumeroDocumentoEnc) {
      return this.servicioCompartido.getNumeroDocumentoEnc();
    }
    return this.servicioCompartido.numeroDocumentoEnc
      || window.sessionStorage.getItem(Constantes.NUMERO_DOCUMENTO_ENC)
      || Constantes.EMPTY_STRING;
  }

  private getMotorPagosReturnUrl(): string {
    if (this.go.callbackUrl && String(this.go.callbackUrl).trim() !== '') {
      return String(this.go.callbackUrl).trim();
    }
    this.go.savePortalComprasMotorPagosCallbackUrl();
    if (this.go.callbackUrl && String(this.go.callbackUrl).trim() !== '') {
      return String(this.go.callbackUrl).trim();
    }
    return window.location.origin + (window.location.pathname || '/');
  }

  private getFechaCompraMotorPagos(): string {
    const producto = (this.seleccionData && this.seleccionData.productoSeleccionado) || {};
    const medio = (this.seleccionData && this.seleccionData.metodoSeleccionada) || {};
    if (producto.fechaCompra) {
      return String(producto.fechaCompra);
    }
    if (medio.fechaCompra) {
      return String(medio.fechaCompra);
    }
    const now = new Date();
    const month = ('0' + (now.getMonth() + 1)).slice(-2);
    const day = ('0' + now.getDate()).slice(-2);
    return now.getFullYear() + '-' + month + '-' + day + ' 00:00:00.0';
  }

  private completarDatosExitoMotorPagos(motorOrden: string) {
    const producto = (this.seleccionData && this.seleccionData.productoSeleccionado) || {};
    const categoria = (this.seleccionData && this.seleccionData.categoriaSeleccionada) || {};
    const medio = (this.seleccionData && this.seleccionData.metodoSeleccionada) || {};
    const exito = this.servicioCompartidoExito;

    if (!exito.nombreProd) {
      exito.nombreProd = producto.nombreProducto || producto.lblNombre || Constantes.EMPTY_STRING;
    }
    if (!exito.nombreCat) {
      exito.nombreCat = categoria.titulo || categoria.catvTitulo || producto.catvTitulo || Constantes.EMPTY_STRING;
    }
    if (!exito.emailNotificacion) {
      exito.emailNotificacion = this.servicioCompartido.emailNotificacion || Constantes.EMPTY_STRING;
    }
    if (!exito.numeroOperacion) {
      exito.numeroOperacion = motorOrden;
    }
    if (!exito.fechaCompra) {
      exito.fechaCompra = this.getFechaCompraMotorPagos();
    }
    if (!exito.fecVigProd) {
      exito.fecVigProd = producto.fechaVigencia || Constantes.EMPTY_STRING;
    }
    if (!exito.metodoPago) {
      exito.metodoPago = medio.nombre || Constantes.EMPTY_STRING;
    }
    if (!exito.valorVenta && producto.precioMoneda != null && producto.precioMoneda !== '') {
      const total = parseFloat(String(producto.precioMoneda).replace(',', '.'));
      if (!isNaN(total)) {
        const valorVenta = Math.round((total / 1.18) * 100) / 100;
        exito.valorVenta = valorVenta.toFixed(2);
        exito.igv = (Math.round((total - valorVenta) * 100) / 100).toFixed(2);
      }
    }
  }

  getMotorPagosOperacion(PortalComprasCategoryCode?: any): string {
    if (this.isAfiliacionMotorPagos()) {
      return Constantes.MOTOR_PAGOS_OPERACION.AFILIACION;
    }
    if (this.isPagoReciboMotorPagos()) {
      return Constantes.MOTOR_PAGOS_OPERACION.RECIBO;
    }
    const categoryCode = this.getCategoriaMotorPagos(PortalComprasCategoryCode);
    if (this.methodsService.isFlowPortalRecargas()
      || categoryCode === Constantes.WPSCategoriasDeCompra.recargas) {
      return Constantes.MOTOR_PAGOS_OPERACION.RECARGA;
    }
    return Constantes.MOTOR_PAGOS_OPERACION.PAQUETE;
  }

  getMotorPagosTipoFlujo(PortalComprasCategoryCode?: any): string {
    return this.getMotorPagosOperacion(PortalComprasCategoryCode) === Constantes.MOTOR_PAGOS_OPERACION.AFILIACION
      ? Constantes.MOTOR_PAGOS_TIPO_FLUJO.AFILIACION
      : Constantes.MOTOR_PAGOS_TIPO_FLUJO.PAGO;
  }

  getMotorPagosCodOperacion(PortalComprasCategoryCode?: any): string {
    return this.getMotorPagosOperacion(PortalComprasCategoryCode) === Constantes.MOTOR_PAGOS_OPERACION.AFILIACION
      ? Constantes.MOTOR_PAGOS_COD_OPERACION.AFILIACION
      : Constantes.MOTOR_PAGOS_COD_OPERACION.PAGO;
  }

  getMotorPagosTipoCompra(PortalComprasCategoryCode: any) {
    const operacion = this.getMotorPagosOperacion(PortalComprasCategoryCode);
    if (operacion === Constantes.MOTOR_PAGOS_OPERACION.RECARGA) {
      return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['RECARGA SOLES'];
    }
    if (operacion === Constantes.MOTOR_PAGOS_OPERACION.RECIBO
      || operacion === Constantes.MOTOR_PAGOS_OPERACION.AFILIACION) {
      return Constantes.MOTOR_PAGOS_TIPOS_COMPRA.RECIBO;
    }

    const categoryCode = this.getCategoriaMotorPagos(PortalComprasCategoryCode);
    switch (categoryCode) {
      case Constantes.PC_CATEGORIAS_COMPRA.internet:
      case Constantes.WPSCategoriasDeCompra.chevere:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['PAQUETE MEGAS'];
      case Constantes.PC_CATEGORIAS_COMPRA.voz:
      case Constantes.WPSCategoriasDeCompra.vozysms:
      case Constantes.WPSCategoriasDeCompra.llamadasIlimitadas:
      case Constantes.WPSCategoriasDeCompra.minutosInternacionales:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['PAQUETE VOZ'];
      case Constantes.PC_CATEGORIAS_COMPRA.sms:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['PAQUETE SMS'];
      case Constantes.PC_CATEGORIAS_COMPRA.roaming:
      case Constantes.WPSCategoriasDeCompra.roaming_zona_claro:
      case Constantes.WPSCategoriasDeCompra.roaming_zona_extendida:
      case Constantes.WPSCategoriasDeCompra.roaming_zona_mundo:
      case Constantes.WPSCategoriasDeCompra.internetRoaming:
      case Constantes.WPSCategoriasDeCompra.coberturaInternacional:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['PAQUETE ROAMING'];
      case Constantes.PC_CATEGORIAS_COMPRA.sociales:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['REDES SOCIALES'];
      case Constantes.PC_CATEGORIAS_COMPRA.videos:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['ALQUILER PELICULAS'];
      case Constantes.PC_CATEGORIAS_COMPRA.gifCard:
      case Constantes.PC_CATEGORIAS_COMPRA.gifCard1:
      case Constantes.PC_CATEGORIAS_COMPRA.gifCard2:
      case Constantes.PC_CATEGORIAS_COMPRA.gifCard3:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA['GIFT CARD'];
      default:
        return Constantes.MOTOR_PAGOS_TIPOS_COMPRA.OTROS;
    }
  }

  private getCategoriaMotorPagos(PortalComprasCategoryCode?: any): string {
    if (PortalComprasCategoryCode != null && PortalComprasCategoryCode !== '') {
      return String(PortalComprasCategoryCode);
    }
    const producto = this.seleccionData && this.seleccionData.productoSeleccionado;
    return producto && producto.catvCodCategoria != null
      ? String(producto.catvCodCategoria)
      : Constantes.EMPTY_STRING;
  }

  private isAfiliacionMotorPagos(): boolean {
    const data = this.seleccionData || {};
    return data.esAfiliacion === true
      || data.operacionMotorPagos === Constantes.MOTOR_PAGOS_OPERACION.AFILIACION;
  }

  private isPagoReciboMotorPagos(): boolean {
    const data = this.seleccionData || {};
    return data.esPagoRecibo === true
      || data.operacionMotorPagos === Constantes.MOTOR_PAGOS_OPERACION.RECIBO;
  }

  formatPriceTwoDecimals(price: any) {
    if (price == null || price == '') {
      return Constantes.EMPTY_STRING;
    }
    return (parseFloat((Math.round(parseFloat(price) * Constantes.INTEGER_100) / Constantes.INTEGER_100).toString())
      .toFixed(Constantes.INTEGER_2)).toString();
  }

  isEventosFunc() {
    //console.log(this.seleccionData.categoriaSeleccionada.codCategoria);
    //console.log(Constantes.WPSCategoriasDeCompra);
    if (
      this.seleccionData.categoriaSeleccionada.codCategoria ==
      Constantes.WPSCategoriasDeCompra.canjeEventosSub1 ||
      this.seleccionData.categoriaSeleccionada.codCategoria ==
      Constantes.WPSCategoriasDeCompra.canjeEventosSub2 ||
      this.seleccionData.categoriaSeleccionada.codCategoria ==
      Constantes.WPSCategoriasDeCompra.canjeEventosSub3 ||
      this.seleccionData.categoriaSeleccionada.codCategoria ==
      Constantes.WPSCategoriasDeCompra.canjeEventosSub4 ||
      this.seleccionData.categoriaSeleccionada.codCategoria ==
      Constantes.WPSCategoriasDeCompra.canjeEventosSub5
    ) {
      this.esEventos = true;
      this.eventoCanje = JSON.parse(window.sessionStorage.getItem('eventoEsc'));
    }
  }

  otrasCompras(estado: boolean) {
    if (this.enProceso) {
      this.enProceso = false;
      let request = null;

      if (this.seleccionData.categoriaSeleccionada.codCategoria === Constantes.PC_CATEGORIAS_COMPRA.roaming) {
        request = this.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorRoaming, '');
      } else {
        request = this.getrequestComprasyPagos(Constantes.WPSIndicadorRequest.value.indicadorOtrasCompras, '');
      }

      request.userAgent = navigator.userAgent;
      if (this.isExpress) {
        request.flagFavorito = 'E'
        this._dataLayer.gtm_Event_compra_2('compras_express_pago_exitoso', 'express');
      }
      if (this.isDeepLink) {
        request.flagFavorito = 'D'
        this._dataLayer.gtm_Event_compra_2('compras_deeplink_pago_exitoso', 'deeplink');
      }
      console.log('request===>', request)
      console.log('getrequestComprasyPagos==>: ', request);

      this.pagarProductoCompraService.pagarProductoCompra(request).toPromise().then((res: any) => {
        this.enProceso = true;
        const idRespuesta = res.defaultServiceResponse.idRespuesta;
        // const idRespuestaDP = res.comunResponseType.MessageResponse.Header.HeaderResponse.status.type;
        //  if (parseInt(idRespuestaDP, 10) == 0) {

        if (parseInt(idRespuesta, 10) == 0) {

          //console.log('Se realizo la compra 2--------------');

          // this.requesConfirmarCompraExitosa(res.comunResponseType.MessageResponse.Body);
          this.requesConfirmarCompraExitosa(res);
          if (this.isRoamingDiario()) {
            // Constancia Roaming
            setTimeout(() => {
              this.mostrarLoading = false;
              this.router.navigateByUrl('/confirma', { skipLocationChange: true });
            }, 2000);
          } else if (this.isRoamingMensual()) {
            // Constancia Roaming
            setTimeout(() => {
              this.mostrarLoading = false;
              this.router.navigateByUrl('/confirma', { skipLocationChange: true });
            }, 2000);
          } else {
            setTimeout(() => {
              this.mostrarLoading = false;
              this.router.navigateByUrl('/confirma', { skipLocationChange: true });
            }, 2000);
          }

        } else if (idRespuesta == 17) {
          this.mostrarLoading = false;
          const data = {
            content: Constantes.WPSMensajeError.value.ROAMING_MENSAJE_PAQUETE_VIGENTE,
            mainButtonBehavior: ButtonBehavior.SimplyClose,
            title: Constantes.WPSMensajeError.value.ROAMING_TITULO_PAQUETE_VIGENTE,
            buttonMessage: 'Entendido',
            isInvertedButton: null,
            imagen: null
          };
          this.uiService.openPopup(data);

        } else if (idRespuesta == 18) {
          this.mostrarLoading = false;
          const data = {
            content: Constantes.WPSMensajeError.value.ROAMING_MENSAJE_PAQUETE_PRO,
            mainButtonBehavior: ButtonBehavior.SimplyClose,
            title: Constantes.WPSMensajeError.value.mensaje7,
            buttonMessage: 'Entendido',
            isInvertedButton: null,
            imagen: null
          };
          this.uiService.openPopup(data);
        } else {
          const defaultServiceResponseMessage = res.defaultServiceResponse.mensaje;
          if (this.seleccionData.productoSeleccionado.catvCodCategoria == Constantes.PC_CATEGORIAS_COMPRA.cambio_velocidad
            &&
            Constantes.CUSTOM_FULLVEL_DEGRAD_ERROR_MESSAGE == defaultServiceResponseMessage
          ) {
            this.mostrarPopupUps(defaultServiceResponseMessage);
          } else {
            this.abrirUps();
          }
        }


        /*  } else {
            this.abrirUps();
          }*/
      }).catch(err => {
        //console.log('error pagarProductoCompra ', err);
        this.abrirUps();
      });
    }
  }

  private isRoamingDiario() {
    return this.seleccionData.productoSeleccionado.vigencia == '1' && this.seleccionData.categoriaSeleccionada.codCategoria == '5';
  }

  private isRoamingMensual() {
    return this.seleccionData.productoSeleccionado.vigencia == '30' && this.seleccionData.categoriaSeleccionada.codCategoria == '5';
  }

  currentLineIsInWhitelist(order: number, whitelistName: string) {
    if (
      typeof this.wcmService.whitelistConfig !== 'undefined' &&
      this.wcmService.whitelistConfig &&
      this.wcmService.whitelistConfig[order] &&
      this.wcmService.whitelistConfig[order][whitelistName] &&
      this.wcmService.whitelistConfig[order][whitelistName].state ===
      Constantes.MOTOR_PAGOS_CONSTANTS.MOTORPAGOS_SWITCH_ENABLED
    ) {
      return true;
    } else {
      return false;
    }
  }

  getrequestConfirmarAdelanto(codigoProducto: any) {
    //console.log('codigoProducto : ' + codigoProducto);
    const request = {
      productId: null,
      canalTemporal: null,
      idProductoDeCompra: null,
      numeroLinea: null,
      productoServicioPagador: null,
      emailNotificacion: null,
      tmCode: null,
      prepagoCode: null,
      tmCodePagador: null,
      prepagoCodePagador: null,
      idSesion: null
    };
    if (sessionStorage.getItem('canal') != null) {
      request.canalTemporal = sessionStorage.getItem('canal');
    } else {
      request.canalTemporal = '1';
    }
    //request.productId = codigoProducto;
    request.idProductoDeCompra = codigoProducto;
    request.canalTemporal = sessionStorage.getItem('canal');
    request.numeroLinea = this.servicioCompartido.idProductoServicio;
    request.productoServicioPagador = this.servicioCompartido.idProductoServicio;
    request.emailNotificacion = this.servicioCompartido.emailNotificacion;
    request.tmCode = this.servicioCompartido.codigoPlanTarifario;
    request.prepagoCode = this.servicioCompartido.codigoPlanComercial;
    request.tmCodePagador = this.servicioCompartido.codigoPlanTarifario;
    request.prepagoCodePagador = this.servicioCompartido.codigoPlanComercial;
    request.idSesion = this.servicioCompartido.idSesion



    return request;
  }

  confirmarAdelanto(idProductoServicioAdelanto: any) {
    const requestConfirmarAdelanto = this.getrequestConfirmarAdelanto(
      idProductoServicioAdelanto
    );
    this.confirmarAdelantoService
      .confirmarAdelanto(requestConfirmarAdelanto)
      .toPromise()
      .then((response: any) => {
        try {
          if (response) {

            const idRespuesta =
              response.defaultServiceResponse.idRespuesta;
            // const idRespuestaDP =
            //   response.comunResponseType.MessageResponse.Header.HeaderResponse
            //     .status.type;
            // if (parseInt(idRespuestaDP, 10) == 0) {
            if (idRespuesta == 0) {
              const pagarProductoDeCompraResponse = response;
              this.servicioCompartidoExito.actualizarDatos(pagarProductoDeCompraResponse,
                this.seleccionData.productoSeleccionado,
                this.seleccionData.categoriaSeleccionada,
                null,
                true,
                null
              );

              this.mostrarLoading = true;
              setTimeout(() => {
                this.mostrarLoading = false;
                this.cerrarPopUp(false);
                this.router.navigateByUrl('/confirma', { skipLocationChange: true });
              }, 3000);
            } else {
              this.mostrarPopupUps(Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_TECNICO_CONTENT,
                Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_TECNICO_TITULO);
            }
            // } else {
            //   this.mostrarPopupUps(Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_TECNICO_CONTENT,
            //     Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_TECNICO_TITULO);
            // }
          }
        } catch (error) {
          this.mostrarPopupUps(Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_MOBUP_CONTENT,
            Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_MOBUP_TITULO);
        }
      })
      .catch((err) => {
        //console.log('error confirmarAdelanto ', err);
        this.mostrarPopupUps(Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_GENERICO_CONTENT,
          Constantes.WPSMensajeError.value.PRESTAME_MEGAS_EROR_GENERICO_TITULO);
      });
  }

  checkPlaceHolder() {

    if (this.placeHolder) {
      this.placeHolder = null;
      this._dataLayer.gtm_event_cargoRecibo('compras_confirmacion_pago_click', 'ingrese codigo temporal');
      return;

    } else {

      this.placeHolder = 'Ingresa código temporal';

      return;
    }

  }

  cerrarPopUp(est: any) {
    this.showPopup = est;
    if (this.shouldGoBackToCategoriesAfterClosingPopup) {
      this.shouldGoBackToCategoriesAfterClosingPopup = false;
      this.popupService.changeMessage('go_back');
    }
  }

  enviarSMSToken() {
    console.groupCollapsed('Envío SMS token');
    this.textoForm.controls.telephone.updateValueAndValidity();
    this.methodsService.enviarSMSToken(() => { });
    console.groupEnd();
    this._dataLayer.gtm_event_cargoRecibo('compras_confirmacion_pago_click', 'intentelo nuevamente');
  }

  comprarAutenticadoNoTC() {
    this.mostrarLoading = true;
    if (this.isProductPrestame) {
      this.confirmarAdelanto(this.seleccionData.productoSeleccionado.idProductoDeCompra);
    } else {
      this.comprar();
    }
  }

  validarTokenxSMS() {
    const token = this.textoForm.controls.telephone.value;
    console.groupCollapsed('confirmacionComponent > validarTokenxSMS', token);
    this.mostrarLoading = true;
    this.ets.validarTokenxSMS(token).subscribe(isTokenValid => {
      if (isTokenValid) {
        if (this.isProductPrestame) {
          this.confirmarAdelanto(this.seleccionData.productoSeleccionado.idProductoDeCompra);
        } else {
          this.comprar();
        }
      } else {
        this.textoForm.controls.telephone.setErrors({ incorrect: true });
        this.mostrarLoading = false;
      }
    });
  }
}
