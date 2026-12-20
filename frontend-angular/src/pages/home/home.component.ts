import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../app/core/api.service';
import { Categoria, Producto } from '../../app/models';

const CATS: Categoria[] = [
  { id: 1, nombre: 'Impresiones', icono: '🖨️', descripcion: 'Banner, lona, vinil, lino blanco y microperforado.' },
  { id: 2, nombre: 'Letreros y estructuras', icono: '🏗️', descripcion: 'Bastidores metálicos, cajones iluminados y proyectos especiales.' },
  { id: 3, nombre: 'Neón LED', icono: '💡', descripcion: 'Neón sobre acrílico, bastidor, caja protectora y cajas luminosas.' }
];

const IMG: Record<string, string> = {
  'Impresiones': 'img/impresiones.jpg',
  'Letreros y estructuras': 'img/letreros.jpg',
  'Neón LED': 'img/neon-1.svg'
};

const IMG_PROD: Record<string, string> = {
  a1: 'img/impresiones.jpg', a2: 'img/carteles.jpg', a3: 'img/vehicular.jpg',
  a4: 'img/fachada.jpg', a5: 'img/portada.jpg', a6: 'img/impresiones.jpg',
  b: 'img/letreros.jpg', c: 'img/carteles.jpg', d: 'img/fachada.jpg',
  e1: 'img/neon-1.svg', e2: 'img/neon-2.svg', e3: 'img/neon-3.svg',
  e4: 'img/neon-4.svg', e5: 'img/neon-5.svg', e6: 'img/neon-6.svg'
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);
  categorias: Categoria[] = CATS;
  productos: Producto[] = [];
  cargando = true;

  readonly trabajos = [
    { titulo: 'Letrero luminoso', imagen: 'img/letreros.jpg', texto: 'Ilumina tu marca', categoria: 'Letreros y estructuras' },
    { titulo: 'Branding vehicular', imagen: 'img/vehicular.jpg', texto: 'Tu marca en movimiento', categoria: 'Impresiones' },
    { titulo: 'Gigantografía', imagen: 'img/impresiones.jpg', texto: 'Gran formato que vende', categoria: 'Impresiones' },
    { titulo: 'Roll screen', imagen: 'img/carteles.jpg', texto: 'Presencia profesional', categoria: 'Impresiones' }
  ];

  readonly ventajas = [
    ['🎯', 'A medida', 'Diseños personalizados que se adaptan a tu marca y a tu espacio.'],
    ['💬', 'Acompañamiento real', 'Te asesoramos por WhatsApp desde la idea hasta la instalación.'],
    ['⚡', 'Rápido y claro', 'Cotiza en línea, confirma y sigue tu pedido en cada etapa.'],
    ['🚚', 'Llegamos a ti', 'Recojo en Trujillo o envíos coordinados a todo el Perú.']
  ];

  readonly pasos = [
    ['Elige', 'Explora el catálogo y selecciona lo que tu negocio necesita.'],
    ['Personaliza', 'Define medida, material y el mensaje que quieres transmitir.'],
    ['Cotiza y confirma', 'Recibe tu cotización y confirma cuando estés listo.'],
    ['Recibe', 'Fabricamos, te avisamos y lo recoges o te lo enviamos.']
  ];

  ngOnInit(): void {
    forkJoin({ cats: this.api.categorias(), prods: this.api.productos() }).subscribe(resultado => {
      if (resultado.cats.length) {
        this.categorias = resultado.cats.map(c => ({
          ...c,
          icono: c.icono || this.icono(c.nombre),
          descripcion: c.descripcion || ''
        }));
      }
      this.productos = resultado.prods.slice(0, 6);
      this.cargando = false;
    });
  }

  icono(nombre: string): string {
    return nombre.startsWith('Imp') ? '🖨️' : nombre.startsWith('Let') ? '🏗️' : '💡';
  }

  imagen(nombre: string): string {
    return IMG[nombre] || 'img/portada.jpg';
  }

  imagenProducto(p: Producto): string {
    return p.imagen || p.config.img || IMG_PROD[p.id] || IMG[p.categoria] || 'img/portada.jpg';
  }
}
