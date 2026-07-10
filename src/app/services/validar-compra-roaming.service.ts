import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';
import { Constantes } from './constants';
import { ServicioCompartidoService } from './../core/services/servicio-compartido.service';
@Injectable({
  providedIn: 'root'
})
export class ValidarCompraRoamingService {

  constructor(private wcs: WefClientService,
    private servicioCompartido: ServicioCompartidoService) { }



  public validarRoamingResponse: any = {
    idRespuesta: null,
    mensaje: null,
    errorService: false
  };



  public validarRoamingActivoResponse: any = {
    idRespuesta: null,
    listServiciosAdicionales: [],
    status: false
  };




  validarProductodeCompraRoaming(parmRoaming: any, callback) {

    console.log("parmRoaming =>", parmRoaming);

    if (parmRoaming.tipoVal == Constantes.WPSTipoClic.value.clicMensual || parmRoaming.tipoVal == Constantes.WPSTipoClic.value.clicDiario) {
      parmRoaming.tipoVal = Constantes.WPSTipoClic.value.clicPaises;
    }
    const urlValidarProductoCompra = environment.urlComprasyPAgosWef.validarProductoCompra;
    const requestValRoaing = this.getrequestValidarRoaming(parmRoaming);
    this.wcs.post(urlValidarProductoCompra, requestValRoaing).subscribe(
      response => {
        console.log('Response validarProductodeCompraRoaming: ' + JSON.stringify(response));
        const idRespuesta = response.defaultServiceResponse.idRespuesta;
        this.validarRoamingResponse.idRespuesta = idRespuesta;
        this.validarRoamingResponse.mensaje = response.defaultServiceResponse.mensaje;
        callback();
      },
      error => {
        console.log('Error validarProductodeCompraRoaming', error);
        this.validarRoamingResponse.errorService = true
        callback();
      }
    );
  }


  getrequestValidarRoaming(parmRoaming: any) {
    const request = {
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

      // campos adicionales

      idProductoServicio: null,
      email: null,
      tipoDocumento: null,
      numeroDocumento: null,
      tipoLinea: null,
      tipoCliente: null,
      idCuenta: null,
      idRecibo: null,
      flagPivot: null,
      idSesion: null,
      tipoPermiso: null
    };

    request.admin = this.servicioCompartido.isAdmin;
    request.flagFavorito = window.sessionStorage.getItem(Constantes.flagFav);


    if (parmRoaming.tipoVal == Constantes.WPSTipoClic.value.clicCategoria) {
      request.tipoValidacion = parmRoaming.tipoVal;
    } else if (parmRoaming.tipoVal == Constantes.WPSTipoClic.value.clicPaises) {
      request.idCategoriaDeCompra = parmRoaming.zone_code;
      request.tipoValidacion = parmRoaming.tipoVal;
      if (parmRoaming.tipoRoming != '' && parmRoaming.tipoRoming != undefined) {
        request.vigenciaProducto = parmRoaming.vigenciaProducto;
      }
    } else {
      request.tipoValidacion = parmRoaming.tipoVal;
      request.idProductoDeCompra = parmRoaming.idProductoDeCompra;
    }

    request.idProductoServicio = parmRoaming.idProductoServicio;
    request.email = parmRoaming.email;
    request.tipoDocumento = parmRoaming.tipoDocumento;
    request.numeroDocumento = parmRoaming.numeroDocumento;
    request.tipoLinea = parmRoaming.tipoLinea;
    request.tipoCliente = parmRoaming.tipoCliente;
    request.idCuenta = parmRoaming.idCuenta;
    request.idRecibo = parmRoaming.idRecibo;
    request.flagPivot = parmRoaming.flagPivot;
    request.idSesion = parmRoaming.idSesion;
    request.tipoPermiso = parmRoaming.tipoPermiso;
    return request;
  }

  validarRoamingActivo(parmRoaming, callback) {
    const urlValidarRoaming = environment.urlComprasyPAgosWef.validarRoaming;

    const flagPivotConst=this.servicioCompartido.isONE ? '1' : '0';
    // let request;

    const request = {

      email: parmRoaming.idProductoServicio,
      tipoDocumento: parmRoaming.tipoDocumento,
      numeroDocumento: parmRoaming.numeroDocumento,
      msisdn: this.servicioCompartido.msisdn,
      tipoLinea: parmRoaming.tipoLinea,
      tipoCliente: parmRoaming.tipoCliente,
      flagPivot: flagPivotConst,
      idProductoServicio: this.servicioCompartido.msisdn

    };
    
    this.wcs.post(urlValidarRoaming, request).subscribe(
      response => {
        console.log('Response urlValidarRoaming: ' + JSON.stringify(response));
        const idRespuesta = response.defaultServiceResponse.idRespuesta;
        this.validarRoamingActivoResponse.idRespuesta = idRespuesta;
        if (Number(idRespuesta) === 0) {
          console.log('validarRoamingActivo idRespuesta 0');
          const listServiciosAdicionales = response.listado[0];

          this.validarRoamingActivoResponse.listServiciosAdicionales = listServiciosAdicionales;
          this.validarRoamingActivoResponse.status = listServiciosAdicionales.status;
        } else {
          console.log('validarRoamingActivo idRespuesta diferente de 0');
          console.log('ERROR en Servicio validarRoamingActivo');
        }
        callback();
      },
      error => {
        console.log('Error validarRoamingActivo', error);
        callback();
      }
    );
  }

}
