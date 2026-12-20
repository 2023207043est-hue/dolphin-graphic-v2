import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-shipping',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './shipping.component.html'
})
export class ShippingComponent {
  readonly opciones = [
    ['🏪', 'Recojo en tienda', 'Gratis', 'Recoge en Jr. Grau 721, La Esperanza (Trujillo).', 'pill g'],
    ['🚚', 'Envío por agencia', 'A nivel nacional', 'Enviamos por Shalom, Olva o Marvisur.', 'pill y'],
    ['🛠️', 'Fabricación + instalación', 'En Trujillo', 'Letreros y estructuras instalados en tu local.', 'pill m'],
    ['📍', 'Instalación coordinada', 'Según proyecto', 'Puntos acordados para proyectos especiales.', 'pill']
  ];

  readonly pasos = [
    ['1', 'Confirmas', 'Apruebas tu cotización.'],
    ['2', 'Fabricamos', 'Producimos tu pieza con el acabado elegido.'],
    ['3', 'Protegemos', 'Empacamos seguro para que llegue perfecto.'],
    ['4', 'Recibes', 'Recojo en tienda o envío por agencia.']
  ];
}
