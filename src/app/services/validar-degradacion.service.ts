import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';

@Injectable({
  providedIn: 'root'
})
export class ValidarDegradacionService {

  constructor(private wefClienteService: WefClientService) { }

  public validarDegradacionResponse = {
    idRespuesta: null,
    idSesion : null,
    idTransaccional:null,
    mensaje:null,
    degradado:null,
    IdentificadorUsuarioToBeRequestType : {
      idContrato : "",
      coIdPub : "",
      csId  : "",
      contractIdPub :  ""
    }

  };

  validarDegradacionServ(callback,data) {
    const urlValidarDegradacion = environment.urlComprasyPAgosWef.validarDegradacion;
    this.wefClienteService.post(urlValidarDegradacion, data)
    .subscribe(
      response => {
        console.log(response)
        //const rptaServicio = response.comunResponseType.MessageResponse
        const rptaServicio = response
        console.log("response:", response)
        console.log("rptaServicio:", rptaServicio)

        let idRespuesta = rptaServicio.defaultServiceResponse.idRespuesta;
       
        if (idRespuesta === "0") {
          this.validarDegradacionResponse.idRespuesta = idRespuesta;
          this.validarDegradacionResponse.idSesion = rptaServicio.defaultServiceResponse.idSesion
          this.validarDegradacionResponse.idTransaccional = rptaServicio.defaultServiceResponse.idTransaccional
          this.validarDegradacionResponse.mensaje = rptaServicio.defaultServiceResponse.mensaje

          this.validarDegradacionResponse.degradado = rptaServicio.degradacion.degradado
          if(rptaServicio.degradacion.identificadorUsuarioToBeRequest){
            this.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType.idContrato = rptaServicio.degradacion.identificadorUsuarioToBeRequest.idContrato
            this.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType.coIdPub = rptaServicio.degradacion.identificadorUsuarioToBeRequest.coIdPub
            this.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType.csId = rptaServicio.degradacion.identificadorUsuarioToBeRequest.csId
            this.validarDegradacionResponse.IdentificadorUsuarioToBeRequestType.contractIdPub = rptaServicio.degradacion.identificadorUsuarioToBeRequest.contractIdPub
          }else{
            rptaServicio.degradacion.identificadorUsuarioToBeRequest=null;
          }
          callback();
        }else {
          this.validarDegradacionResponse.idSesion =
            rptaServicio.defaultServiceResponse.idSesion;
          this.validarDegradacionResponse.idTransaccional =
            rptaServicio.defaultServiceResponse.idTransaccional;
          this.validarDegradacionResponse.mensaje =
            rptaServicio.defaultServiceResponse.mensaje;
            this.validarDegradacionResponse.idRespuesta = idRespuesta  
            callback();
        }    
          

  
        },
      error => {
        //console.log('validarDegradacionService > validarDegradacion error');
        //console.log(error)
        this.validarDegradacionResponse.idRespuesta == '1'
        callback();
        }
      );

  }

}
