# Dolphin Graphic · versión mejorada

Mantiene la arquitectura del proyecto del curso: **Gateway :8080 → microservicios Spring Boot + Eureka**, con MySQL y PostgreSQL.

## Cambios principales

### Frontend (gateway, opción por defecto)
- Pantalla de inicio renovada: logo animado, presentación de la empresa, texto grande con degradado animado y tarjetas de trabajos reales.
- Se eliminó la sensación de “barra deslizante horizontal”: ahora hay una SPA con secciones, tarjetas y transiciones suaves.
- Imágenes y elementos importantes se animan al pasar el cursor o al seleccionarlos.
- `prefers-reduced-motion` desactiva animaciones y desplazamientos suaves.
- Menú: `Inicio | Productos ▾ | Servicios ▾ | Contacto | Mi cuenta` + CTA **Cotizar ahora**.
  - Productos incluye la categoría **Neón LED** (ya no está en el menú principal).
  - Servicios agrupa **Cotizar / Envíos / Seguimiento**.
- Catálogo con búsqueda normalizada (sin importar tildes), categorías y ordenamiento.
- Cotización guiada en 6 pasos, con resumen en vivo y validaciones.
- Envíos y cotización visualmente dinámicos; Mi cuenta con métricas, tabs y detalle de pedidos.
- Conexión real con `/api/*` mediante `conexion.js`: JWT, catálogo, pedidos, cotizaciones y panel admin.

### Validaciones
- Nombre: solo letras y espacios, 2–80 caracteres (también en `usuarios` con `@Pattern`).
- Correo: formato válido (`@Email` en backend y regex en frontend).
- Celular: exactamente 9 dígitos numéricos.
- Ancho/alto/cantidad: solo valores numéricos, mayores que 0 y dentro de límites.
- El backend `ventas` valida además `nombreContacto`, `correoContacto` y `celular` antes de guardar.

### Bases de datos
- PostgreSQL: `localhost:5432`, usuario `postgres`, contraseña `root` (`usuarios`, `catalogo`, `caja`).
- MySQL: `localhost:3307`, usuario `root`, contraseña `root` (`compras`, `ventas`).
- `inventario` se mantuvo con H2, como en el proyecto original.

### Frontend Angular opcional
- Carpeta `frontend-angular/`: versión Angular standalone que consume las mismas APIs por proxy.
- Incluye interceptor JWT, guards, rutas, catálogo, cotización, login/registro, cuenta, seguimiento, envíos y contacto.
- No reemplaza al frontend estático del gateway; es una alternativa para ejecutar en `:4200`.

## Cómo ejecutar en IntelliJ IDEA

1. Crea la base PostgreSQL `dolphin_graphic` (script `base-de-datos/crear_base.sql`). Las bases MySQL se crean solas con `createDatabaseIfNotExist`.
2. Inicia `eureka-server` (`:8761`).
3. Inicia `gateway` (`:8080`) y los microservicios `usuarios`, `catalogo`, `compras`, `ventas`, `caja`, `inventario`.
4. Abre `http://localhost:8080`.

## Angular (opcional)

```bash
cd frontend-angular
npm install
npm start
```

Abre `http://localhost:4200`. El proxy envía `/api/*` al gateway en `:8080`.
