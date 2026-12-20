package com.dolphin.compras;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Solo el administrador (ver SeguridadConfig: /api/admin/**). */
@RestController
public class CompraControlador {

    private final CompraRepositorio repositorio;

    public CompraControlador(CompraRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping("/api/admin/compras")
    public List<Compra> listar() {
        return repositorio.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @PostMapping("/api/admin/compras")
    public Compra crear(@RequestBody Compra datos) {
        if (datos.getProveedor() == null || datos.getProveedor().isBlank()) throw new IllegalArgumentException("Escribe el proveedor.");
        if (datos.getMaterial() == null || datos.getMaterial().isBlank()) throw new IllegalArgumentException("Escribe el material.");
        if (datos.getCantidad() == null || datos.getCantidad().signum() <= 0) throw new IllegalArgumentException("La cantidad debe ser mayor que cero.");
        if (datos.getTotal() == null || datos.getTotal().signum() <= 0) throw new IllegalArgumentException("El total debe ser mayor que cero.");
        Compra nuevo = new Compra();
        nuevo.setProveedor(datos.getProveedor());
        nuevo.setMaterial(datos.getMaterial());
        nuevo.setCantidad(datos.getCantidad());
        nuevo.setTotal(datos.getTotal());
        nuevo.setFecha(LocalDate.now());
        return repositorio.save(nuevo);
    }

    @DeleteMapping("/api/admin/compras/{id}")
    public void eliminar(@PathVariable Long id) {
        repositorio.deleteById(id);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> datosNoValidos(IllegalArgumentException e) {
        return Map.of("mensaje", e.getMessage());
    }
}
