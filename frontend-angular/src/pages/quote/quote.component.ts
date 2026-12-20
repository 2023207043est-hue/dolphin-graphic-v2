import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService, mensajeError } from '../../app/core/api.service';
import { SessionService } from '../../app/core/session.service';
import { CampoProducto, NuevoPedido, Producto } from '../../app/models';

const PASOS = ['Producto', 'Configuración', 'Diseño', 'Entrega', 'Datos', 'Resumen'];
const AGENCIAS = ['Shalom', 'Olva Courier', 'Marvisur'];
const DEPARTAMENTOS = ['Lima', 'Arequipa', 'Cusco', 'Piura', 'La Libertad', 'Junín', 'Lambayeque', 'Loreto', 'Puno', 'Tacna'];
const MODALIDADES = ['Recojo en tienda', 'Envío por agencia', 'Fabricación e instalación', 'Instalación por coordinar'];
const IMG: Record<string, string> = {
  'Impresiones': 'img/impresiones.jpg',
  'Letreros y estructuras': 'img/letreros.jpg',
  'Neón LED': 'img/neon-1.svg'
};
const BORRADOR = 'dolphin-borrador-cotizacion';

interface Borrador {
  productoId: string; w: number; h: number; unidad: string; cantidad: number;
  valores: Record<string, string>; notas: string; entrega: string; agencia: string;
  direccion: string; departamento: string; provincia: string; distrito: string;
  observacionesEntrega: string; nombre: string; empresa: string; correo: string; celular: string;
}

@Component({
  selector: 'app-quote',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './quote.component.html'
})
export class QuoteComponent implements OnInit {
  private api = inject(ApiService);
  private session = inject(SessionService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly pasos = PASOS;
  readonly agencias = AGENCIAS;
  readonly departamentos = DEPARTAMENTOS;
  readonly modalidades = MODALIDADES;

  productos: Producto[] = [];
  categorias: string[] = [];
  cargando = true;
  paso = 1;
  productoId = '';
  w = 100;
  h = 50;
  unidad = 'cm';
  cantidad = 1;
  valores: Record<string, string> = {};
  notas = '';
  archivos: string[] = [];
  archivoError = '';
  entrega = 'Envío por agencia';
  agencia = 'Shalom';
  direccion = '';
  departamento = '';
  provincia = '';
  distrito = '';
  observacionesEntrega = '';
  nombre = '';
  empresa = '';
  correo = '';
  celular = '';
  errores: Record<string, string> = {};
  mensaje = '';
  enviando = false;
  codigo = '';

  ngOnInit(): void {
    this.restaurarBorrador();
    const id = this.route.snapshot.queryParamMap.get('producto');
    if (id) this.productoId = id;

    forkJoin({ cats: this.api.categorias(), prods: this.api.productos() }).subscribe(resultado => {
      this.categorias = resultado.cats.map(c => c.nombre);
      if (!this.categorias.length) {
        this.categorias = [...new Set(resultado.prods.map(p => p.categoria))];
      }
      this.productos = resultado.prods;
      this.cargando = false;
    });
  }

  get productoActual(): Producto | undefined {
    return this.productos.find(p => p.id === this.productoId);
  }

  productosDe(categoria: string): Producto[] {
    return this.productos.filter(p => p.categoria === categoria);
  }

  imagen(p: Producto): string {
    return p.config.img || IMG[p.categoria] || 'img/portada.jpg';
  }

  seleccionar(p: Producto): void {
    if (this.productoId !== p.id) {
      this.productoId = p.id;
      this.valores = {};
      this.errores = {};
    }
  }

  etiqueta(f: CampoProducto): string {
    return f[1] || '';
  }

  requerido(f: CampoProducto): boolean {
    return f[4] === 1;
  }

  opciones(f: CampoProducto): string[] {
    return Array.isArray(f[3]) ? f[3] as string[] : [];
  }

  setValor(clave: string, valor: string): void {
    this.valores[clave] = valor;
    delete this.errores['v_' + clave];
  }

  agregarArchivos(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const permitidos = ['pdf', 'png', 'jpg', 'jpeg', 'svg', 'ai', 'psd', 'cdr'];
    this.archivoError = '';
    Array.from(input.files || []).forEach(archivo => {
      const ext = archivo.name.split('.').pop()?.toLowerCase() || '';
      if (!permitidos.includes(ext)) {
        this.archivoError = `“${archivo.name}” no se admite. Usa PDF, PNG, JPG, SVG, AI, PSD o CDR.`;
      } else if (archivo.size > 20 * 1024 * 1024) {
        this.archivoError = `“${archivo.name}” supera 20 MB.`;
      } else {
        this.archivos.push(archivo.name);
      }
    });
    input.value = '';
  }

  quitarArchivo(index: number): void {
    this.archivos.splice(index, 1);
  }

  calcularArea(): number {
    const factor = this.unidad === 'm' ? 1 : this.unidad === 'in' ? 0.00064516 : 0.0001;
    return (Number(this.w) || 0) * (Number(this.h) || 0) * factor;
  }

  estimar(): number {
    const p = this.productoActual;
    if (!p || !p.tarifa) return 0;
    return this.calcularArea() * p.tarifa * (Number(this.cantidad) || 0);
  }

  envio(): number {
    if (this.entrega !== 'Envío por agencia' || !this.estimar()) return 0;
    return this.agencia === 'Olva Courier' ? 30 : this.agencia === 'Marvisur' ? 28 : 25;
  }

  dinero(n: number): string {
    return 'S/ ' + n.toFixed(2);
  }

  validar(paso: number): Record<string, string> {
    const e: Record<string, string> = {};
    const p = this.productoActual;
    if (paso === 1 && !p) {
      e['producto'] = 'Elige un producto para continuar.';
    }
    if (paso === 2 && p) {
      if (p.config.sz) {
        if (!(Number(this.w) > 0)) e['w'] = 'Ingresa un ancho mayor a 0 (solo números).';
        if (!(Number(this.h) > 0)) e['h'] = 'Ingresa un alto mayor a 0 (solo números).';
      }
      if (p.config.q && !(Number(this.cantidad) >= 1 && Number(this.cantidad) <= 5000)) {
        e['cantidad'] = 'La cantidad debe estar entre 1 y 5000 (solo números).';
      }
      (p.config.f || []).forEach(f => {
        if (this.requerido(f) && !String(this.valores[f[0]] || '').trim()) {
          e['v_' + f[0]] = 'Este dato es obligatorio.';
        }
      });
    }
    if (paso === 4) {
      if (this.entrega === 'Envío por agencia' && !this.agencia) e['agencia'] = 'Selecciona una agencia.';
      if (this.entrega !== 'Recojo en tienda') {
        if (!this.direccion.trim()) e['direccion'] = 'Indica la dirección o ubicación.';
        if (!this.departamento) e['departamento'] = 'Selecciona un departamento.';
      }
    }
    if (paso === 5) {
      if (!/^[\p{L}\p{M} .]{2,60}$/u.test(this.nombre.trim())) {
        e['nombre'] = 'Usa solo letras y espacios (mínimo 2).';
      }
      if (this.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim())) {
        e['correo'] = 'Revisa el correo (ej. nombre@correo.com).';
      }
      if (!/^\d{9}$/.test(this.celular.trim())) {
        e['celular'] = 'El celular debe tener 9 dígitos (solo números).';
      }
    }
    return e;
  }

