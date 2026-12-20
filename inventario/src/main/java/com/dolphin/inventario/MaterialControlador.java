package com.dolphin.inventario;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Solo el administrador (ver SeguridadConfig: /api/admin/**). */
@RestController
public class MaterialControlador {

    private final MaterialRepositorio repositorio;

    public MaterialControlador(MaterialRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping("/api/admin/inventario/materiales")
    public List<Material> listar() {
        return repositorio.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @PostMapping("/api/admin/inventario/materiales")
    public Material crear(@RequestBody Material datos) {
        if (datos.getNombre() == null || datos.getNombre().isBlank()) throw new IllegalArgumentException("Escribe el nombre del material.");
        if (datos.getUnidad() == null || datos.getUnidad().isBlank()) throw new IllegalArgumentException("Escribe la unidad.");
        if (datos.getStock() == null || datos.getStock().signum() < 0) throw new IllegalArgumentException("El stock no puede ser negativo.");
        if (datos.getStockMinimo() == null || datos.getStockMinimo().signum() < 0) throw new IllegalArgumentException("El stock mínimo no puede ser negativo.");
        Material nuevo = new Material();
        nuevo.setNombre(datos.getNombre());
        nuevo.setUnidad(datos.getUnidad());
        nuevo.setStock(datos.getStock());
        nuevo.setStockMinimo(datos.getStockMinimo());
        return repositorio.save(nuevo);
    }

    @PutMapping("/api/admin/inventario/materiales/{id}")
    public Material cambiarStock(@PathVariable Long id, @RequestBody Material datos) {
        if (datos.getStock() == null || datos.getStock().signum() < 0) throw new IllegalArgumentException("El stock no puede ser negativo.");
        Material material = repositorio.findById(id).orElseThrow(() -> new IllegalArgumentException("Material no encontrado."));
        material.setStock(datos.getStock());
        return repositorio.save(material);
    }

    @DeleteMapping("/api/admin/inventario/materiales/{id}")
    public void eliminar(@PathVariable Long id) {
        repositorio.deleteById(id);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> datosNoValidos(IllegalArgumentException e) {
        return Map.of("mensaje", e.getMessage());
    }
}
