export interface Usuario {
  id?: number;
  nombre: string;
  correo: string;
  rol?: 'ADMIN' | 'CLIENTE' | string;
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export interface Categoria {
  id: number;
  nombre: string;
  icono?: string;
  descripcion?: string;
}

export interface CampoProducto {
  0: string;
  1: string;
  2: string;
  3?: unknown;
  4?: number;
}

export interface ConfigProducto {
  d?: string;
  e?: string;
  sz?: number;
  q?: number;
  cot?: number;
  conf?: number;
  img?: string;
  nota?: string;
  f?: CampoProducto[];
}

export interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  tarifa: number;
  detalle: string;
  imagen?: string;
  config: ConfigProducto;
}

export interface DetallePedido {
  id?: number;
  nombre: string;
  cantidad: number;
  ancho?: number | null;
  alto?: number | null;
  unidad?: string | null;
  opciones?: string | null;
  subtotal?: number;
}

export interface Pedido {
  id: number;
  tipo: 'PEDIDO' | 'COTIZACION' | string;
  cliente: string;
  correo: string;
  fecha: string;
  estado: string;
  estadoCotizacion: string | null;
  entrega: string | null;
  direccion: string | null;
  contacto: string | null;
  observaciones: string | null;
  agencia: string | null;
  guia: string | null;
  total: number;
  detalles: DetallePedido[];
}

export interface ItemPedido {
  productoId: string;
  ancho: number;
  alto: number;
  unidad: string;
  cantidad: number;
  opciones: string;
}

export interface NuevoPedido {
  tipo: 'PEDIDO' | 'COTIZACION';
  entrega: string;
  agencia: string;
  direccion: string;
  contacto: string;
  observaciones: string;
  items: ItemPedido[];
  nombreContacto: string;
  correoContacto: string;
  celular: string;
}
