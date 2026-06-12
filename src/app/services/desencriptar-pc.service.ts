import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { WefClientService } from '../core/http/wef-client.service';

@Injectable({
  providedIn: 'root'
})
export class DesencriptarPcService {

  constructor(private readonly wefClientService: WefClientService) {}

  desencriptarPC(listnum: string, cn: string, callback: (num: string | null) => void) {
    const url = `${environment.urlComprasyPAgosWef.desencriptarPC}?listnum=${encodeURIComponent(listnum)}&cn=${cn}`;
    this.wefClientService.get(url).subscribe(
      (response: any) => {
        let num: string | null = null;
        if (response && response.textoDecrypt) {
          const partes = response.textoDecrypt.split('|');
          if (partes.length >= 2) {
            num = partes[1].substring(2);
          }
        }
        callback(num);
      },
      () => {
        callback(null);
      }
    );
  }
}
