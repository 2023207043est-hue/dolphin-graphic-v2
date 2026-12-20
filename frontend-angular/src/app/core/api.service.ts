import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { Categoria, NuevoPedido, Pedido, Producto, Sesion, Usuario } from '../models';

interface ProductoDto {
  id: string;
  nombre: string;
  categoria: string;
  tarifa: string | number;
  detalle: string | null;
  imagen?: string | null;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/catalogo/categorias').pipe(
      catchError(() => of([]))
    );
  }

  productos(): Observable<Producto[]> {
    return this.http.get<ProductoDto[]>('/api/catalogo/productos').pipe(
      map(lista => lista.map(p => this.convertir(p))),
      catchError(() => of([]))
    );
  }

  login(correo: string, clave: string): Observable<Sesion> {
    return this.http.post<Sesion>('/api/auth/login', { correo, clave });
  }

  registro(nombre: string, correo: string, clave: string): Observable<Usuario> {
    return this.http.post<Usuario>('/api/auth/registro', { nombre, correo, clave });
  }

  crearPedido(datos: NuevoPedido): Observable<Pedido> {
    return this.http.post<Pedido>('/api/pedidos', datos);
  }

  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>('/api/pedidos/mios').pipe(catchError(() => of([])));
  }

  todosPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>('/api/admin/pedidos').pipe(catchError(() => of([])));
  }

  cambiarPedido(id: number, cambios: Partial<Pedido>): Observable<Pedido> {
    return this.http.put<Pedido>(`/api/admin/pedidos/${id}`, cambios);
  }

  cambiarTarifa(id: string, tarifa: number): Observable<unknown> {
    return this.http.put(`/api/admin/catalogo/productos/${id}`, { tarifa });
  }

  private convertir(p: ProductoDto): Producto {
    let config = {} as Producto['config'];
    try {
      config = JSON.parse(p.detalle || '{}') as Producto['config'];
    } catch {
      config = { d: p.detalle || '' };
    }
    return {
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      tarifa: Number(p.tarifa) || 0,
      detalle: p.detalle || '',
      imagen: p.imagen || undefined,
      config
    };
  }
}

export function mensajeError(error: unknown): string {
  const e = error as { error?: { mensaje?: string }; message?: string };
  return e?.error?.mensaje || e?.message || 'No se pudo completar la acción. Intenta de nuevo.';
}
