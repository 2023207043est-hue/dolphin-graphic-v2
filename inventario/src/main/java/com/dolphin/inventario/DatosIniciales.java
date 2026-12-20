package com.dolphin.inventario;

import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Materiales de ejemplo, solo la primera vez. */
@Component
public class DatosIniciales implements CommandLineRunner {

    private final MaterialRepositorio repositorio;

    public DatosIniciales(MaterialRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public void run(String... args) {
        if (repositorio.count() > 0) return;
        crear("Banner", "m2", 120, 30);
        crear("Lona", "m2", 80, 20);
        crear("Vinil", "m2", 15, 25);
        crear("Acrílico", "planchas", 12, 5);
        crear("Tira de neón LED", "m", 60, 20);
    }

    private void crear(String nombre, String unidad, int stock, int minimo) {
        Material m = new Material();
        m.setNombre(nombre);
        m.setUnidad(unidad);
        m.setStock(BigDecimal.valueOf(stock));
        m.setStockMinimo(BigDecimal.valueOf(minimo));
        repositorio.save(m);
    }
}
