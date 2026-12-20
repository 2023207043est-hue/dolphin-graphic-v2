// Pantallas del administrador para compras, caja e inventario.
(function () {
  const campo = (id, texto, tipo) => `<div class="col-sm-6 col-lg-3"><label>${texto}<input id="${id}" type="${tipo || 'text'}"${tipo === 'number' ? ' min="0" step="any"' : ''}></label></div>`;
  const lista = (id, texto, opciones) => `<div class="col-sm-6 col-lg-3"><label>${texto}<select id="${id}">${opciones.map(o => `<option>${o}</option>`).join('')}</select></label></div>`;
  const borrar = (modulo, id) => `<button class="btn dg sm" onclick="modBorrar('${modulo}',${id})">Eliminar</button>`;
  const val = id => $('#' + id).value.trim();
  const num = id => val(id) === '' ? null : +val(id);

  const M = {
    Compras: {
      url: '/api/admin/compras',
      form: () => campo('c-prov', 'Proveedor') + campo('c-mat', 'Material') + campo('c-cant', 'Cantidad', 'number') + campo('c-total', 'Total (S/)', 'number'),
      datos: () => ({ proveedor: val('c-prov'), material: val('c-mat'), cantidad: num('c-cant'), total: num('c-total') }),
      cols: ['Fecha', 'Proveedor', 'Material', 'Cantidad', 'Total', 'Acción'],
      fila: c => [c.fecha, esc(c.proveedor), esc(c.material), c.cantidad, money(c.total), borrar('Compras', c.id)]
    },
    Caja: {
      url: '/api/admin/caja/pagos',
      form: () => campo('p-ped', 'Código de pedido (PED-1)') + campo('p-monto', 'Monto (S/)', 'number') + lista('p-met', 'Método', ['Efectivo', 'Yape', 'Plin', 'Transferencia']) + lista('p-tipo', 'Tipo', ['Adelanto', 'Saldo']),
      datos: () => ({ pedido: val('p-ped'), monto: num('p-monto'), metodo: val('p-met'), tipo: val('p-tipo') }),
      cols: ['Fecha', 'Pedido', 'Monto', 'Método', 'Tipo', 'Acción'],
      fila: p => [p.fecha, esc(p.pedido), money(p.monto), esc(p.metodo), esc(p.tipo), borrar('Caja', p.id)],
      resumen: datos => `<p class="precio">Total recibido: ${money(datos.reduce((a, p) => a + Number(p.monto), 0))}</p>`
    },
    Inventario: {
      url: '/api/admin/inventario/materiales',
      form: () => campo('i-nom', 'Material') + lista('i-uni', 'Unidad', ['m2', 'm', 'planchas', 'unidades']) + campo('i-stock', 'Stock', 'number') + campo('i-min', 'Stock mínimo', 'number'),
      datos: () => ({ nombre: val('i-nom'), unidad: val('i-uni'), stock: num('i-stock'), stockMinimo: num('i-min') }),
      cols: ['Material', 'Stock', 'Mínimo', 'Estado', 'Acción'],
      fila: m => [esc(m.nombre), `${m.stock} ${esc(m.unidad)}`, m.stockMinimo, Number(m.stock) <= Number(m.stockMinimo) ? '<span class="b r">Por acabarse</span>' : '<span class="b y">Disponible</span>',
        `<button class="btn o sm" onclick="modStock(${m.id},${m.stock})">Stock</button> ${borrar('Inventario', m.id)}`]
    }
  };

  async function cargar(nombre) {
    const m = M[nombre];
    try {
      const datos = await api(m.url);
      const caja = $('#mod-lista');
      if (!caja || S.adm !== nombre) return;
      caja.innerHTML = (m.resumen ? m.resumen(datos) : '') + tb(m.cols, 'mod-filas',
        datos.map(d => `<tr>${m.fila(d).map(x => `<td>${x}</td>`).join('')}</tr>`).join('') || none(m.cols.length));
    } catch (e) { if ($('#mod-lista')) $('#mod-lista').innerHTML = `<p class="er" role="alert">El servicio de ${nombre.toLowerCase()} no responde. ${esc(e.message)}</p>`; }
  }

  Object.keys(M).forEach(nombre => {
    A[nombre] = () => {
      setTimeout(() => cargar(nombre));
      return `<div class="card"><h3>${nombre}</h3><form onsubmit="event.preventDefault();modGuardar('${nombre}')"><div class="row bs g-2">${M[nombre].form()}</div>
        <button class="btn p mt-2" type="submit">Registrar</button></form></div><div id="mod-lista" class="mt-3">Cargando…</div>`;
    };
  });

  const hacer = async (accion, mensaje) => {
    try { await accion(); toast(mensaje); render(); } catch (e) { toast(esc(e.message), 1); }
  };
  window.modGuardar = n => hacer(() => api(M[n].url, 'POST', M[n].datos()), 'Registrado');
  window.modBorrar = (n, id) => { if (confirm('¿Eliminar este registro?')) hacer(() => api(M[n].url + '/' + id, 'DELETE'), 'Eliminado'); };
  window.modStock = (id, actual) => {
    const nuevo = prompt('Nuevo stock:', actual);
    if (nuevo !== null && nuevo.trim() !== '') hacer(() => api(M.Inventario.url + '/' + id, 'PUT', { stock: +nuevo }), 'Stock actualizado');
  };
})();