  siguiente(): void {
    this.errores = this.validar(this.paso);
    if (Object.keys(this.errores).length) {
      this.mensaje = 'Revisa los campos marcados.';
      return;
    }
    this.mensaje = '';
    if (this.paso < 6) {
      this.paso++;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    this.enviar();
  }

  atras(): void {
    this.errores = {};
    this.mensaje = '';
    this.paso = Math.max(1, this.paso - 1);
  }

  private restaurarBorrador(): void {
    try {
      const datos = sessionStorage.getItem(BORRADOR);
      if (!datos) return;
      const b = JSON.parse(datos) as Borrador;
      this.productoId = b.productoId || '';
      this.w = b.w || 100;
      this.h = b.h || 50;
      this.unidad = b.unidad || 'cm';
      this.cantidad = b.cantidad || 1;
      this.valores = b.valores || {};
      this.notas = b.notas || '';
      this.entrega = b.entrega || 'Envío por agencia';
      this.agencia = b.agencia || 'Shalom';
      this.direccion = b.direccion || '';
      this.departamento = b.departamento || '';
      this.provincia = b.provincia || '';
      this.distrito = b.distrito || '';
      this.observacionesEntrega = b.observacionesEntrega || '';
      this.nombre = b.nombre || '';
      this.empresa = b.empresa || '';
      this.correo = b.correo || '';
      this.celular = b.celular || '';
      sessionStorage.removeItem(BORRADOR);
    } catch {
      sessionStorage.removeItem(BORRADOR);
    }
  }

  private guardarBorrador(): void {
    const b: Borrador = {
      productoId: this.productoId, w: this.w, h: this.h, unidad: this.unidad,
      cantidad: this.cantidad, valores: this.valores, notas: this.notas,
      entrega: this.entrega, agencia: this.agencia, direccion: this.direccion,
      departamento: this.departamento, provincia: this.provincia, distrito: this.distrito,
      observacionesEntrega: this.observacionesEntrega, nombre: this.nombre,
      empresa: this.empresa, correo: this.correo, celular: this.celular
    };
    sessionStorage.setItem(BORRADOR, JSON.stringify(b));
  }

  private enviar(): void {
    if (this.enviando) return;
    const p = this.productoActual;
    if (!p) {
      this.paso = 1;
      return;
    }
    if (!this.session.isLoggedIn) {
      this.guardarBorrador();
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/cotizar' } });
      return;
    }

    const opciones = (p.config.f || [])
      .filter(f => this.valores[f[0]])
      .map(f => `${f[1]}: ${this.valores[f[0]]}`)
      .join(' | ');
    const archivos = this.archivos.length ? 'Archivos indicados (no se suben todavía): ' + this.archivos.join(', ') : '';
    const datos: NuevoPedido = {
      tipo: 'COTIZACION',
      entrega: this.entrega,
      agencia: this.entrega === 'Envío por agencia' ? this.agencia : '',
      direccion: [this.direccion, this.distrito, this.provincia, this.departamento].filter(Boolean).join(', '),
      contacto: [this.nombre, this.empresa, this.correo, this.celular].filter(Boolean).join(' · '),
      observaciones: [this.notas, this.observacionesEntrega, archivos].filter(Boolean).join(' | '),
      items: [{
        productoId: p.id,
        ancho: Number(this.w) || 0,
        alto: Number(this.h) || 0,
        unidad: this.unidad,
        cantidad: p.config.q ? Number(this.cantidad) : 1,
        opciones
      }],
      nombreContacto: this.nombre.trim(),
      correoContacto: this.correo.trim(),
      celular: this.celular.trim()
    };

    this.enviando = true;
    this.api.crearPedido(datos).subscribe({
      next: pedido => {
        this.codigo = 'COT-' + pedido.id;
        this.paso = 7;
        this.enviando = false;
        this.mensaje = '';
      },
      error: error => {
        this.mensaje = mensajeError(error);
        this.enviando = false;
      }
    });
  }
}
