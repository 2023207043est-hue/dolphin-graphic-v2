import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, mensajeError } from '../../app/core/api.service';
import { SessionService } from '../../app/core/session.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  private api = inject(ApiService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  modo: 'login' | 'registro' = 'login';
  nombre = '';
  correo = '';
  clave = '';
  repetir = '';
  error = '';
  cargando = false;
  returnUrl = '/cuenta';

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/cuenta';
  }

  cambiar(modo: 'login' | 'registro'): void {
    this.modo = modo;
    this.error = '';
  }

  private validar(): boolean {
    if (this.modo === 'registro') {
      if (!/^[\p{L}\p{M} .]{2,80}$/u.test(this.nombre.trim())) {
        this.error = 'El nombre debe tener solo letras y espacios (mínimo 2).';
        return false;
      }
      if (this.clave.length < 8) {
        this.error = 'La contraseña debe tener al menos 8 caracteres.';
        return false;
      }
      if (this.clave !== this.repetir) {
        this.error = 'Las contraseñas no coinciden.';
        return false;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim())) {
      this.error = 'Ingresa un correo válido.';
      return false;
    }
    if (!this.clave) {
      this.error = 'Ingresa tu contraseña.';
      return false;
    }
    return true;
  }

  enviar(): void {
    this.error = '';
    if (!this.validar()) return;
    this.cargando = true;

    if (this.modo === 'login') {
      this.api.login(this.correo.trim(), this.clave).subscribe({
        next: sesion => this.finalizar(sesion.token, sesion.usuario),
        error: e => { this.error = mensajeError(e); this.cargando = false; }
      });
      return;
    }

    this.api.registro(this.nombre.trim(), this.correo.trim(), this.clave).subscribe({
      next: () => {
        this.api.login(this.correo.trim(), this.clave).subscribe({
          next: sesion => {
            this.error = '';
            this.finalizar(sesion.token, sesion.usuario);
          },
          error: e => { this.error = mensajeError(e); this.cargando = false; }
        });
      },
      error: e => { this.error = mensajeError(e); this.cargando = false; }
    });
  }

  private finalizar(token: string, usuario: { nombre: string; correo: string; rol?: string }): void {
    this.session.entrar({ token, usuario });
    this.cargando = false;
    const destino = usuario.rol === 'ADMIN' && this.returnUrl === '/cuenta' ? '/admin' : this.returnUrl;
    void this.router.navigateByUrl(destino);
  }
}
