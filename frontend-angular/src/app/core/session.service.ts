import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Sesion, Usuario } from '../models';

const CLAVE = 'dolphin-sesion-angular';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private tokenSubject = new BehaviorSubject<string | null>(this.leer().token);
  readonly token$ = this.tokenSubject.asObservable();

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get user(): Usuario | null {
    return this.leer().usuario;
  }

  get isLoggedIn(): boolean {
    return !!this.token && !!this.user;
  }

  get isAdmin(): boolean {
    return this.user?.rol === 'ADMIN';
  }

  entrar(sesion: Sesion): void {
    sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
    this.tokenSubject.next(sesion.token);
  }

  salir(): void {
    sessionStorage.removeItem(CLAVE);
    this.tokenSubject.next(null);
  }

  private leer(): { token: string | null; usuario: Usuario | null } {
    try {
      const datos = JSON.parse(sessionStorage.getItem(CLAVE) || '{}') as Partial<Sesion>;
      return {
        token: typeof datos.token === 'string' ? datos.token : null,
        usuario: datos.usuario ?? null
      };
    } catch {
      return { token: null, usuario: null };
    }
  }
}
