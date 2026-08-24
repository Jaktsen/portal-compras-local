import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalObjectService {

  public callbackUrl: any;

  constructor() { }
  public getWindow(): Window {
    return window;
  }

  get nativeWindow(){
    return this.getWindow();
  }
  public getWindowLocationHref() {
    return this.getWindow().location.href;
  }
  public goToLink(url: string) {
    window.open(url, '_blank');
  }

  public deshabilitarRetrocederNavegador() {
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href);
    };
  }

  public getObject(name): any {
    return this.getWindow()[name];
  }

  public sessionStorageSave(label, value) {
    window.sessionStorage.setItem(label, value);
  }
  public sessionStorageRetrieve(label) {
    return window.sessionStorage.getItem(label);
  }


  public savePortalComprasMotorPagosCallbackUrl() {
    const origin = window.location.origin || '';
    let path = window.location.pathname || '/';
    const hashBang = path.indexOf('!');
    if (hashBang >= 0) {
      path = path.substring(0, hashBang);
    }
    path = path.replace(/\/index\.html$/i, '/');
    if (path.indexOf('/comprasclaro') === -1) {
      path = '/comprasclaro/';
    }
    path = path.replace(/\/callback-pago\/?$/i, '/');
    if (path.charAt(path.length - 1) !== '/') {
      path = path + '/';
    }
    // Motor Pagos hace base + '#/callback-pago?nroOrden&token&codigo&mensaje'.
    // Si mandamos /callback-pago en el path, el hash queda duplicado y se pierde el query.
    this.callbackUrl = origin + path;
  }

  public reloadUrl(url) {
    window.location.replace(url);
  }

}
