import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { uuidv4 } from 'src/app/shared/utils/uuid';

@Injectable({
  providedIn: 'root'
})
export class MotorPagosGatewayService {

  constructor(private readonly http: HttpClient) { }

  /**
   * Invoca el endpoint /iniciar del API Gateway de Motor de Pagos.
   * Devuelve contenido HTML/iframe que se debe embeber para capturar
   * los datos de la tarjeta.
   *
   * En modo desarrollo (environment.production = false) hace GET al
   * mock JSON en assets/mocks/motorpagos/iniciar.json (siguiendo el
   * mismo patron que WefClientService).
   */
  iniciar(request: any): Observable<string> {
    if (!environment.production) {
      // Dev: GET al mock JSON { "html": "..." } y extraer el campo html
      return this.http.get<any>(environment.motorPagosApiUrl).pipe(
        map((response: any) => response.html || JSON.stringify(response))
      );
    }

    // Prod: POST al endpoint real con response type text (HTML/iframe)
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',
      'idTransaccion': uuidv4(),
      'msgId': 'DPS01-' + uuidv4(),
      'timestamp': new Date().toISOString().split('.')[0],
      'userId': sessionStorage.getItem('canal') || '1',
      'canal': sessionStorage.getItem('canal') || '1'
    });
    const body = 'jsonBody=' + encodeURIComponent(JSON.stringify(request));
    return this.http.post(environment.motorPagosApiUrl, body, {
      headers,
      responseType: 'text'
    });
  }

  /**
   * Consulta el resultado del pago en el callback del API Gateway.
   * El body es el mismo request de cierre guardado antes de abrir el iframe
   * (registrarFinTXMotorPagos). En el host del portal la ruta relativa
   * resuelve a http://<host>:8082/api/motorpagos/callback/pago.
   */
  callbackPago(request: any): Observable<any> {
    if (!environment.production) {
      return this.http.get<any>(environment.motorPagosCallbackUrl);
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',
      'idTransaccion': uuidv4(),
      'msgId': 'DPS01-' + uuidv4(),
      'timestamp': new Date().toISOString().split('.')[0],
      'userId': sessionStorage.getItem('canal') || '1',
      'canal': sessionStorage.getItem('canal') || '1'
    });
    const body = 'jsonBody=' + encodeURIComponent(JSON.stringify(request));
    return this.http.post(environment.motorPagosCallbackUrl, body, { headers });
  }
}
