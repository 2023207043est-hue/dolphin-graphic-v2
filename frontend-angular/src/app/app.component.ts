import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionService } from './core/session.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html'
})
export class AppComponent {
  readonly session = inject(SessionService);
  private router = inject(Router);
  menuAbierto = false;
  productosAbierto = false;
  serviciosAbierto = false;

  ir(ruta: string): void {
    this.menuAbierto = false;
    this.productosAbierto = false;
    this.serviciosAbierto = false;
    void this.router.navigateByUrl(ruta);
  }

  salir(): void {
    this.session.salir();
    this.ir('/');
  }
}
