import { Injectable } from '@angular/core';
import { uuidv4 } from 'src/app/shared/utils/uuid';
 
@Injectable({
  providedIn: 'root'
})
export class SessionService {
 
  private readonly SESSION_KEY = 'idSesion';
 
  constructor() {
    this.initSession();
  }
 
  private initSession(): void {
    let sessionId = sessionStorage.getItem(this.SESSION_KEY);
 
    if (!sessionId) {
      sessionId = this.generateSessionId();
      sessionStorage.setItem(this.SESSION_KEY, sessionId);
    }
  }
 
  public getSessionId(): string {
    return sessionStorage.getItem(this.SESSION_KEY);
  }
 
  private generateSessionId(): string {
    return uuidv4();
  }
 
  public clearSession(): void {
    sessionStorage.removeItem(this.SESSION_KEY);
  }
}