package com.dolphin.caja;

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
public class PagoControlador {

    private final PagoRepositorio repositorio;

    public PagoControlador(PagoRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping("/api/admin/caja/pagos")
    public List<Pago> listar() {
        return repositorio.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @PostMapping("/api/admin/caja/pagos")
    public Pago crear(@RequestBody Pago datos) {
        if (datos.getPedido() == null || datos.getPedido().isBlank()) throw new IllegalArgumentException("Escribe el código del pedido.");
        if (datos.getMonto() == null || datos.getMonto().signum() <= 0) throw new IllegalArgumentException("El monto debe ser mayor que cero.");
        if (datos.getMetodo() == null || datos.getMetodo().isBlank()) throw new IllegalArgumentException("Elige el método de pago.");
        if (datos.getTipo() == null || datos.getTipo().isBlank()) throw new IllegalArgumentException("Elige adelanto o saldo.");
        Pago nuevo = new Pago();
        nuevo.setPedido(datos.getPedido());
        nuevo.setMonto(datos.getMonto());
        nuevo.setMetodo(datos.getMetodo());
        nuevo.setTipo(datos.getTipo());
        nuevo.setFecha(LocalDate.now());
        return repositorio.save(nuevo);
    }

    @DeleteMapping("/api/admin/caja/pagos/{id}")
    public void eliminar(@PathVariable Long id) {
        repositorio.deleteById(id);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> datosNoValidos(IllegalArgumentException e) {
        return Map.of("mensaje", e.getMessage());
    }
}
