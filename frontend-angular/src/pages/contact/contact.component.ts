import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.component.html'
})
export class ContactComponent {
  nombre = '';
  telefono = '';
  correo = '';
  mensaje = '';
  error = '';
  enviado = false;

  enviar(): void {
    this.error = '';
    this.enviado = false;
    if (!/^[\p{L}\p{M} .]{2,60}$/u.test(this.nombre.trim())) {
      this.error = 'El nombre debe tener solo letras y espacios (mínimo 2).';
      return;
    }
    if (!this.telefono && !this.correo) {
      this.error = 'Indica un celular o un correo para contactarte.';
      return;
    }
    if (this.telefono && !/^\d{9}$/.test(this.telefono.trim())) {
      this.error = 'El celular debe tener 9 dígitos (solo números).';
      return;
    }
    if (this.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim())) {
      this.error = 'El correo no es válido.';
      return;
    }
    if (this.mensaje.trim().length < 5) {
      this.error = 'Cuéntanos qué necesitas (mínimo 5 caracteres).';
      return;
    }
    const texto = `Hola Dolphin Graphic 👋\n\nNombre: ${this.nombre.trim()}\nCelular: ${this.telefono || '-'}\nCorreo: ${this.correo || '-'}\n\nConsulta: ${this.mensaje.trim()}`;
    window.open('https://wa.me/51969104757?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    this.enviado = true;
    this.mensaje = '';
  }

  soloDigitos(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, 9);
    this.telefono = input.value;
  }
}
