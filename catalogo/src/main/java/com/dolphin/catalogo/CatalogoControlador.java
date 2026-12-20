package com.dolphin.catalogo;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class CatalogoControlador {

    public record ProductoDto(String id, String nombre, String categoria, BigDecimal tarifa, String detalle, String imagen) {
        static ProductoDto de(Producto p) {
            return new ProductoDto(p.getId(), p.getNombre(), p.getCategoria().getNombre(), p.getTarifa(), p.getDetalle(), p.getImagen());
        }
    }

    public record GuardarProducto(String id, String nombre, String categoria, BigDecimal tarifa, String detalle, String imagen, Integer orden) {}

    private final ProductoRepositorio productos;
    private final CategoriaRepositorio categorias;

    public CatalogoControlador(ProductoRepositorio productos, CategoriaRepositorio categorias) {
        this.productos = productos;
        this.categorias = categorias;
    }

    @GetMapping("/api/catalogo/categorias")
    public List<Categoria> categorias() {
        return categorias.findAllByOrderById();
    }

    @GetMapping("/api/catalogo/productos")
    public List<ProductoDto> productos() {
        return productos.findAllByOrderByOrden().stream().map(ProductoDto::de).toList();
    }

    @GetMapping("/api/catalogo/productos/{id}")
    public ProductoDto producto(@PathVariable("id") String id) {
        return ProductoDto.de(buscar(id));
    }

    /** Solo el administrador puede crear productos. */
    @PostMapping("/api/admin/catalogo/productos")
    public ProductoDto crear(@RequestBody GuardarProducto datos) {
        validar(datos, true);
        if (productos.existsById(datos.id().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ya existe un producto con ese código");
        }
        Producto p = new Producto();
        aplicar(p, datos, true);
        return ProductoDto.de(productos.save(p));
    }

    /** Solo el administrador puede cambiar productos. */
    @PutMapping("/api/admin/catalogo/productos/{id}")
    public ProductoDto actualizar(@PathVariable("id") String id, @RequestBody GuardarProducto datos) {
        Producto p = buscar(id);
        // compatibilidad: payload antiguo {tarifa:...}
        if (datos.nombre() == null && datos.categoria() == null && datos.detalle() == null && datos.imagen() == null && datos.tarifa() != null) {
            validarTarifa(datos.tarifa());
            p.setTarifa(datos.tarifa());
            return ProductoDto.de(productos.save(p));
        }
        validar(datos, false);
        aplicar(p, datos, false);
        return ProductoDto.de(productos.save(p));
    }

    @DeleteMapping("/api/admin/catalogo/productos/{id}")
    public Map<String, Object> eliminar(@PathVariable("id") String id) {
        Producto p = buscar(id);
        productos.delete(p);
        return Map.of("ok", true);
    }

    private void aplicar(Producto p, GuardarProducto d, boolean crear) {
        if (crear) p.setId(d.id().trim());
        if (d.nombre() != null) p.setNombre(d.nombre().trim());
        if (d.categoria() != null) p.setCategoria(buscarCategoria(d.categoria()));
        if (d.tarifa() != null) { validarTarifa(d.tarifa()); p.setTarifa(d.tarifa()); }
        if (d.detalle() != null) p.setDetalle(d.detalle().trim());
        if (d.imagen() != null) p.setImagen(d.imagen().trim());
        if (d.orden() != null) p.setOrden(d.orden());
        if (p.getOrden() == null) p.setOrden(999);
        if (p.getDetalle() == null || p.getDetalle().isBlank()) p.setDetalle("{}");
    }

    private void validar(GuardarProducto d, boolean crear) {
        if (crear) {
            if (d.id() == null || !d.id().trim().matches("[A-Za-z0-9_-]{1,10}")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código no válido (usa letras/números, máx. 10)");
            }
        }
        if (d.nombre() != null && (d.nombre().trim().length() < 2 || d.nombre().trim().length() > 120)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre no válido");
        }
        if (crear && (d.nombre() == null || d.nombre().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        if (crear && (d.categoria() == null || d.categoria().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría es obligatoria");
        }
        if (d.tarifa() != null) validarTarifa(d.tarifa());
        if (d.imagen() != null && d.imagen().length() > 1_800_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La imagen es muy pesada (máx. 1.5 MB). Usa una foto más ligera.");
        }
    }

    private void validarTarifa(BigDecimal tarifa) {
        if (tarifa == null || tarifa.signum() < 0 || tarifa.compareTo(new BigDecimal("100000")) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tarifa no válida");
        }
    }

    private Categoria buscarCategoria(String nombre) {
        return categorias.findAllByOrderById().stream()
                .filter(c -> c.getNombre().equalsIgnoreCase(nombre.trim()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoría no encontrada"));
    }

    private Producto buscar(String id) {
        return productos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }
}
