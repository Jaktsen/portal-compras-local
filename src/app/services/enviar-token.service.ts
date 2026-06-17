import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';
import { map } from 'rxjs/operators';
import { of } from 'rxjs';
import { ServicioCompartidoService } from '../core/services/servicio-compartido.service';


@Injectable({
  providedIn: 'root'
})
export class EnviarTokenService {

  constructor(private readonly wcs: WefClientService, private readonly servicioCompartidoService: ServicioCompartidoService) { }

  enviarTokenxSMS(request: any) {
    return this.wcs.post(environment.urlComprasyPAgosWef.enviarTokenxSMS, request);
  }

  validarTokenxSMS(token: string) {
    const request = {
      codigoSecreto: token,
      tipoDocumento: this.servicioCompartidoService.tipoDocumento,
      numeroDocumento: this.servicioCompartidoService.numeroDocumento
    };

    return this.wcs
        .post(environment.urlComprasyPAgosWef.validarTokenIngresado, request)
        .pipe(
          map((response) => {
            console.log('Servicio EnviarTokenService -> validarTokenxSMS ');
            const idRespuesta = response.defaultServiceResponse.idRespuesta;
            return Number(idRespuesta) === 0 && idRespuesta != null;
          }),
          catchError((error) => {
            console.error('Error Servicio EnviarTokenService -> validarTokenxSMS ', error);
            return of(false);
          })
        );
  }
}
