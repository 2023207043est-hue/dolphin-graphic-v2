// Conecta el diseño del prototipo con los microservicios (a través del gateway).
(function () {
  const SESION = 'dolphin-sesion';
  let token = null, pendiente = null;

  async function api(url, metodo, datos) {
    const o = { method: metodo || 'GET', headers: {} };
    if (datos) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(datos); }
    if (token) o.headers.Authorization = 'Bearer ' + token;
    const r = await fetch(url, o);
    const cuerpo = await r.json().catch(() => ({}));
    if (r.status === 401 && token) { cerrar(); throw new Error('Tu sesión venció. Vuelve a ingresar.'); }
    if (!r.ok) throw new Error(cuerpo.mensaje || 'No se pudo completar (error ' + r.status + '). Espera unos segundos e intenta de nuevo.');
    return cuerpo;
  }
  const fallo = e => toast(esc(e.message), 1);
  window.api = api; // lo usa modulos.js

  function guardar() {
    try { token ? sessionStorage.setItem(SESION, JSON.stringify({ token, user: S.user })) : sessionStorage.removeItem(SESION); } catch (e) {}
  }
  function cerrar() {
    token = null; pendiente = null; S.user = null; O.length = 0; S.cart = [];
    S.q = { step: 1, err: {}, d: dq() };
    S.lt = 'in'; guardar(); go('login');
  }

  const icono = c => `<img class="ico" alt="" src="/img/iconos/${c.startsWith('Imp') ? 'impresiones' : c.startsWith('Let') ? 'letreros' : 'neon'}.svg">`;

  // ---------- Catálogo (público) ----------
  async function cargarCatalogo() {
    const [cats, prods] = await Promise.all([api('/api/catalogo/categorias'), api('/api/catalogo/productos')]);
    if (cats.length) CATS.splice(0, CATS.length, ...cats.map(c => [
      c.nombre, icono(c.nombre), c.descripcion || '', IMG[c.nombre] || '/img/portada.jpg'
    ]));
    if (!prods.length) return;
    P.splice(0, P.length, ...prods.map(p => {
      let extra = {};
      try { extra = JSON.parse(p.detalle || '{}'); } catch (e) { extra = { d: p.detalle || '' }; }
      const img = p.imagen || extra.img || (typeof IMG_PROD !== 'undefined' && IMG_PROD[p.id]) || IMG[p.categoria] || '/img/portada.jpg';
      return {
        ...extra,
        id: p.id,
        n: p.nombre,
        c: p.categoria,
        r: Number(p.tarifa) || 0,
        e: extra.e || icono(p.categoria),
        img: img,
        imgs: (extra.imgs && extra.imgs.length) ? extra.imgs : ((typeof IMG_PROD_ALT !== 'undefined' && IMG_PROD_ALT[p.id]) || [img]),
        f: Array.isArray(extra.f) ? extra.f : []
      };
    }));
  }

  // ---------- Pedidos ----------
  function aVista(p) {
    const cot = p.tipo === 'COTIZACION';
    return {
      dbId: p.id, id: (cot ? 'COT-' : 'PED-') + p.id, type: cot ? 'cot' : 'ped',
      p: p.detalles.map(d => d.cantidad + ' × ' + d.nombre).join(', '),
      cl: S.user.role === 'admin' ? p.cliente + ' (' + p.correo + ')' : S.user.name,
      date: p.fecha, amt: Number(p.total), st: p.estado, qs: p.estadoCotizacion, ds: 'Pendiente de diseño',
      ag: p.agencia || '', guia: p.guia || '', rev: [], extra: p
    };
  }
  async function cargarPedidos() {
    if (!S.user) return;
    const lista = await api(S.user.role === 'admin' ? '/api/admin/pedidos' : '/api/pedidos/mios');
    O.splice(0, O.length, ...lista.map(aVista));
  }
  const refrescar = () => cargarPedidos().then(() => render()).catch(fallo);

  // ---------- Sesión ----------
  async function entrar(u, t) {
    token = t;
    S.user = { role: u.rol === 'ADMIN' ? 'admin' : 'client', name: u.nombre, mail: u.correo };
    guardar();
    try { await cargarPedidos(); } catch (e) { fallo(e); }
    const destino = pendiente; pendiente = null;
    if (destino && S.user.role === 'client') go(destino); else acct();
  }

  V.login = () => `<div class="login-shell reveal">
    <div class="login-art">
      <span class="kicker">✨ Dolphin Graphic</span>
      <h2 style="margin:8px 0 10px;font-size:clamp(28px,4vw,44px);line-height:1.05">Diseñamos lo que tu marca <span class="grad">imagina</span>.</h2>
      <p class="mu" style="max-width:520px">Accede para cotizar, seguir tus pedidos y gestionar tus proyectos de diseño gráfico en un solo lugar.</p>
      <div class="login-collage mt">
        <div class="lc big"><img src="/img/impresiones.jpg" alt="Impresiones"></div>
        <div class="lc"><img src="/img/letreros.jpg" alt="Letreros"></div>
        <div class="lc"><img src="/img/vehicular.jpg" alt="Branding vehicular"></div>
        <div class="lc"><img src="/img/carteles.jpg" alt="Carteles"></div>
      </div>
      <div class="row mt" style="gap:10px"><span class="pill">🎨 Diseño a medida</span><span class="pill m">⚡ Cotiza en minutos</span><span class="pill">📦 Seguimiento real</span></div>
    </div>
    <div class="card login-card">
      <p class="kicker">Mi cuenta</p>
      <h2 style="margin-top:0">${S.lt === 'in' ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h2>
      <p class="mu">${S.lt === 'in' ? 'Accede para ver tus cotizaciones y pedidos.' : 'Regístrate para guardar tus solicitudes y seguir tus pedidos.'}</p>
      <div class="row" style="margin:14px 0"><button class="btn sm ${S.lt === 'in' ? 'p' : 'o'}" onclick="S.lt='in';render()">Iniciar sesión</button><button class="btn sm ${S.lt === 'reg' ? 'p' : 'o'}" onclick="S.lt='reg';render()">Registrarme</button></div>
      ${pendiente ? '<p><span class="b y">Falta un paso</span> Ingresa a tu cuenta para terminar. No pierdes lo que elegiste.</p>' : ''}
      <form onsubmit="event.preventDefault();${S.lt === 'in' ? 'doLogin()' : 'doReg()'}">
      ${S.lt === 'reg' ? '<label>Nombre completo<input id="ln" maxlength="60" required oninput="this.value=this.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü ]/g,\'\')"></label>' : ''}
      <label>Correo<input id="le" type="email" autocomplete="username" required placeholder="tucorreo@ejemplo.com"></label>
      <label>Contraseña${S.lt === 'reg' ? ' (mínimo 8 caracteres)' : ''}<input id="lp" type="password" autocomplete="current-password" required placeholder="Tu contraseña"></label>
      ${S.lt === 'reg' ? '<label>Repetir contraseña<input id="lp2" type="password" autocomplete="new-password" required></label>' : ''}
      <p class="er" id="ler" role="alert"></p>
      <button class="btn p" type="submit" style="width:100%;justify-content:center">${S.lt === 'in' ? 'Ingresar' : 'Crear cuenta'}</button></form>
    </div>
  </div>`;

  window.doLogin = async () => {
    try {
      const r = await api('/api/auth/login', 'POST', { correo: $('#le').value.trim(), clave: $('#lp').value });
      await entrar(r.usuario, r.token);
    } catch (e) { if ($('#ler')) $('#ler').textContent = e.message; }
  };
  window.doReg = async () => {
    const nombre = $('#ln').value.trim(), correo = $('#le').value.trim(), clave = $('#lp').value;
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,60}$/.test(nombre)) return $('#ler').textContent = 'El nombre debe tener solo letras y espacios (mínimo 2).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return $('#ler').textContent = 'Ingresa un correo válido.';
    if (clave.length < 8) return $('#ler').textContent = 'La contraseña debe tener al menos 8 caracteres.';
    if (clave !== $('#lp2').value) return $('#ler').textContent = 'Las contraseñas no coinciden.';
    try {
      await api('/api/auth/registro', 'POST', { nombre, correo, clave });
      const r = await api('/api/auth/login', 'POST', { correo, clave });
      toast('Cuenta creada');
      await entrar(r.usuario, r.token);
    } catch (e) { if ($('#ler')) $('#ler').textContent = e.message; }
  };
  window.logout = () => { cerrar(); go('home'); };

  // Para confirmar un pedido hay que tener sesión
  const irOriginal = window.go;
  window.go = (v, a) => {
    if (v === 'checkout' && !S.user) { pendiente = 'checkout'; v = 'login'; }
    irOriginal(v, a);
    if (S.user && ['client', 'admin', 'track'].includes(v)) refrescar();
  };

  // ---------- Carrito ----------
  const carrito = V.cart;
  V.cart = () => carrito().replace(' (demo)', '').replace('Datos de demostración', 'Precio referencial');
  V.checkout = () => `<h1>Confirmar pedido</h1><div class="card">
    <p><b>${S.cart.length} producto(s) · Total referencial: ${money(S.cart.reduce((a, i) => a + est(i), 0))}</b></p>
    <p class="mu">No se realiza ningún cobro en línea. El pedido queda registrado para que el equipo lo revise.</p>
    <button class="btn p" onclick="placeOrder()">Confirmar pedido</button>
    <button class="btn o" onclick="go('cart')">Volver al carrito</button></div>`;

  let enviando = false;
  async function enviar(datos, alTerminar) {
    if (enviando) return;
    enviando = true;
    try {
      const p = await api('/api/pedidos', 'POST', datos);
      S.done = (p.tipo === 'COTIZACION' ? 'COT-' : 'PED-') + p.id;
      S.doneTipo = p.tipo;
      alTerminar();
      await cargarPedidos().catch(() => {});
      go('qdone');
    } catch (e) { fallo(e); } finally { enviando = false; }
  }

  window.placeOrder = () => {
    if (!S.user) return go('checkout');
    if (!S.cart.length) return go('cart');
    enviar({ tipo: 'PEDIDO', items: S.cart.map(i => ({ productoId: i.prod, ancho: i.w, alto: i.h, unidad: i.u, cantidad: i.qty })) },
      () => { S.cart = []; });
  };

  V.qdone = () => {
    const cot = S.doneTipo === 'COTIZACION';
    return `<div class="card"><h1>${cot ? 'Cotización enviada' : 'Pedido registrado'}</h1>
      <p>Tu código es <b style="color:var(--c)">${esc(S.done)}</b></p>
      <div class="row"><button class="btn p" onclick="S.tab='${cot ? 'cot' : 'ped'}';acct()">Ver en mi cuenta</button>
      <button class="btn o" onclick="go('home')">Volver al inicio</button></div></div>`;
  };

  // ---------- Cotización ----------
  const siguiente = window.next;
  window.next = () => {
    const q = S.q;
    if (q.step < 6) return siguiente();
    if (!S.user) { pendiente = 'quote'; return go('login'); }
    const d = q.d, p = pf(d.prod);
    if (!p) { q.step = 1; return render(); }
    const opciones = p.f.filter(g => d.v[g[0]]).map(g => g[1] + ': ' + d.v[g[0]]).join(' | ');
    const archivos = d.files.map(f => f.n).join(', ');
    enviar({
      tipo: 'COTIZACION', entrega: d.mod, agencia: d.ag,
      direccion: [d.dir, d.dist, d.prov, d.dep].filter(Boolean).join(', '),
      contacto: [d.name, d.co, d.mail, d.tel].filter(Boolean).join(' · '),
      nombreContacto: d.name,
      correoContacto: d.mail,
      celular: d.tel,
      observaciones: [d.obs, d.eobs, archivos && 'Archivos indicados (no se suben todavía): ' + archivos].filter(Boolean).join(' | '),
      items: [{ productoId: p.id, ancho: d.w, alto: d.h, unidad: d.u, cantidad: p.q ? +d.qty : 1, opciones }]
    }, () => { S.q = { step: 1, err: {}, d: dq() }; S.fe = ''; });
  };
  const resumen = window.sumHtml;
  window.sumHtml = () => resumen().replace('Importes de demostración', 'Importes referenciales').replaceAll(' (demo)', '').replace('(tarifa demo)', '(referencial)');

  // ---------- Panel del cliente, detalle y seguimiento ----------
  const panel = V.client;
  V.client = () => panel()
    .replace(/<input id="p([ctd])"/g, '<input disabled id="p$1"')
    .replace(/<button class="btn p" onclick="toast\('Perfil guardado[^>]*>Guardar<\/button>/, '');

  const datosExtra = o => {
    const x = o.extra;
    return `<ul>${x.detalles.map(d => `<li>${d.cantidad} × ${esc(d.nombre)}${d.ancho ? ` · ${d.ancho}×${d.alto} ${esc(d.unidad)}` : ''}${d.opciones ? `<br><span class="mu">${esc(d.opciones)}</span>` : ''}</li>`).join('')}</ul>
      ${x.entrega ? `<p>Entrega: ${esc(x.entrega)} ${esc(o.ag)}<br><span class="mu">${esc(x.direccion)}</span></p>` : ''}
      ${x.contacto ? `<p>Contacto: ${esc(x.contacto)}</p>` : ''}
      ${x.observaciones ? `<p class="mu">${esc(x.observaciones)}</p>` : ''}`;
  };
  V.order = () => {
    const o = O.find(x => x.id === S.arg);
    if (!o) return '<div class="card">No se encontró el registro.</div>';
    return `<button class="btn o sm" onclick="go('client')">← Mi panel</button><div class="card" style="margin-top:12px">
      <h2 style="margin:0">${o.id}</h2><p>${o.date} · ${bd(o.type === 'cot' ? o.qs : o.st)} · ${mo(o.amt)}</p>
      ${o.type === 'ped' ? prog(o.st) : ''}${datosExtra(o)}</div>`;
  };
  V.track = () => S.user
    ? `<h1>Seguimiento de pedidos</h1><div class="card"><label>Código de pedido<input id="tc" value="${esc(S.tc || '')}" placeholder="Ej.: PED-1"></label><button class="btn p" onclick="S.tc=$('#tc').value.trim();render()">Consultar</button></div>${S.tc ? trk() : ''}`
    : `<h1>Seguimiento de pedidos</h1><div class="card">Para ver el estado de tus pedidos, <button class="btn p sm" onclick="go('login')">inicia sesión</button></div>`;
  window.trk = () => {
    const o = O.find(x => x.id.toLowerCase() === S.tc.toLowerCase());
    if (!o) return `<div class="card" style="margin-top:12px"><p class="er" role="alert">No encontramos “${esc(S.tc)}” en tus registros.</p></div>`;
    return `<div class="card" style="margin-top:12px"><h3>${o.id} · ${esc(o.p)}</h3>${prog(o.st)}<p>Estado: ${bd(o.st)}</p>${o.ag ? `<p>Transportista: ${esc(o.ag)}${o.guia ? ' · Guía: ' + esc(o.guia) : ''}</p>` : ''}</div>`;
  };

  // ---------- Administrador ----------
  V.admin = () => {
    const T = ['Dashboard', 'Pedidos', 'Cotizaciones', 'Clientes', 'Catálogo', 'Tarifas', 'Producción', 'Envíos', 'Reportes', 'Compras', 'Caja', 'Inventario'];
    if (!T.includes(S.adm)) S.adm = 'Dashboard';
    return `<h1>Panel administrativo</h1><div class="adm"><aside>${T.map(t => `<button class="btn ${S.adm === t ? 'p' : 'o'} sm" onclick="S.adm='${t}';render()">${t}</button>`).join('')}<button class="btn dg sm" onclick="logout()">Salir</button></aside><section>${A[S.adm]()}</section></div>`;
  };
  const tablero = A.Dashboard;
  A.Dashboard = () => tablero().replace('<span class="b y">Datos de demostración</span>', '');
  A.Clientes = () => tb(['Cliente', 'Registros'], 'cn', [...new Set(O.map(o => o.cl))].map(c => `<tr><td>${esc(c)}</td><td>${O.filter(o => o.cl === c).length}</td></tr>`).join('') || none(2));
  A.Diseños = () => '';

  window.om = id => {
    const o = O.find(x => x.id === id), c = o.type === 'cot';
    modal(`<h3>${o.id}</h3><p>${esc(o.cl)}</p>${datosExtra(o)}
      <label>Estado<select id="ms">${(c ? ['Pendiente', 'Aprobada', 'Rechazada'] : ST).map(s => `<option ${s === (c ? o.qs : o.st) ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>Importe (S/)<input id="ma" type="number" min="0" value="${o.amt}"></label>
      <button class="btn p" onclick="saveO('${o.id}')">Guardar cambios</button>`);
  };
  async function cambiar(id, cambios) {
    try {
      await api('/api/admin/pedidos/' + O.find(x => x.id === id).dbId, 'PUT', cambios);
      await cargarPedidos();
      cm(); render(); toast('Registro actualizado');
    } catch (e) { fallo(e); }
  }
  window.saveO = id => {
    const o = O.find(x => x.id === id), v = $('#ms').value;
    cambiar(id, { [o.type === 'cot' ? 'estadoCotizacion' : 'estado']: v, total: +$('#ma').value });
  };
  window.adv = id => cambiar(id, { estado: ST[ST.indexOf(O.find(x => x.id === id).st) + 1] });
  window.ent = id => cambiar(id, { estado: 'Entregado' });
  window.desp = id => {
    modal(`<h3>Despachar ${id}</h3><label>Número de guía (opcional)<input id="ng" maxlength="40"></label><button class="btn p" onclick="despachar('${id}')">Marcar como enviado</button>`);
  };
  window.despachar = id => cambiar(id, { estado: 'Enviado', guia: $('#ng').value.trim() });

    window.editP = id => editProd(id);

  window.editProd = id => {
    const p = id ? pf(id) : { id:'', n:'', c:(CATS[0]||[])[0]||'Impresiones', r:0, d:'', img:'', imgs:[], sz:1, q:1, cot:0, conf:0, e:'', f:[] };
    const cats = CATS.map(c => `<option value="${esc(c[0])}" ${c[0]===p.c?'selected':''}>${esc(c[0])}</option>`).join('');
    const img = (typeof pimg==='function' ? pimg(p) : (p.img||'/img/portada.jpg'));
    modal(`<div style="max-width:760px">
      <p class="kicker">${id?'Editar producto':'Nuevo producto'}</p>
      <h3 style="margin-top:0">${id?esc(p.n):'Agregar producto al catálogo'}</h3>
      <div class="field-grid">
        <label>Código / ID <input id="p_id" value="${esc(p.id||'')}" ${id?'disabled':''} placeholder="ej: a12" maxlength="10"><span class="help">Letras/números, sin espacios.</span></label>
        <label>Categoría <select id="p_cat">${cats}</select></label>
        <label>Nombre <input id="p_nom" value="${esc(p.n||'')}" maxlength="120" placeholder="Nombre del producto"></label>
        <label>Tarifa S/ por m² (0 = a cotizar) <input id="p_tar" type="number" min="0" step="0.01" value="${Number(p.r||0)}"></label>
      </div>
      <label>Descripción <textarea id="p_desc" rows="2" placeholder="Describe el producto">${esc(p.d||'')}</textarea></label>
      <div class="field-grid">
        <label style="margin:0">Imagen del producto
          <div id="dropZone" class="dropzone">
            <input id="p_file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="display:none">
            <img id="p_prev" src="${esc(img)}" alt="Vista previa" style="width:100%;height:180px;object-fit:cover;border-radius:14px;display:block;margin-bottom:10px;background:#141414">
            <div style="font-weight:800">Arrastra una imagen aquí</div>
            <div class="mu" style="font-size:12px">o haz clic para seleccionar (JPG/PNG/WEBP/SVG). Se optimiza automáticamente.</div>
            <button type="button" class="btn o sm mt" id="p_pick">Elegir imagen</button>
            <button type="button" class="btn o sm mt" id="p_clearimg">Quitar imagen</button>
          </div>
        </label>
        <div>
          <label>O pega una URL/ruta de imagen <input id="p_imgurl" value="${esc((p.img && String(p.img).startsWith('data:')) ? '' : (p.img||''))}" placeholder="/img/mi-foto.jpg o https://..."></label>
          <p class="help">Recomendado: arrastrar una foto. Para archivos grandes, usa una imagen liviana.</p>
          <div class="mini mt"><span>💡</span><span class="mu" style="font-size:12px">La imagen se mostrará en el catálogo y en el detalle del producto.</span></div>
        </div>
      </div>
      <input type="hidden" id="p_imgdata" value="${esc((p.img && String(p.img).startsWith('data:')) ? p.img : '')}">
      <div class="row mt" style="justify-content:flex-end">
        <button class="btn o" onclick="cm()">Cancelar</button>
        <button class="btn p" onclick="guardarProducto('${esc(id||'')}')">${id?'Guardar cambios':'Crear producto'}</button>
      </div>
    </div>`);
    setupDropProducto();
  };

  function setupDropProducto(){
    const dz = document.getElementById('dropZone');
    const file = document.getElementById('p_file');
    const pick = document.getElementById('p_pick');
    const prev = document.getElementById('p_prev');
    const data = document.getElementById('p_imgdata');
    const url = document.getElementById('p_imgurl');
    const clear = document.getElementById('p_clearimg');
    if(!dz || !file) return;
    const setPreview = (src) => { if(prev) prev.src = src || '/img/portada.jpg'; };
    const handleFile = async (f) => {
      if(!f || !/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) { toast('Usa una imagen JPG, PNG, WEBP o SVG.',1); return; }
      if(f.type === 'image/svg+xml'){
        const txt = await f.text();
        const d = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(txt);
        data.value = d; setPreview(d); toast('Imagen SVG cargada');
        return;
      }
      const img = new Image();
      const reader = new FileReader();
      reader.onload = e => {
        img.onload = () => {
          const max = 1200;
          let w = img.width, h = img.height;
          const scale = Math.min(1, max / Math.max(w,h));
          w = Math.round(w*scale); h = Math.round(h*scale);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#111'; ctx.fillRect(0,0,w,h);
          ctx.drawImage(img,0,0,w,h);
          let out = c.toDataURL('image/jpeg', 0.82);
          if (out.length > 1600000) out = c.toDataURL('image/jpeg', 0.72);
          if (out.length > 1600000) out = c.toDataURL('image/jpeg', 0.6);
          data.value = out; setPreview(out); toast('Imagen lista');
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(f);
    };
    pick && pick.addEventListener('click', (e)=>{ e.preventDefault(); file.click(); });
    dz.addEventListener('click', (e)=>{ if(e.target && (e.target.id==='p_pick'||e.target.id==='p_clearimg')) return; file.click(); });
    file.addEventListener('change', e=> handleFile(e.target.files && e.target.files[0]));
    ['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev, e=>{ e.preventDefault(); dz.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev, e=>{ e.preventDefault(); dz.classList.remove('drag'); }));
    dz.addEventListener('drop', e=>{ const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; handleFile(f); });
    clear && clear.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); data.value=''; if(url) url.value=''; setPreview('/img/portada.jpg'); });
    url && url.addEventListener('input', ()=>{ if(url.value.trim()) { data.value=''; setPreview(url.value.trim()); } });
  }

  window.guardarProducto = async (id) => {
    try {
      const isNew = !id;
      const pid = (document.getElementById('p_id')?.value || '').trim();
      const nombre = (document.getElementById('p_nom')?.value || '').trim();
      const categoria = (document.getElementById('p_cat')?.value || '').trim();
      const tarifa = Number(document.getElementById('p_tar')?.value || 0);
      const descripcion = (document.getElementById('p_desc')?.value || '').trim();
      const imgData = (document.getElementById('p_imgdata')?.value || '').trim();
      const imgUrl = (document.getElementById('p_imgurl')?.value || '').trim();
      const imagen = imgData || imgUrl || '';
      if (isNew && !/^[A-Za-z0-9_-]{1,10}$/.test(pid)) return toast('Código inválido (letras/números, máx 10).', 1);
      if (!nombre) return toast('Escribe el nombre del producto.', 1);
      if (!categoria) return toast('Selecciona una categoría.', 1);
      if (!(tarifa >= 0)) return toast('Tarifa inválida.', 1);

      const actual = id ? pf(id) : null;
      const detalleObj = {
        d: descripcion,
        e: (actual && actual.e) || (categoria==='Neón LED'?'💡':(categoria==='Letreros y estructuras'?'🪧':'🖨️')),
        sz: actual ? actual.sz : 1,
        q: actual ? actual.q : 1,
        cot: actual ? actual.cot : (tarifa>0?0:1),
        conf: actual ? actual.conf : 0,
        f: actual && Array.isArray(actual.f) ? actual.f : [['uso','Aplicación o uso','t']]
      };
      const payload = { nombre, categoria, tarifa, detalle: JSON.stringify(detalleObj), imagen };
      if (isNew) payload.id = pid;
      await api(isNew ? '/api/admin/catalogo/productos' : ('/api/admin/catalogo/productos/' + id), isNew ? 'POST' : 'PUT', payload);
      await cargarCatalogo();
      cm(); render(); toast(isNew ? 'Producto creado' : 'Producto actualizado');
    } catch (e) { fallo(e); }
  };

  window.delProd = async (id) => {
    const p = pf(id);
    if (!p) return;
    if (!confirm(`¿Eliminar "${p.n}" del catálogo? Esta acción no se puede deshacer.`)) return;
    try {
      await api('/api/admin/catalogo/productos/' + id, 'DELETE');
      await cargarCatalogo(); render(); toast('Producto eliminado');
    } catch (e) { fallo(e); }
  };

  window.guardarTarifa = async id => {
    try {
      await api('/api/admin/catalogo/productos/' + id, 'PUT', { tarifa: +$('#pr').value });
      await cargarCatalogo(); cm(); render(); toast('Tarifa actualizada');
    } catch (e) { fallo(e); }
  };

  // ---------- Inicio ----------
  async function iniciar() {
    O.length = 0; // se quitan los pedidos ficticios del prototipo
    try {
      const s = JSON.parse(sessionStorage.getItem(SESION));
      if (s) { token = s.token; S.user = s.user; }
    } catch (e) {}
    try { await cargarCatalogo(); } catch (e) { fallo(new Error('El catálogo aún no responde. Recarga en unos segundos.')); }
    try { await cargarPedidos(); } catch (e) { fallo(e); }
    render();
  }
  iniciar();
})();
