import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, mensajeError } from '../../app/core/api.service';
import { SessionService } from '../../app/core/session.service';
import { Pedido, Producto } from '../../app/models';

const ESTADOS = [
  'Solicitud recibida', 'Cotización en revisión', 'Cotización enviada', 'Pendiente de aprobación',
  'Diseño en revisión', 'Diseño aprobado', 'En fabricación', 'Control de calidad',
  'Preparado para despacho', 'Enviado', 'Entregado'
];

const ESTADOS_COT = ['Pendiente', 'Aprobada', 'Rechazada'];

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './account.component.html'
})
export class AccountComponent implements OnInit {
  readonly session = inject(SessionService);
  private api = inject(ApiService);
  readonly estados = ESTADOS;
  readonly estadosCot = ESTADOS_COT;

  admin = false;
  pedidos: Pedido[] = [];
  productos: Producto[] = [];
  seleccionado: Pedido | null = null;
  tab: 'ped' | 'cot' = 'ped';
  filtro = '';
  estado = 'Todos';
  cargando = true;
  mensaje = '';
  tarifaNueva: Record<string, number> = {};

  ngOnInit(): void {
    this.admin = !!this.session.isAdmin;
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    const fuente = this.admin ? this.api.todosPedidos() : this.api.misPedidos();
    fuente.subscribe(lista => {
      this.pedidos = lista;
      this.cargando = false;
      if (this.admin) {
        this.api.productos().subscribe(prods => {
          this.productos = prods;
          prods.forEach(p => this.tarifaNueva[p.id] = p.tarifa);
        });
      }
    });
  }

  get visibles(): Pedido[] {
    return this.pedidos.filter(p => {
      const tipoOk = this.tab === 'cot' ? p.tipo === 'COTIZACION' : p.tipo === 'PEDIDO';
      const estado = this.tab === 'cot' ? p.estadoCotizacion : p.estado;
      const texto = `${p.id} ${p.cliente} ${p.detalles.map(d => d.nombre).join(' ')}`.toLowerCase();
      return tipoOk && (!this.filtro || texto.includes(this.filtro.toLowerCase()))
        && (this.estado === 'Todos' || estado === this.estado);
    });
  }

  get totalPedidos(): number {
    return this.pedidos.filter(p => p.tipo === 'PEDIDO').length;
  }

  get totalCotizaciones(): number {
    return this.pedidos.filter(p => p.tipo === 'COTIZACION').length;
  }

  get totalEnviados(): number {
    return this.pedidos.filter(p => /Entregado|Enviado/i.test(p.estado)).length;
  }

  resumen(p: Pedido): string {
    return p.detalles.map(d => `${d.cantidad} × ${d.nombre}`).join(', ');
  }

  get estadosDisponibles(): string[] {
    return this.tab === 'cot' ? ['Todos', ...ESTADOS_COT] : ['Todos', ...ESTADOS];
  }

  iniciales(nombre: string): string {
    return nombre.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'DG';
  }

  dinero(n: number): string {
    return 'S/ ' + Number(n || 0).toFixed(2);
  }

  estadoDe(p: Pedido): string {
    return p.tipo === 'COTIZACION' ? (p.estadoCotizacion || 'Pendiente') : p.estado;
  }

  claseEstado(estado: string): string {
    if (/Pend|Cambio|revisión/i.test(estado)) return 'b y';
    if (/Rechaz/i.test(estado)) return 'b r';
    if (/Aprob|Entreg|Listo/i.test(estado)) return 'b g';
    return 'b';
  }

  ver(p: Pedido): void {
    this.seleccionado = p;
  }

  cerrar(): void {
    this.seleccionado = null;
  }

  cambiarEstado(p: Pedido, estado: string): void {
    const cambios = p.tipo === 'COTIZACION' ? { estadoCotizacion: estado } : { estado };
    this.api.cambiarPedido(p.id, cambios).subscribe({
      next: actualizado => {
        this.pedidos = this.pedidos.map(x => x.id === actualizado.id ? actualizado : x);
        if (this.seleccionado?.id === actualizado.id) this.seleccionado = actualizado;
        this.mensaje = 'Estado actualizado.';
      },
      error: e => this.mensaje = mensajeError(e)
    });
  }

  guardarTarifa(id: string): void {
    const tarifa = Number(this.tarifaNueva[id]);
    if (!(tarifa >= 0)) {
      this.mensaje = 'Tarifa no válida.';
      return;
    }
    this.api.cambiarTarifa(id, tarifa).subscribe({
      next: () => {
        this.productos = this.productos.map(p => p.id === id ? { ...p, tarifa } : p);
        this.mensaje = 'Tarifa actualizada.';
      },
      error: e => this.mensaje = mensajeError(e)
    });
  }
}
