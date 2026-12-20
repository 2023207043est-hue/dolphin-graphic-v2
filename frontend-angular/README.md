# Dolphin Graphic · Frontend Angular (opcional)

Este proyecto es una alternativa moderna al frontend estático que ya sirve el gateway en `http://localhost:8080`.
Consume **los mismos endpoints REST** a través del gateway, sin tocar la arquitectura de microservicios.

## Requisitos

- Node 20 LTS recomendado.
- Gateway corriendo en `http://localhost:8080` (Eureka + microservicios + bases de datos).

## Ejecutar

```bash
cd frontend-angular
npm install
npm start
```

Abre `http://localhost:4200`. El archivo `proxy.conf.json` redirige `/api/*` al gateway, así que no hay CORS ni URLs hardcodeadas.

## Qué incluye

- Inicio animado con presentación de la empresa, trabajos, categorías y llamadas a la acción.
- Catálogo con búsqueda, categorías y ordenamiento.
- Cotización guiada (6 pasos) con validaciones de nombre, correo, celular y datos numéricos.
- Login/registro con JWT guardado en `sessionStorage` e interceptor `Authorization: Bearer`.
- Mi cuenta con pedidos, cotizaciones, filtros, detalle y cambio de estado (admin).
- Seguimiento por código, envíos y contacto que abre WhatsApp con el mensaje listo.
- Estilos responsivos y respeto a `prefers-reduced-motion`.

## Notas

- El frontend estático del gateway sigue siendo la opción por defecto y no requiere Node.
- Los archivos multimedia se copiaron desde `gateway/src/main/resources/static/img`.
- Para compilar: `npm run build`.
