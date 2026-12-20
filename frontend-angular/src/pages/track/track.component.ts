import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../app/core/api.service';
import { SessionService } from '../../app/core/session.service';
import { Pedido } from '../../app/models';

const ESTADOS = [
  'Solicitud recibida', 'Cotización en revisión', 'Cotización enviada', 'Pendiente de aprobación',
  'Diseño en revisión', 'Diseño aprobado', 'En fabricación', 'Control de calidad',
  'Preparado para despacho', 'Enviado', 'Entregado'
];

@Component({
  selector: 'app-track',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './track.component.html'
})
export class TrackComponent implements OnInit {
  readonly session = inject(SessionService);
  private api = inject(ApiService);
  readonly estados = ESTADOS;

  pedidos: Pedido[] = [];
  codigo = '';
  cargando = true;
  mensaje = '';

  ngOnInit(): void {
    if (!this.session.isLoggedIn) {
      this.cargando = false;
      return;
    }
    this.api.misPedidos().subscribe(lista => {
      this.pedidos = lista;
      this.cargando = false;
    });
  }

  get encontrado(): Pedido | null {
    const q = this.normalizar(this.codigo);
    if (!q) return null;
    return this.pedidos.find(p => this.normalizar(`${p.id} COT-${p.id} PED-${p.id}`).includes(q)) || null;
  }

  indice(estado: string): number {
    return ESTADOS.indexOf(estado);
  }

  resumen(p: Pedido): string {
    return p.detalles.map(d => `${d.cantidad} × ${d.nombre}`).join(', ');
  }

  dinero(n: number): string {
    return 'S/ ' + Number(n || 0).toFixed(2);
  }

  private normalizar(texto: string): string {
    return texto.toLowerCase().trim();
  }
}
