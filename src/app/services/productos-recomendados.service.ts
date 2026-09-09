import { Injectable } from '@angular/core';
import { WefClientService } from '../core/http/wef-client.service';
import { ServicioCompartidoService } from './../core/services/servicio-compartido.service';
import { environment } from 'src/environments/environment';
import { Constantes } from './constants';
import { RecomendadoRequest } from '../shared/components/recomendadosRequest';
import { MethodsService } from 'src/app/services/methods.service';
import { WcmService } from '../services/wcm.service';
import { BehaviorSubject, Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class ProductosRecomendadosService {
  public showRecommendedStatus$ = new BehaviorSubject<boolean>(true);
  // public readonly showRecommendedStatus$ = this.showRecommendedStatus.asObservable();

  public obtenerRecomendadosResponse: any = {
    idRespuesta: null,
    listaProductosCompra: [],
    errorService: false
  };

  constructor(private wcs: WefClientService,
              private servicioCompartido: ServicioCompartidoService,
              private methodsService: MethodsService,
              private wcmService: WcmService) { }

  getProductosRecomendados(requestRecomendado: RecomendadoRequest, callback) {

    // requestRecomendado.contractNumber = sessionStorage.getItem('contractNumber') || '';
    
    let listaProductosRecomendado = [];
    this.obtenerRecomendadosResponse.listaProductosCompra = [];
    const urlObtenerPaquetesSugeridos = environment.urlComprasyPAgosWef.obtenerPaquetesSugeridos;
    this.wcs.post(urlObtenerPaquetesSugeridos, requestRecomendado).subscribe(
      response => {
        try {
          const idRespuesta = response.defaultServiceResponse.idRespuesta;
          this.obtenerRecomendadosResponse.idRespuesta = idRespuesta;
          console.log('[PortalRecargas][obtenerRecomendados.response]', {
            idRespuesta,
            cantidad: response.listaProductosDeCompra && (Array.isArray(response.listaProductosDeCompra) ? response.listaProductosDeCompra.length : 1),
            tipoLinea: this.servicioCompartido.tipoLinea
          });
          if (Number(idRespuesta) === 0) {
              const listProductoRecom = response.listaProductosDeCompra;
              if (listProductoRecom != undefined) {
                listaProductosRecomendado = this.methodsService.converToArray(listProductoRecom);
                this.applyWhitelist(listaProductosRecomendado, 1, 'prestame',
                    'catvCodCategoria', Constantes.WPSCategoriasDeCompra.prestameMegas);
                this.obtenerRecomendadosResponse.listaProductosCompra = listaProductosRecomendado;
              }
          } else {
            console.log('obtenerRecomendadosResponse idRespuestaDP diferente de 0');
            console.log('ERROR en Servicio obtenerRecomendadosResponse');
          }
 
          callback();
        } catch (error) {
          console.groupCollapsed('Error procesando respuesta obtenerRecomendadosResponse');
          console.error(error);
          this.obtenerRecomendadosResponse.idRespuesta = null;
          this.obtenerRecomendadosResponse.listaProductosCompra = [];
          console.groupEnd();
          callback();

        }
      },
      error => {
        console.log('Error obtenerRecomendadosResponse', error);
        this.obtenerRecomendadosResponse.errorService= true
        callback();
      }
    );

  }

  applyWhitelist(arrayToFilter, whitelistConfigOrder, whitelistConfigName, filteringField, filteringExpectedValue) {
    if ((typeof this.wcmService.whitelistConfig  !== 'undefined')
    && this.wcmService.whitelistConfig
    && this.wcmService.whitelistConfig[whitelistConfigOrder]
    && this.wcmService.whitelistConfig[whitelistConfigOrder][whitelistConfigName]
    && this.wcmService.whitelistConfig[whitelistConfigOrder][whitelistConfigName].allowedNumbers.length > 0
    && this.wcmService.whitelistConfig[whitelistConfigOrder][whitelistConfigName].state === '1') {
        const nroAutenticadoIndexInWhitelistArray
            = this.wcmService.whitelistConfig[whitelistConfigOrder][whitelistConfigName]
            .allowedNumbers.indexOf(this.servicioCompartido.msisdn);
        if (nroAutenticadoIndexInWhitelistArray == -1) {
            const arrayToFilterLength = arrayToFilter.length;
            for (let i = arrayToFilterLength - 1; i >= 0; i--) {
                    if (arrayToFilter[i][filteringField] === filteringExpectedValue) {
                        arrayToFilter.splice(i, 1);

                    }
            }
        }
  }
    return;
  }

  get actualShowRecommended$():Observable<boolean>{
    return this.showRecommendedStatus$.asObservable();
  }

  setActualShowRecommended$(showStatus:boolean): void {
    Promise.resolve().then(()=>{this.showRecommendedStatus$.next(showStatus)});
    console.log('status del showww desde el service', showStatus);
  }

}
