# Dolphin Graphic - Versión local

## Antes de ejecutar (una sola vez)
1. PostgreSQL con la base `dolphin_graphic` (la de siempre).
2. Instalar **MySQL Community Server** (puerto 3306). Las bases de MySQL se crean solas.
3. En `ventas` y `compras`, archivo `application.properties`: cambiar `CAMBIA_CLAVE_MYSQL` por la clave de `root`.
4. En `usuarios`, `catalogo` y `caja`: la línea `spring.datasource.password` debe tener la clave de PostgreSQL.
5. En IntelliJ: SDK 17 y "Load Maven Project". H2 no se instala.

## Ejecutar (en este orden, esperando "Started" en cada uno)
| # | Clase | Puerto | Base de datos |
|---|-------|--------|---------------|
| 1 | EurekaServerApplication | 8761 | - |
| 2 | UsuariosApplication | 8081 | PostgreSQL |
| 3 | CatalogoApplication | 8082 | PostgreSQL |
| 4 | VentasApplication | 8083 | MySQL |
| 5 | ComprasApplication | 8084 | MySQL |
| 6 | CajaApplication | 8085 | PostgreSQL |
| 7 | InventarioApplication | 8086 | H2 (archivo en `data/`) |
| 8 | GatewayApplication | 8080 | - |

Abrir **http://localhost:8080** (esperar unos 30 segundos tras el último) y presionar Ctrl+F5.

Administrador: `admin@dolphin.com` / `Admin2026*`

## Qué hace cada parte
- eureka-server: directorio de los servicios.
- gateway: entrada única; contiene la página (`resources/static`).
- usuarios: registro, login y roles.
- catalogo: categorías, productos y precios.
- ventas: pedidos y cotizaciones; calcula el total en el servidor.
- compras: registro de compras a proveedores.
- caja: registro de pagos recibidos (no cobra en línea).
- inventario: stock de materiales y aviso cuando se acaban.

Compras, caja e inventario están en el panel del administrador. No se actualizan entre sí.

## Ver los datos
- MySQL Workbench: `SELECT * FROM dolphin_ventas.pedidos;` y `SELECT * FROM dolphin_compras.compras;`
- pgAdmin: `SELECT * FROM usuarios;` y `SELECT * FROM pagos;`
- H2: http://localhost:8086/h2-console con JDBC URL `jdbc:h2:file:./data/inventario`, usuario `sa`, sin clave.

## Diseño
- Bootstrap 5.3.3 incluido en el proyecto (`static/vendor`), modo nocturno.
- Colores: morado #7C3AED y azul #2563EB sobre azul noche #0B0A1F, con blanco (`static/tema.css`). El logo conserva sus colores. Letra Montserrat (necesita internet; sin él usa otra letra).
- `static/diseno.js`: inicio, ficha de producto, ingreso, contacto y pie de página.
- `static/moderno.css` y `moderno.js`: ventanas, tarjetas, vista de celular y sección "Cómo funciona".
- `static/dolphin.css`: estilos de marca. `static/img`: logo, fotos e iconos.
- Las fotos son referenciales (hechas con IA) y los neones son dibujos: cambiarlos por trabajos reales.
- El botón "Escríbenos" abre WhatsApp al 934 628 500. Comprobar que ese número sea correcto.

## Antes de compartir
Las contraseñas de PostgreSQL y MySQL están en los `application.properties`: no subirlos a un repositorio público.

## Pendiente
- Subir archivos de diseño y aprobarlos (solo se guarda el nombre del archivo).
- Manual de usuario y versión en la nube.
- Confirmar con el profesor si acepta H2 como tercera base de datos.
- Los precios son de ejemplo.
