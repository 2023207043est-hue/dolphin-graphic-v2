import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../app/core/api.service';
import { Producto } from '../../app/models';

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
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalog.component.html'
})
export class CatalogComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  productos: Producto[] = [];
  categorias: string[] = ['Impresiones', 'Letreros y estructuras', 'Neón LED'];
  q = '';
  categoria = 'Todas';
  orden = 'cat';
  cargando = true;

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    this.q = params.get('q') || '';
    const cat = params.get('categoria');
    if (cat) this.categoria = cat;

    forkJoin({ cats: this.api.categorias(), prods: this.api.productos() }).subscribe(resultado => {
      if (resultado.cats.length) {
        this.categorias = ['Todas', ...resultado.cats.map(c => c.nombre)];
      }
      this.productos = resultado.prods;
      this.cargando = false;
    });
  }

  get filtrados(): Producto[] {
    const q = this.normalizar(this.q);
    const lista = this.productos.filter(p => {
      const texto = this.normalizar(`${p.nombre} ${p.categoria} ${p.config.d || ''}`);
      return (!q || texto.includes(q)) && (this.categoria === 'Todas' || p.categoria === this.categoria);
    });
    return lista.sort((a, b) => {
      if (this.orden === 'price') return a.tarifa - b.tarifa;
      if (this.orden === 'name') return a.nombre.localeCompare(b.nombre);
      return a.id.localeCompare(b.id);
    });
  }

  limpiar(): void {
    this.q = '';
    this.categoria = 'Todas';
    this.orden = 'cat';
  }

  imagen(p: Producto): string {
    return p.imagen || p.config.img || IMG_PROD[p.id] || IMG[p.categoria] || 'img/portada.jpg';
  }

  private normalizar(texto: string): string {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
}
