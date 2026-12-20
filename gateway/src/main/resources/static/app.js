'use strict';

/* ============================================================
   Dolphin Graphic - SPA del gateway
   La lógica de negocio (API/JWT) vive en conexion.js y modulos.js.
   Este archivo define la interfaz, el estado y las validaciones.
   ============================================================ */

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ST = ['Solicitud recibida', 'Cotización en revisión', 'Cotización enviada', 'Pendiente de aprobación', 'Diseño en revisión', 'Diseño aprobado', 'En fabricación', 'Control de calidad', 'Preparado para despacho', 'Enviado', 'Entregado'];
const TODAY = new Date().toISOString().slice(0, 10);
const money = n => 'S/ ' + Number(n || 0).toFixed(2);
const mo = a => Number(a) > 0 ? money(a) : 'A cotizar';
const SH = { Shalom: 25, 'Olva Courier': 30, Marvisur: 28 };
const DEP = ['Lima', 'Arequipa', 'Cusco', 'Piura', 'La Libertad', 'Junín', 'Lambayeque', 'Loreto', 'Puno', 'Tacna'];
const IMG = {
  'Impresiones': '/img/impresiones.jpg',
  'Letreros y estructuras': '/img/letreros.jpg',
  'Neón LED': '/img/neon-1.svg'
};
const IMG_PROD = {
  a1:'/img/impresiones.jpg', a2:'/img/carteles.jpg', a3:'/img/vehicular.jpg', a4:'/img/fachada.jpg',
  a5:'/img/portada.jpg', a6:'/img/impresiones.jpg',
  b:'/img/letreros.jpg', c:'/img/carteles.jpg', d:'/img/fachada.jpg',
  e1:'/img/neon-1.svg', e2:'/img/neon-2.svg', e3:'/img/neon-3.svg',
  e4:'/img/neon-4.svg', e5:'/img/neon-5.svg', e6:'/img/neon-6.svg'
};
const IMG_PROD_ALT = {
  a1:['/img/impresiones.jpg','/img/carteles.jpg','/img/fachada.jpg'],
  a2:['/img/carteles.jpg','/img/impresiones.jpg','/img/vehicular.jpg'],
  a3:['/img/vehicular.jpg','/img/impresiones.jpg','/img/portada.jpg'],
  a4:['/img/fachada.jpg','/img/letreros.jpg','/img/impresiones.jpg'],
  a5:['/img/portada.jpg','/img/fachada.jpg','/img/carteles.jpg'],
  a6:['/img/impresiones.jpg','/img/vehicular.jpg','/img/fachada.jpg'],
  b:['/img/letreros.jpg','/img/fachada.jpg','/img/portada.jpg'],
  c:['/img/carteles.jpg','/img/letreros.jpg','/img/fachada.jpg'],
  d:['/img/fachada.jpg','/img/letreros.jpg','/img/carteles.jpg'],
  e1:['/img/neon-1.svg','/img/neon-2.svg','/img/neon-3.svg'],
  e2:['/img/neon-2.svg','/img/neon-1.svg','/img/neon-4.svg'],
  e3:['/img/neon-3.svg','/img/neon-4.svg','/img/neon-5.svg'],
  e4:['/img/neon-4.svg','/img/neon-3.svg','/img/neon-6.svg'],
  e5:['/img/neon-5.svg','/img/neon-6.svg','/img/neon-1.svg'],
  e6:['/img/neon-6.svg','/img/neon-5.svg','/img/neon-2.svg']
};
function pimg(p){ if(!p) return '/img/portada.jpg'; return p.img || IMG_PROD[p.id] || IMG[p.c] || '/img/portada.jpg'; }
function pimgs(p){ if(!p) return ['/img/portada.jpg']; if(p.imgs && p.imgs.length) return p.imgs; if(IMG_PROD_ALT[p.id]) return IMG_PROD_ALT[p.id]; if(p.img) return [p.img]; return [pimg(p)]; }
const CATS = [
  ['Impresiones', '🖨️', 'Banner, lona, vinil, lino blanco y microperforado.', IMG['Impresiones']],
  ['Letreros y estructuras', '🏗️', 'Bastidores metálicos, cajones iluminados y proyectos especiales.', IMG['Letreros y estructuras']],
  ['Neón LED', '💡', 'Neón sobre acrílico, bastidor, caja protectora y cajas luminosas.', IMG['Neón LED']]
];

const INS = ['inst', 'Instalación', 's', ['No', 'Sí', 'Por coordinar'], 1];
const UBI = ['ubi', 'Ubicación de instalación', 't'];
const PRE = ['pres', 'Presupuesto aproximado S/ (opcional)', 't'];
const IMP = (id, n, e, d, r, f) => ({ id, n, e, d, r, c: 'Impresiones', sz: 1, q: 1, img: (IMG_PROD[id] || IMG['Impresiones']), f: [...f, ['uso', 'Aplicación o uso', 't']] });
const NEO = (id, n, d, caja, fondo, conf) => ({
  id, n, d, e: '💡', r: 0, c: 'Neón LED', sz: 1, q: 1, cot: 1, conf, img: (IMG_PROD[id] || IMG['Neón LED']),
  f: [
    ['dis', 'Diseño (texto, logotipo o figura)', 't', '', 1],
    ['col', 'Color del neón (según disponibilidad)', 's', ['Rosa', 'Cian', 'Amarillo', 'Blanco', 'Por confirmar'], 1],
    ...(fondo ? [['fondo', 'Tipo de fondo', 's', ['Banner impreso', 'Otra superficie compatible (por evaluar)'], 1]] : []),
    ...(caja ? [['caja', 'Caja protectora', 's', ['Sí', 'No', 'Por evaluar'], 1]] : []),
    INS, UBI, PRE
  ]
});

const P = [
  IMP('a1', 'Impresión en banner', '🛣️', 'Banner impreso a medida.', 45, [['acab', 'Acabado', 's', ['Con ojetillos', 'Con bastilla', 'Por definir'], 1]]),
  IMP('a2', 'Impresión en lona', '🖼️', 'Lona impresa a medida.', 50, [['acab', 'Acabado', 's', ['Con ojetillos', 'Con bastilla', 'Por definir'], 1]]),
  IMP('a3', 'Impresión en vinil', '🏷️', 'Vinil impreso a medida.', 55, [['acab', 'Acabado', 's', ['Corte recto', 'Troquelado', 'Por definir'], 1]]),
  IMP('a4', 'Vinil con lámina', '✨', 'Vinil impreso con lámina protectora.', 80, [['lam', 'Tipo de lámina', 's', ['Mate', 'Brillante', 'Por definir con el asesor'], 1]]),
  IMP('a5', 'Lino blanco para carpas', '⛺', 'Impresión en lino blanco, por ejemplo para carpas.', 60, [['uso2', 'Aplicación', 's', ['Carpas', 'Otro uso (indicar en observaciones)'], 1]]),
  IMP('a6', 'Vinil microperforado', '🪟', 'Vinil microperforado; la superficie se evalúa al cotizar.', 70, [['sup', 'Superficie donde se colocará', 't', '', 1]]),
  { id: 'b', n: 'Bastidor metálico con banner', c: 'Letreros y estructuras', e: '🏗️', img: IMG_PROD['b'] || IMG['Letreros y estructuras'], d: 'Estructura de fierros metálicos con banner impreso: estándar o reforzado, una o dos caras, con o sin orejas.', r: 0, sz: 1, q: 1, cot: 1, f: [['tipo', 'Tipo de bastidor', 's', ['Estándar', 'Reforzado'], 1], ['caras', 'Caras del banner', 's', ['Una cara', 'Dos caras'], 1], ['suj', 'Sujección', 's', ['Sin orejas', 'Con orejas en las esquinas'], 1], ['mat', 'Material gráfico', 's', ['Banner', 'Lona'], 1], INS, UBI, PRE], nota: 'La selección final de fierros y la resistencia estructural las confirma el equipo de Dolphin Graphic.' },
  { id: 'c', n: 'Cajón publicitario iluminado', c: 'Letreros y estructuras', e: '📦', img: IMG_PROD['c'] || IMG['Letreros y estructuras'], d: 'Letrero tipo cajón con iluminación interior; estándar, a medida, con forma personalizada o con vinil impreso.', r: 0, sz: 1, q: 1, cot: 1, f: [['forma', 'Forma', 's', ['Rectangular', 'Personalizada (revisión técnica)'], 1], ['sup', 'Material o superficie publicitaria', 't', '', 1], ['luz', 'Tipo de iluminación', 's', ['Tubos', 'Otro sistema (por confirmar)'], 1], ['fr', 'Acabado frontal', 't'], ['vin', 'Vinil impreso adicional', 's', ['No', 'Sí (compatibilidad por validar)', 'Por evaluar'], 1], INS, UBI], nota: 'La compatibilidad del vinil con la iluminación se valida antes de confirmar la cotización.' },
  { id: 'd', n: 'Letreros personalizados y estructuras especiales', c: 'Letreros y estructuras', e: '🛠️', img: IMG_PROD['d'] || IMG['Letreros y estructuras'], d: 'Proyectos con forma específica o fabricación elaborada, con evaluación técnica previa.', r: 0, sz: 0, q: 0, cot: 1, f: [['desc', 'Descripción del proyecto', 'a', '', 1], ['med', 'Medidas aproximadas', 't'], ['mat', 'Material preferido (si se conoce)', 't'], ['acab', 'Acabados deseados', 't'], INS, UBI, PRE], nota: 'Todo proyecto especial pasa por evaluación del equipo antes de cotizar.' },
  NEO('e1', 'Neón LED sobre acrílico', 'Placa de acrílico con neón LED según tu diseño.', 1, 0, 0),
  NEO('e2', 'Neón LED sobre bastidor con banner', 'Estructura metálica con banner de fondo y neón LED.', 1, 1, 0),
  NEO('e3', 'Neón LED con caja protectora', 'Base o bastidor con caja o cubierta adicional; mayor elaboración.', 0, 1, 0),
  NEO('e4', 'Caja de acrílico transparente con LED', 'Caja de acrílico transparente con iluminación LED.', 0, 0, 1),
  NEO('e5', 'Caja opaca con frente calado', 'Caja opaca con frente calado e iluminación.', 0, 0, 1),
  NEO('e6', 'Caja con efecto espejo infinito', 'Caja con efecto espejo infinito e iluminación LED.', 0, 0, 1)
];

const O = [];
const pf = id => P.find(p => String(p.id) === String(id));
const dq = () => ({ prod: '', w: 100, h: 50, u: 'cm', qty: 1, v: {}, files: [], name: '', co: '', mail: '', tel: '', dep: '', prov: '', dist: '', dir: '', mod: 'Envío por agencia', ag: 'Shalom', obs: '', eobs: '' });
const S = {
  view: 'home', arg: '', cart: [], tab: 'res', adm: 'Dashboard', user: null,
  f: { q: '', c: 'Todas', o: 'cat' }, pf: { q: '', s: 'Todos' }, lt: 'in', fe: '',
  q: { step: 1, err: {}, d: dq() }, tc: '', done: '', doneTipo: ''
};

const sized = p => !!(p && p.sz);
const area = d => Number(d.w || 0) * Number(d.h || 0) * { cm: 1e-4, m: 1, in: 6.4516e-4 }[d.u || 'cm'];
const est = d => { const p = pf(d.prod); return !p || !p.r ? 0 : area(d) * Number(d.qty || 0) * p.r; };
const ship = d => d.mod === 'Envío por agencia' ? (SH[d.ag] || 0) : 0;

/* ---------------- UI helpers ---------------- */

function toast(m, bad) {
  const box = $('#toast');
  if (!box) return;
  box.innerHTML = `<div style="${bad ? 'background:var(--r);color:#fff' : ''}">${esc(m)}</div>`;
  clearTimeout(window.T);
  window.T = setTimeout(() => { box.innerHTML = ''; }, 3000);
}
function modal(h) {
  const box = $('#modal');
  if (box) box.innerHTML = `<div class="ov" onclick="if(event.target===this)cm()"><div class="mod" role="dialog" aria-modal="true">${h}<div class="row" style="margin-top:14px"><button class="btn o" onclick="cm()">Cerrar</button></div></div></div>`;
}
function cm() { const box = $('#modal'); if (box) box.innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') cm(); });

function tb(h, id, r) {
  return `<div class="tw card"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody id="${id}">${r}</tbody></table></div>`;
}
function none(n) { return `<tr><td colspan="${n}" class="mu">Sin resultados.</td></tr>`; }
function bd(s) {
  const x = String(s || '');
  return `<span class="b ${/Pend|Cambio|revisión/i.test(x) ? 'y' : /Rechaz/i.test(x) ? 'r' : /Aprob|Entreg|Listo/i.test(x) ? 'g' : ''}">${esc(x)}</span>`;
}
function prog(st) {
  const i = ST.indexOf(st);
  return `<ol class="prog">${ST.map((s, j) => `<li class="${j <= i ? 'on' : ''} ${j === i ? 'cur' : ''}">${s}</li>`).join('')}</ol>`;
}
function hist(o) {
  return o.rev && o.rev.length
    ? `<ul>${o.rev.map(r => `<li><b>${esc(r.v)}</b> · ${esc(r.d)} · ${bd(r.s || (/aprobad/i.test(r.t) ? 'Aprobado' : /cambio/i.test(r.t) ? 'Cambios solicitados' : 'Pendiente de revisión'))}<br>${esc(r.t)}<br><span class="mu">Archivo: ${esc(r.f || 'diseno-' + r.v + '.pdf')}</span></li>`).join('')}</ul>`
    : '<p class="mu">Sin revisiones todavía.</p>';
}
function mine() { return O.filter(o => o.cl === S.user.name); }
function orow(o) {
  return `<tr><td><b>${esc(o.id)}</b></td><td>${esc(o.p)}</td><td>${esc(o.date)}</td><td>${bd(o.type === 'cot' ? o.qs : o.st)}</td><td>${mo(o.amt)}</td><td><button class="btn o sm" onclick="go('order','${esc(o.id)}')">Ver detalles</button></td></tr>`;
}
function prow() {
  return O.filter(o => o.type === 'ped' && (S.pf.s === 'Todos' || o.st === S.pf.s) && (o.id + o.cl + o.p).toLowerCase().includes(S.pf.q.toLowerCase()))
    .map(orow).join('') || none(6);
}

/* ---------------- Navegación ---------------- */

function go(v, a) {
  S.view = v; S.arg = a;
  closeNav();
  render();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}
function acct() { S.user ? go(S.user.role === 'admin' ? 'admin' : 'client') : go('login'); }
function quote(id) {
  if (id) {
    const d = S.q.d;
    if (d.prod !== id) { d.prod = id; d.v = {}; }
    S.q.step = 2; S.q.err = {};
  }
  go('quote');
}
function nav1(v) {
  cm();
  if (v === 'quote') return quote();
  if (CATS.some(c => c[0] === v)) { S.f.c = v; S.f.q = ''; return go('catalog'); }
  go(v);
}
function toggleDD(e, el) {
  e.preventDefault(); e.stopPropagation();
  const p = el.parentElement;
  const was = p.classList.contains('open');
  document.querySelectorAll('.dd').forEach(d => d.classList.remove('open'));
  if (!was) p.classList.add('open');
}
function closeNav() {
  const n = $('#nav'); if (n) n.classList.remove('open');
  document.querySelectorAll('.dd').forEach(d => d.classList.remove('open'));
  const mb = $('#mb'); if (mb) mb.setAttribute('aria-expanded', 'false');
}
function menu() {
  const n = $('#nav'); if (!n) return;
  const open = n.classList.toggle('open');
  const mb = $('#mb'); if (mb) mb.setAttribute('aria-expanded', open ? 'true' : 'false');
}
document.addEventListener('click', e => {
  if (!e.target.closest('.dd')) document.querySelectorAll('.dd').forEach(d => d.classList.remove('open'));
  const n = $('#nav'), mb = $('#mb');
  if (n && n.classList.contains('open') && !n.contains(e.target) && !(mb && mb.contains(e.target))) {
    n.classList.remove('open'); if (mb) mb.setAttribute('aria-expanded', 'false');
  }
});

function hdr() {
  const nav = $('#nav'); if (!nav) return;
  const u = S.user;
  const account = u
    ? `<a href="#" class="${['client', 'admin'].includes(S.view) ? 'on' : ''}" onclick="acct();closeNav();return false">${u.role === 'admin' ? '⚙️ Panel' : '👤 Mi cuenta'}</a><a href="#" onclick="logout();closeNav();return false">Salir</a>`
    : `<a href="#" class="${S.view === 'login' ? 'on' : ''}" onclick="go('login');closeNav();return false">👤 Mi cuenta</a>`;
  const cats = CATS.map(c => `<a href="#" onclick="S.f.c='${esc(c[0])}';S.f.q='';go('catalog');closeNav();return false"><span class="picon">${c[1]}</span><span><b style="color:var(--w);display:block">${esc(c[0])}</b><small class="mu">${esc(c[2])}</small></span></a>`).join('');
  nav.innerHTML = `
    <a href="#" class="${S.view === 'home' ? 'on' : ''}" onclick="go('home');closeNav();return false">Inicio</a>
    <div class="dd" id="ddprod">
      <button class="navlink ${S.view === 'catalog' ? 'on' : ''}" onclick="toggleDD(event,this)">Productos ▾</button>
      <div class="dd-menu">
        <a href="#" onclick="S.f.c='Todas';S.f.q='';go('catalog');closeNav();return false"><span class="picon">✨</span><span><b style="color:var(--w);display:block">Ver todo</b><small class="mu">Todo el catálogo</small></span></a>
        ${cats}
      </div>
    </div>
    <div class="dd" id="ddserv">
      <button class="navlink ${['quote', 'envios', 'track'].includes(S.view) ? 'on' : ''}" onclick="toggleDD(event,this)">Servicios ▾</button>
      <div class="dd-menu">
        <a href="#" onclick="quote();closeNav();return false"><span class="picon">🧾</span><span><b style="color:var(--w);display:block">Cotizar</b><small class="mu">Calcula tu proyecto</small></span></a>
        <a href="#" onclick="go('envios');closeNav();return false"><span class="picon">🚚</span><span><b style="color:var(--w);display:block">Envíos</b><small class="mu">Cobertura y recojo</small></span></a>
        <a href="#" onclick="go('track');closeNav();return false"><span class="picon">📦</span><span><b style="color:var(--w);display:block">Seguimiento</b><small class="mu">Mira el estado</small></span></a>
      </div>
    </div>
    <a href="#" class="${S.view === 'contact' ? 'on' : ''}" onclick="go('contact');closeNav();return false">Contacto</a>
    ${account}
    <span class="navcta">
      <a href="#" class="${S.view === 'cart' ? 'on' : ''}" onclick="go('cart');closeNav();return false" style="white-space:nowrap">🛒 Carrito (${S.cart.length})</a>
      <button class="btn p sm" onclick="quote();closeNav()">Cotizar ahora</button>
    </span>`;
}

function observeReveals() {
  const els = document.querySelectorAll('.reveal:not(.show)');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('show')); return; }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('show'); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
}
function render() {
  const v = S.view;
  if ((v === 'admin' && (!S.user || S.user.role !== 'admin')) || (['client', 'order'].includes(v) && !S.user)) S.view = 'login';
  hdr();
  const app = $('#app');
  if (app) app.innerHTML = (V[S.view] || V.home)();
  observeReveals();
  if (S.view === 'home' && typeof heroStart === 'function') heroStart();
  if (S.view === 'quote' && typeof updSum === 'function') updSum();
}

/* ---------------- Tarjetas y catálogo ---------------- */

function card(p) {
  const img = (typeof pimg==='function' ? pimg(p) : (p.img || IMG[p.c] || '/img/portada.jpg'));
  return `<article class="card reveal shine" style="padding:0">
    <div class="work"><img src="${esc(img)}" alt="${esc(p.n)}" loading="lazy" onerror="this.style.display='none'"><div class="overlay"><span class="pill m">${esc(p.c)}</span><b>${esc(p.n)}</b></div></div>
    <div class="card-body"><p class="mu" style="margin:0 0 14px;min-height:44px">${esc(p.d)}</p>
      <div class="row"><button class="btn o sm" onclick="go('product','${esc(p.id)}')">Ver detalle</button><button class="btn p sm" onclick="quote('${esc(p.id)}')">Cotizar</button></div>
    </div></article>`;
}
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
function filtered() {
  const q = norm(S.f.q);
  const r = P.filter(p => {
    const hay = norm([p.n, p.c, p.d, p.e].join(' '));
    return (!q || hay.includes(q)) && (S.f.c === 'Todas' || p.c === S.f.c);
  });
  return r.slice().sort((x, y) => S.f.o === 'price' ? (x.r || Infinity) - (y.r || Infinity) : S.f.o === 'name' ? String(x.n).localeCompare(String(y.n)) : String(x.id).localeCompare(String(y.id)));
}
function filteredHtml() {
  const r = filtered();
  if (r.length) return r.map(card).join('');
  return `<div class="card empty reveal"><div class="emoji">🔎</div><h3>No encontramos resultados</h3><p class="mu">Prueba con otra palabra o limpia los filtros.</p><button class="btn o" onclick="clearFilters()">Limpiar filtros</button></div>`;
}
function applyFilters() {
  const grid = $('#grid'); if (grid) grid.innerHTML = filteredHtml();
  const count = $('#count'); const n = filtered().length;
  if (count) count.textContent = `${n} resultado${n === 1 ? '' : 's'}`;
  observeReveals();
}
function setCat(c) { S.f.c = c; S.f.q = ''; go('catalog'); }
function clearFilters() { S.f.q = ''; S.f.c = 'Todas'; render(); }

/* ---------------- Inicio ---------------- */

function homeNew() {
  const cats = CATS.map((c) => {
    const img = (c[3] && c[3] !== '/img/portada.jpg') ? c[3] : (IMG[c[0]] || '/img/portada.jpg');
    return `<article class="card reveal shine" style="padding:0">
    <div class="work" style="height:230px"><img src="${esc(img)}" alt="${esc(c[0])}" loading="lazy"><div class="overlay"><span class="pill m">${esc(c[1])} ${esc(c[0])}</span><b>${esc(c[0])}</b><span class="mu" style="font-size:13px">${esc(c[2])}</span></div></div>
    <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="mu" style="font-size:13px">Soluciones a medida</span><button class="btn o sm" onclick="setCat('${esc(c[0])}')">Ver productos →</button></div></article>`;
  }).join('');
  const works = [
    ['Letrero luminoso', '/img/letreros.jpg', 'Ilumina tu marca', 'Letreros y estructuras'],
    ['Branding vehicular', '/img/vehicular.jpg', 'Tu marca en movimiento', 'Impresiones'],
    ['Gigantografía', '/img/impresiones.jpg', 'Gran formato que vende', 'Impresiones'],
    ['Roll screen', '/img/carteles.jpg', 'Presencia profesional', 'Impresiones']
  ].map(w => `<article class="card reveal shine" style="padding:0">
    <div class="work"><img src="${esc(w[1])}" alt="${esc(w[0])}" loading="lazy"><div class="overlay"><span class="pill">Trabajo real</span><b>${esc(w[0])}</b><span class="mu">${esc(w[2])}</span></div></div>
    <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="mu" style="font-size:13px">${esc(w[3])}</span><button class="btn o sm" onclick="setCat('${esc(w[3])}')">Quiero algo así</button></div></article>`).join('');
  const why = [
    ['🎯', 'A medida', 'Diseños personalizados que se adaptan a tu marca y a tu espacio.', '/img/letreros.jpg'],
    ['💬', 'Acompañamiento real', 'Te asesoramos por WhatsApp desde la idea hasta la instalación.', '/img/fachada.jpg'],
    ['⚡', 'Rápido y claro', 'Cotiza en línea, confirma y sigue tu pedido en cada etapa.', '/img/impresiones.jpg'],
    ['🚚', 'Llegamos a ti', 'Recojo en Trujillo o envíos coordinados a todo el Perú.', '/img/vehicular.jpg']
  ].map(x => `<article class="card reveal shine" style="padding:0;overflow:hidden">
    <div style="height:150px;overflow:hidden;position:relative"><img src="${esc(x[3])}" alt="${esc(x[1])}" loading="lazy" style="width:100%;height:100%;object-fit:cover;filter:saturate(.75) brightness(.72);transition:transform .6s ease,filter .6s ease" onmouseover="this.style.transform='scale(1.06)';this.style.filter='saturate(1) brightness(.9)'" onmouseout="this.style.transform='';this.style.filter='saturate(.75) brightness(.72)'">
    <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(8, 8, 8, .82),rgba(8, 8, 8, .08))"></div>
    <div class="icon" style="position:absolute;left:16px;bottom:14px;margin:0">${x[0]}</div></div>
    <div class="card-body"><h3 style="margin-top:0">${esc(x[1])}</h3><p class="mu" style="margin:0">${esc(x[2])}</p></div></article>`).join('');
  const steps = [['Elige', 'Explora el catálogo y selecciona lo que tu negocio necesita.'], ['Personaliza', 'Define medida, material y el mensaje que quieres transmitir.'], ['Cotiza y confirma', 'Recibe tu cotización y confirma cuando estés listo.'], ['Recibe', 'Fabricamos, te avisamos y lo recoges o te lo enviamos.']]
    .map((x, i) => `<div class="card reveal step"><div class="n">${i + 1}</div><h3>${x[0]}</h3><p class="mu" style="margin:0">${x[1]}</p></div>`).join('');
  const stats = [['15+', 'Productos y variantes'], ['100%', 'Diseños a medida'], ['Todo el Perú', 'Envíos coordinados'], ['24/7', 'Cotiza en línea']];
  const heroImgs = ['/img/portada.jpg','/img/letreros.jpg','/img/impresiones.jpg','/img/vehicular.jpg'];

  return `<section class="hero">
    <div class="hero-copy">
      <span class="kicker">✨ Marketing visual & publicidad en Trujillo</span>
      <h1>Publicidad que <span class="grad">destaca.</span><br>Impresión que <span class="grad2">impacta.</span></h1>
      <p>En <b>Dolphin Graphic</b> convertimos tus ideas en piezas gráficas que venden: letreros, neón LED, gigantografías y más, hechas a tu medida.</p>
      <div class="row"><button class="btn p" onclick="quote()">🚀 Cotizar mi proyecto</button><button class="btn o" onclick="go('catalog')">Ver productos</button></div>
      <div class="row mt" style="gap:18px;color:var(--mu);font-size:13px"><span>✅ Atención personalizada</span><span>✅ Envíos a todo el Perú</span></div>
    </div>
    <div class="hero-art">
      <div class="orb a"></div><div class="orb b"></div>
      <div class="frame hero-slider"><img id="heroimg" src="/img/portada.jpg" alt="Trabajos de Dolphin Graphic" fetchpriority="high" style="transition:opacity .7s ease, transform .8s ease"><div class="hero-dots" id="herodots">` + heroImgs.map((_,i)=>`<button class="hdot ${i===0?'on':''}" onclick="heroGo(${i})" aria-label="Imagen ${i+1}"></button>`).join('') + `</div></div>
      <div class="badge-float">100% personalizado<span>para tu marca</span></div>
    </div>
  </section>
  <div class="stats reveal">` + stats.map(x => `<div class="stat"><div class="num">${x[0]}</div><div class="mu">${x[1]}</div></div>`).join('') + `</div>

  <div class="section-head reveal"><div><p class="kicker" style="margin:0 0 8px">Lo que hacemos</p><h2 style="margin:0">Soluciones gráficas para <span class="grad2">hacerte notar</span></h2></div><button class="btn o sm" onclick="go('catalog')">Ver todo</button></div>
  <p class="mu reveal" style="margin-top:-6px">Desde una tarjeta hasta un letrero completo: diseñamos, imprimimos y fabricamos con calidad.</p>
  <div class="g">${cats}</div>

  <div class="section-head reveal mt"><div><p class="kicker" style="margin:0 0 8px">Trabajos reales</p><h2 style="margin:0">Nuestros <span class="grad2">trabajos</span></h2></div></div>
  <p class="mu reveal" style="margin-top:-6px">Un vistazo a lo que podemos crear para tu marca. Pasa el cursor y descubre.</p>
  <div class="g">${works}</div>

  <div class="section-head reveal mt"><div><p class="kicker" style="margin:0 0 8px">Por qué elegirnos</p><h2 style="margin:0">Más que impresión, <span class="grad2">te acompañamos</span></h2></div></div>
  <div class="g">${why}</div>

  <h2 class="reveal">Así de fácil funciona</h2>
  <div class="g how">${steps}</div>

  <div class="callout reveal"><div><h2 style="margin:0 0 6px">¿Listo para hacer que tu marca <span class="grad">brille</span>?</h2><p class="mu" style="margin:0;font-size:18px">Cuéntanos tu idea y la volvemos realidad. Sin compromiso.</p></div>
    <div class="row"><button class="btn p" onclick="quote()">Cotizar ahora</button><a class="btn o" href="https://wa.me/51969104757" target="_blank" rel="noopener">💬 WhatsApp</a></div></div>`;
}

function inp(k, t = 'text', x = '') {
  const e = S.q.err;
  return `<input id="f-${k}" type="${t}" ${x} value="${esc(S.q.d[k])}" oninput="setD('${k}',this.value)" class="${e[k] ? 'bad' : ''}" aria-invalid="${!!e[k]}"><span id="e-${k}" class="er" role="alert">${e[k] || ''}</span>`;
}
function sel(k, o) {
  const e = S.q.err;
  return `<select id="f-${k}" onchange="setD('${k}',this.value)" class="${e[k] ? 'bad' : ''}"><option value="">Selecciona…</option>${o.map(x => `<option ${x === S.q.d[k] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><span id="e-${k}" class="er" role="alert">${e[k] || ''}</span>`;
}
function setD(k, v) {
  v = String(v ?? '');
  if (k === 'tel') v = v.replace(/[^0-9]/g, '').slice(0, 9);
  if (k === 'name' || k === 'co') v = v.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü ]/g, '').slice(0, 60);
  if (k === 'w' || k === 'h') v = v.replace(/[^0-9.]/g, '').slice(0, 8);
  if (k === 'qty') v = v.replace(/[^0-9]/g, '').slice(0, 5);
  S.q.d[k] = v;
  const i = document.getElementById('f-' + k), e = document.getElementById('e-' + k);
  if (i) { if (i.value !== v) i.value = v; i.removeAttribute('aria-invalid'); i.classList.remove('bad'); }
  if (e) e.textContent = '';
  S.q.err[k] = '';
  updSum();
}
function setV(k, v) { S.q.d.v[k] = v; S.q.err['v_' + k] = ''; updSum(); }
function rq() { const b = $('#qb'); if (b) b.innerHTML = qs(S.q.step); updSum(); }
function setProd(id) {
  const d = S.q.d;
  d.prod = id; d.v = {}; S.q.err = {};
  rq();
}
function addF(fl) {
  const d = S.q.d, ok = ['pdf', 'png', 'jpg', 'jpeg', 'svg', 'ai', 'psd', 'cdr'];
  S.fe = '';
  Array.from(fl).forEach(f => {
    const x = f.name.split('.').pop().toLowerCase();
    if (!ok.includes(x)) S.fe = `“${f.name}” no se admite. Usa PDF, PNG, JPG, SVG, AI, PSD o CDR.`;
    else if (f.size > 20 * 1048576) S.fe = `“${f.name}” supera 20 MB.`;
    else d.files.push({ n: f.name, x: x.toUpperCase(), s: (f.size / 1024).toFixed(1) + ' KB' });
  });
  rq();
}
function fv(g) {
  const [k, l, t, o, req] = g;
  const e = S.q.err['v_' + k], v = S.q.d.v[k] || '', c = e ? 'bad' : '';
  const field = t === 's'
    ? `<select class="${c}" onchange="setV('${k}',this.value)"><option value="">Selecciona…</option>${o.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`
    : t === 'a'
      ? `<textarea rows="3" class="${c}" oninput="setV('${k}',this.value)">${esc(v)}</textarea>`
      : `<input class="${c}" value="${esc(v)}" oninput="setV('${k}',this.value)">`;
  return `<label>${esc(l)}${req ? ' *' : ''}${field}${e ? `<span class="er" role="alert">${e}</span>` : ''}</label>`;
}
function qs(s) {
  const d = S.q.d, p = pf(d.prod), e = S.q.err;
  let h = '';
  if (s === 1) h = `<h3>¿Qué producto necesitas?</h3>${CATS.map(c => `<b style="display:block;margin-top:16px">${c[1]} ${esc(c[0])}</b><div class="g" style="margin:8px 0 14px">${P.filter(x => x.c === c[0]).map(x => `<button class="pick" aria-pressed="${x.id === d.prod}" onclick="setProd('${esc(x.id)}')"><span class="picon">${x.e}</span><span><b style="color:var(--w);display:block">${esc(x.n)}</b><small class="mu">${esc(x.d)}</small></span></button>`).join('')}</div>`).join('')}${e.prod ? `<p class="er" role="alert">${e.prod}</p>` : ''}`;
  if (s === 2) h = `<h3>Configuración · ${esc(p ? p.n : 'producto')}</h3>${p && p.nota ? `<p class="mu">${esc(p.nota)}</p>` : ''}${p && p.conf ? '<p><span class="b y">Fabricación personalizada</span> Requiere confirmación de disponibilidad.</p>' : ''}${p && p.sz ? `<div class="field-grid"><label>Ancho (cm) ${inp('w', 'number', 'min="1" inputmode="decimal"')}</label><label>Alto (cm) ${inp('h', 'number', 'min="1" inputmode="decimal"')}</label><label>Unidad<select onchange="setD('u',this.value)">${['cm', 'm', 'in'].map(u => `<option ${u === d.u ? 'selected' : ''}>${u}</option>`).join('')}</select></label></div>` : ''}${p && p.q ? `<label>Cantidad ${inp('qty', 'number', 'min="1" inputmode="numeric"')}</label>` : ''}<div class="field-grid">${p ? p.f.map(fv).join('') : ''}</div><label>Observaciones<textarea rows="2" oninput="setD('obs',this.value)">${esc(d.obs)}</textarea></label>`;
  if (s === 3) h = `<h3>Diseño</h3><div class="card" style="border-style:dashed;text-align:center" ondragover="event.preventDefault()" ondrop="event.preventDefault();addF(event.dataTransfer.files)"><div class="icon" style="margin:0 auto 10px">📎</div><p>Arrastra tus archivos aquí o selecciónalos</p><input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.svg,.ai,.psd,.cdr" onchange="addF(this.files)" aria-label="Seleccionar archivos"><p class="help">PDF, PNG, JPG y SVG. AI, PSD y CDR se aceptan con revisión manual. Máx. 20 MB.</p></div>${S.fe ? `<p class="er" role="alert">${esc(S.fe)}</p>` : ''}${d.files.map((f, i) => `<div class="mini mt"><span>📄</span><span><b>${esc(f.n)}</b> · ${esc(f.x)} · ${esc(f.s)}</span><button class="btn dg sm" onclick="S.q.d.files.splice(${i},1);rq()">Quitar</button></div>`).join('') || '<p class="mu mt">Puedes continuar sin archivos y enviarlos después.</p>'}`;
  if (s === 4) {
    const M = ['Recojo en tienda', 'Envío por agencia', 'Fabricación e instalación', 'Instalación por coordinar'];
    h = `<h3>Entrega e instalación</h3><label>Modalidad<select onchange="setD('mod',this.value);rq()">${M.map(m => `<option ${m === d.mod ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      ${d.mod === 'Envío por agencia' ? `<label>Agencia (informativa, sujeta a disponibilidad) ${sel('ag', Object.keys(SH))}</label>` : ''}
      ${d.mod !== 'Recojo en tienda' ? `<div class="field-grid"><label>Dirección o ubicación ${inp('dir')}</label><label>Departamento ${sel('dep', DEP)}</label><label>Provincia ${inp('prov')}</label><label>Distrito / ciudad ${inp('dist')}</label></div>` : '<p class="mu">Recojo en Jr. Grau 721, La Esperanza (Trujillo).</p>'}
      <label>Observaciones de entrega<textarea rows="2" oninput="setD('eobs',this.value)">${esc(d.eobs)}</textarea></label>`;
  }
  if (s === 5) h = `<h3>Tus datos</h3><div class="field-grid"><label>Nombre completo ${inp('name', 'text', 'maxlength="60"')}</label><label>Empresa (opcional) ${inp('co', 'text', 'maxlength="60"')}</label><label>Correo ${inp('mail', 'email', 'maxlength="80"')}</label><label>Celular (9 dígitos) ${inp('tel', 'tel', 'inputmode="numeric" maxlength="9"')}</label></div><p class="help" id="qhelp">Usa solo letras y espacios en el nombre; el celular debe tener 9 dígitos numéricos.</p>`;
  if (s === 6) h = `<h3>Resumen de tu solicitud</h3>${sumHtml()}<div class="row" style="margin-top:8px">${[[1, 'Producto'], [2, 'Configuración'], [3, 'Diseño'], [4, 'Entrega'], [5, 'Datos']].map(([n, x]) => `<button class="btn o sm" onclick="S.q.step=${n};render()">Editar ${x}</button>`).join('')}</div>`;
  return h + `<div class="row" style="margin-top:18px">${s > 1 ? '<button class="btn o" onclick="S.q.step--;S.q.err={};render()">← Atrás</button>' : ''}<button class="btn p" onclick="next()">${s < 6 ? 'Siguiente →' : 'Enviar solicitud ✓'}</button></div>`;
}
function sumHtml() {
  const d = S.q.d, p = pf(d.prod);
  if (!p) return '<p class="mu">Aún no elegiste un producto.</p>';
  const e = est(d), m = d.mod, s = ship(d);
  return `<p><b>${esc(p.n)}</b></p>${p.sz ? `<p>Medidas: ${esc(d.w)}×${esc(d.h)} ${esc(d.u)}</p>` : ''}${p.q ? `<p>Cantidad: ${esc(d.qty)}</p>` : ''}
    ${p.f.filter(g => d.v[g[0]]).map(g => `<p class="mu">${esc(g[1])}: ${esc(d.v[g[0]])}</p>`).join('')}
    <p>Archivos: ${d.files.length ? d.files.map(f => esc(f.n)).join(', ') : '—'}</p><p>Entrega: ${esc(m)}${m === 'Envío por agencia' ? ' · ' + esc(d.ag) : ''}</p>
    <hr style="border-color:var(--bd)"><p>Fabricación: ${e ? money(e) + ' (referencial)' : '<b>Requiere cotización personalizada</b>'}</p>
    <p>Envío: ${m === 'Envío por agencia' ? money(s) + ' (referencial)' : m === 'Recojo en tienda' ? 'Sin costo' : 'Por coordinar'}</p>
    <p>Instalación: ${d.v.inst === 'Sí' || m === 'Fabricación e instalación' ? 'Por coordinar' : (d.v.inst || '—')}</p>
    ${e ? `<p><b>Total referencial: ${money(e + s)}</b></p>` : ''}<span class="b y">Importes referenciales</span>`;
}
function updSum() { const x = $('#sum'); if (x) x.innerHTML = '<h3>Resumen en vivo</h3>' + sumHtml(); }
function chk(s) {
  const d = S.q.d, p = pf(d.prod), e = {};
  if (s === 1 && !p) e.prod = 'Elige un producto para continuar.';
  if (s === 2 && p) {
    if (p.sz) {
      if (!(Number(d.w) > 0)) e.w = 'Ingresa un ancho mayor a 0 (solo números).';
      if (!(Number(d.h) > 0)) e.h = 'Ingresa un alto mayor a 0 (solo números).';
    }
    if (p.q && !(Number(d.qty) >= 1)) e.qty = 'La cantidad mínima es 1 (solo números).';
    if (p.q && Number(d.qty) > 5000) e.qty = 'Máximo 5000 unidades por cotización.';
    p.f.forEach(f => { if (f[4] && !String(d.v[f[0]] || '').trim()) e['v_' + f[0]] = 'Este dato es obligatorio.'; });
  }
  if (s === 4) {
    if (d.mod === 'Envío por agencia' && !d.ag) e.ag = 'Selecciona una agencia.';
    if (d.mod !== 'Recojo en tienda') {
      if (!d.dir.trim()) e.dir = 'Indica la dirección o ubicación.';
      if (!d.dep) e.dep = 'Selecciona un departamento.';
      if (d.dir.length > 120) e.dir = 'La dirección es muy larga (máx. 120).';
    }
  }
  if (s === 5) {
    const name = String(d.name || '').trim(), tel = String(d.tel || '').trim(), mail = String(d.mail || '').trim();
    if (!name) e.name = 'Ingresa tu nombre.';
    else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,60}$/.test(name)) e.name = 'Usa solo letras y espacios (mínimo 2).';
    if (!tel) e.tel = 'Ingresa tu celular.';
    else if (!/^[0-9]{9}$/.test(tel)) e.tel = 'El celular debe tener 9 dígitos (solo números).';
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) e.mail = 'Revisa el correo (ej. nombre@correo.com).';
  }
  return e;
}
function next() {
  const q = S.q, e = chk(q.step);
  q.err = e;
  if (Object.keys(e).length) { rq(); return toast('Revisa los campos marcados', 1); }
  if (q.step < 6) { q.step++; return render(); }
  const d = q.d, p = pf(d.prod);
  const id = 'SOL-' + Math.floor(3000 + Math.random() * 6000);
  O.unshift({ id, type: 'cot', p: p.n, cl: S.user ? S.user.name : d.name, date: TODAY, amt: est(d) + ship(d), st: 'Solicitud recibida', qs: 'Pendiente', ds: 'Pendiente de diseño', ag: '', guia: '', rev: [] });
  S.done = id; S.doneTipo = 'COTIZACION';
  S.q = { step: 1, err: {}, d: dq() }; S.fe = '';
  go('qdone');
}
function trk() {
  const o = O.find(x => x.id.toLowerCase() === S.tc.toLowerCase());
  if (!o) return `<div class="card" style="margin-top:12px"><p class="er">No encontramos “${esc(S.tc)}” en tus registros.</p></div>`;
  return `<div class="card" style="margin-top:12px"><span class="b y">Registro en línea</span><h3>${esc(o.id)} · ${esc(o.p)}</h3>${prog(o.st)}<p>Estado: ${bd(o.st)}</p>${o.ag ? `<p>Transportista: ${esc(o.ag)}${o.guia ? ' · Guía: ' + esc(o.guia) : ''}</p>` : ''}</div>`;
}

/* ---------------- Carrito y producto ---------------- */

const HERO_IMGS = ['/img/portada.jpg','/img/letreros.jpg','/img/impresiones.jpg','/img/vehicular.jpg'];
let _heroI = 0, _heroT = null;
function heroGo(i){
  _heroI = (i + HERO_IMGS.length) % HERO_IMGS.length;
  const img = document.getElementById('heroimg');
  const dots = document.querySelectorAll('.hdot');
  if (img) {
    img.style.opacity = '.15';
    const src = HERO_IMGS[_heroI];
    const n = new Image();
    n.onload = ()=>{ img.src = src; img.style.opacity='1'; };
    n.onerror = ()=>{ img.src = src; img.style.opacity='1'; };
    n.src = src;
  }
  dots.forEach((d,k)=>d.classList.toggle('on', k===_heroI));
}
function heroStart(){
  clearInterval(_heroT);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  _heroT = setInterval(()=>{ const el=document.getElementById('heroimg'); if(!el){ clearInterval(_heroT); _heroT=null; return; } heroGo(_heroI+1); }, 3500);
}
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) clearInterval(_heroT); else if(document.getElementById('heroimg')) heroStart(); });

function setGal(src, btn) {
  const img = document.getElementById('galimg');
  if (img) {
    img.style.opacity = '0.15';
    const n = new Image();
    n.onload = () => { img.src = src; img.style.opacity = '1'; };
    n.onerror = () => { img.src = src; img.style.opacity = '1'; };
    n.src = src;
  }
  document.querySelectorAll('.galbtn').forEach(b => { b.classList.remove('p'); b.classList.add('o'); });
  if (btn) { btn.classList.remove('o'); btn.classList.add('p'); }
}

function pEst(id) {
  const w = document.getElementById('pw'), h = document.getElementById('ph'), u = document.getElementById('pu'), q = document.getElementById('pq');
  if (!w || !h || !u || !q) return;
  const d = { prod: id, w: +w.value || 0, h: +h.value || 0, u: u.value || 'cm', qty: +q.value || 1 };
  const out = document.getElementById('pe');
  if (out) out.innerHTML = est(d) ? `<b>${money(est(d))}</b> <span class="b y">Referencial</span>` : '';
}
function addCart(id) {
  const p = pf(id);
  const w = +(document.getElementById('pw') || {}).value || 0;
  const h = +(document.getElementById('ph') || {}).value || 0;
  const u = (document.getElementById('pu') || {}).value || 'cm';
  const qty = +(document.getElementById('pq') || {}).value || 1;
  if (!(qty >= 1) || (sized(p) && !(w > 0 && h > 0))) return toast('Revisa medidas y cantidad', 1);
  S.cart.push({ prod: id, w, h, u, qty });
  render(); toast('Agregado al carrito');
}
function cq(k, v) { S.cart[k].qty = Math.max(1, +v || 1); render(); }
function placeOrder() {
  const ids = S.cart.map(i => {
    const id = 'PED-' + Math.floor(4000 + Math.random() * 5000);
    O.unshift({ id, type: 'ped', p: pf(i.prod).n, cl: S.user ? S.user.name : 'Cliente Demo', date: TODAY, amt: est(i), st: 'Solicitud recibida', ds: 'Pendiente de diseño', ag: '', guia: '', rev: [] });
    return id;
  });
  S.cart = []; S.done = ids.join(', '); S.doneTipo = 'PEDIDO'; go('qdone');
}

/* ---------------- Formularios ---------------- */

function sendC() {
  const name = ((document.getElementById('cname') || {}).value || '').trim();
  const phone = ((document.getElementById('cphone') || {}).value || '').trim();
  const mail = ((document.getElementById('cmail') || {}).value || '').trim();
  const msg = ((document.getElementById('cmsg') || {}).value || '').trim();
  let err = '';
  if (!name) err = 'Ingresa tu nombre.';
  else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,60}$/.test(name)) err = 'El nombre debe tener solo letras y espacios.';
  else if (!phone && !mail) err = 'Indica un celular o un correo para contactarte.';
  else if (phone && !/^[0-9]{9}$/.test(phone)) err = 'El celular debe tener 9 dígitos (solo números).';
  else if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) err = 'El correo no es válido.';
  else if (!msg) err = 'Cuéntanos qué necesitas.';
  const box = document.getElementById('cerr'); if (box) box.textContent = err;
  if (err) return;
  toast('¡Gracias! Recibimos tu consulta. Te contactaremos pronto.');
  go('home');
}
function doLogin(r) {
  const m = ($('#le') || {}).value.trim(), p = ($('#lp') || {}).value;
  if (!m || !p) return $('#ler').textContent = 'Ingresa correo y contraseña.';
  S.user = { role: r === 'admin' ? 'admin' : 'client', name: r === 'admin' ? 'Administrador' : 'Cliente', mail: m };
  go(S.user.role === 'admin' ? 'admin' : 'client');
}
function doReg() {
  const n = ($('#ln') || {}).value.trim(), m = ($('#le') || {}).value.trim(), p = ($('#lp') || {}).value;
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{2,60}$/.test(n)) return $('#ler').textContent = 'Ingresa un nombre válido (solo letras).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return $('#ler').textContent = 'Ingresa un correo válido.';
  if (p.length < 8 || p !== $('#lp2').value) return $('#ler').textContent = 'La contraseña debe tener 8 o más caracteres y coincidir.';
  S.user = { role: 'client', name: n, mail: m };
  go('client'); toast('Cuenta de demostración creada');
}
function logout() { S.user = null; go('home'); }
function reqChg(id) {
  modal(`<h3>Solicitar cambios</h3><label>Describe los cambios<textarea id="rc" rows="3"></textarea></label><p class="er" id="rer"></p><button class="btn p" onclick="saveChg('${esc(id)}')">Enviar solicitud</button>`);
}
function saveChg(id) {
  const t = $('#rc').value.trim();
  if (t.length < 5) return $('#rer').textContent = 'Describe los cambios (mínimo 5 caracteres).';
  const o = O.find(x => x.id === id);
  o.ds = 'Cambio solicitado';
  o.rev.push({ v: 'v' + (o.rev.length + 1), d: TODAY, t: 'Cambio solicitado: ' + t, s: 'Cambios solicitados' });
  cm(); render();
}
function aprobar(id) {
  const o = O.find(x => x.id === id);
  if (!o.rev.length) o.rev.push({ v: 'v1', d: TODAY, t: 'Versión inicial' });
  const l = o.rev[o.rev.length - 1];
  l.s = 'Aprobado'; l.t += ' · Aprobada por el cliente'; o.ds = 'Aprobado por el cliente';
  render(); toast('Aprobaste la versión ' + l.v);
}
function om(id) {
  const o = O.find(x => x.id === id), c = o.type === 'cot';
  modal(`<h3>${esc(o.id)}</h3><p>${esc(o.cl)}</p><label>Estado<select id="ms">${(c ? ['Pendiente', 'Aprobada', 'Rechazada'] : ST).map(s => `<option ${s === (c ? o.qs : o.st) ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label>Importe (S/)<input id="ma" type="number" min="0" value="${o.amt}"></label><button class="btn p" onclick="saveO('${esc(o.id)}')">Guardar cambios</button>`);
}
function saveO(id) {
  const o = O.find(x => x.id === id), a = +$('#ma').value, v = $('#ms').value;
  if (!(a >= 0)) return toast('Importe no válido', 1);
  o.amt = a; o.type === 'cot' ? o.qs = v : o.st = v;
  cm(); render(); toast('Registro actualizado');
}
function editP(id) {
  const p = pf(id);
  modal(`<h3>${esc(p.n)}</h3><label>Tarifa referencial (S/ m²)<input id="pr" type="number" min="0" value="${p.r}"></label><button class="btn p" onclick="P.find(x=>x.id==='${esc(id)}').r=+$('#pr').value||0;cm();render();toast('Tarifa actualizada')">Guardar</button>`);
}
function desp(id) { const o = O.find(x => x.id === id); o.st = 'Enviado'; o.ag = o.ag || 'Shalom'; o.guia = 'GUIA-' + Math.floor(1000 + Math.random() * 9000); render(); toast('Pedido despachado'); }
function saveSH() { Object.keys(SH).forEach(k => SH[k] = +$('#sh-' + k.replace(' ', '_')).value || 0); toast('Tarifas guardadas'); }

/* ---------------- Vistas ---------------- */

const V = {
  home: () => homeNew(),
  catalog: () => {
    const chips = ['Todas'].concat(CATS.map(c => c[0])).map(c => `<button class="btn ${S.f.c === c ? 'p' : 'o'} sm" onclick="setCat('${esc(c)}')">${esc(c)}</button>`).join('');
    return `<div class="row" style="justify-content:space-between;align-items:flex-end">
      <div><p class="kicker" style="margin:0 0 8px">Catálogo</p><h2 style="margin:0">Encuentra lo que tu marca <span class="grad2">necesita</span></h2><p class="mu" style="margin:6px 0 0">Filtra por categoría o busca por nombre. Todo se personaliza.</p></div>
      <span class="pill y" id="count">${filtered().length} resultado${filtered().length === 1 ? '' : 's'}</span></div>
      <div class="card mt reveal" style="padding:18px"><div class="field-grid">
        <label style="margin:0">Buscar producto<input id="sq" placeholder="Ej: banner, neón, roll screen..." value="${esc(S.f.q)}" oninput="S.f.q=this.value;applyFilters()"></label>
        <label style="margin:0">Ordenar<select onchange="S.f.o=this.value;applyFilters()"><option value="cat" ${S.f.o === 'cat' ? 'selected' : ''}>Recomendados</option><option value="price" ${S.f.o === 'price' ? 'selected' : ''}>Menor precio</option><option value="name" ${S.f.o === 'name' ? 'selected' : ''}>Nombre A-Z</option></select></label>
      </div><div class="row mt" style="gap:8px">${chips}</div></div>
      <div class="g mt" id="grid">${filteredHtml()}</div>`;
  },
  product: () => {
    const p = pf(S.arg);
    if (!p) return '<div class="card">Producto no encontrado. <button class="btn o sm mt" onclick="go(\'catalog\')">Volver al catálogo</button></div>';
    const back = (S.user && S.user.role === 'admin')
      ? `<button class="btn o sm" onclick="go('admin')">← Volver al panel</button>`
      : `<button class="btn o sm" onclick="go('catalog')">← Volver al catálogo</button>`;
    const imgs = (typeof pimgs==='function'?pimgs(p):(p.imgs&&p.imgs.length?p.imgs:[p.img||IMG[p.c]||'/img/portada.jpg'])).slice(0,4);
    const main = imgs[0];
    return `<div class="row" style="justify-content:space-between;align-items:center">
        ${back}
        <button class="btn o sm" onclick="setCat('${esc(p.c)}')">${esc(p.c)}</button>
      </div>
      <div class="two mt"><div><div class="work" id="gal" style="height:360px"><img id="galimg" src="${esc(main)}" alt="${esc(p.n)}" style="transition:opacity .35s ease, transform .5s ease"><div class="overlay"><span class="pill m">${esc(p.c)}</span><b>${esc(p.n)}</b></div></div>
        <div class="row mt">${imgs.map((im, i) => `<button class="btn ${i===0?'p':'o'} sm galbtn" onclick="setGal('${esc(im)}',this)">${i===0?'Vista principal':'Vista '+(i+1)}</button>`).join('')}</div><p class="mu">Imagen de referencia. Si necesitas una versión personalizada, la adaptamos a tu marca.</p></div>
        <div class="card"><h1 style="font-size:30px">${esc(p.n)}</h1><p class="mu" style="font-size:16px">${esc(p.d || 'Producto personalizable para tu marca.')}</p>${p.nota ? `<p><span class="b y">Importante</span> ${esc(p.nota)}</p>` : ''}${p.conf ? '<p><span class="b y">Fabricación personalizada</span> Requiere confirmación de disponibilidad.</p>' : ''}
        <p class="mu">Configurable: ${[...(p.sz ? ['medidas'] : []), ...(p.f||[]).map(g => (g[1]||'').toLowerCase())].filter(Boolean).join(', ') || 'a medida'}.</p>
        ${p.r ? `<div class="field-grid"><label>Ancho<input id="pw" type="number" min="1" value="100" oninput="pEst('${esc(p.id)}')"></label><label>Alto<input id="ph" type="number" min="1" value="50" oninput="pEst('${esc(p.id)}')"></label><label>Unidad<select id="pu" onchange="pEst('${esc(p.id)}')"><option>cm</option><option>m</option></select></label><label>Cantidad<input id="pq" type="number" min="1" value="1" oninput="pEst('${esc(p.id)}')"></label></div><p id="pe" class="mt"></p>` : '<p class="b y">Requiere cotización personalizada</p>'}
        <div class="row mt"><button class="btn p" onclick="quote('${esc(p.id)}')">Cotizar este producto</button>${p.r ? `<button class="btn o" onclick="addCart('${esc(p.id)}')">Agregar al carrito</button>` : ''}</div></div></div>`;
  },
  cart: () => {
    if (!S.cart.length) return `<h1>Carrito</h1><div class="card empty"><div class="emoji">🛒</div><h3>Tu carrito está vacío</h3><p class="mu">Agrega productos desde el catálogo para empezar.</p><button class="btn p" onclick="go('catalog')">Ver productos</button></div>`;
    const t = S.cart.reduce((a, i) => a + est(i), 0);
    return `<h1>Carrito</h1>${S.cart.map((i, k) => {
      const p = pf(i.prod);
      return `<div class="card" style="margin-bottom:10px"><b>${esc(p.n)}</b><br><span class="mu">${sized(p) ? `${i.w}×${i.h} ${i.u}` : 'Personalizado'}</span><div class="row mt"><label>Cantidad<input type="number" min="1" style="width:100px" value="${i.qty}" onchange="cq(${k},this.value)"></label><b>${money(est(i))} (ref.)</b><button class="btn dg sm" onclick="S.cart.splice(${k},1);render()">Eliminar</button></div></div>`;
    }).join('')}<p><b>Total referencial: ${money(t)}</b> <span class="b y">Precio referencial</span></p><div class="row"><button class="btn o" onclick="go('catalog')">Continuar cotizando</button><button class="btn p" onclick="go('checkout')">Confirmar pedido</button></div>`;
  },
  checkout: () => `<h1>Confirmar pedido</h1><div class="card"><span class="b y">Sin cobro en línea</span><p>El pedido queda registrado para que el equipo lo revise. No se realiza ningún cobro aquí.</p><button class="btn p" onclick="placeOrder()">Confirmar pedido</button><button class="btn o" onclick="go('cart')">Volver al carrito</button></div>`,
  quote: () => {
    const q = S.q;
    return `<p class="kicker">Cotización en línea</p><h1>Cuéntanos qué <span class="grad2">necesitas</span></h1>
      <ol class="steps">${['Producto', 'Configuración', 'Diseño', 'Entrega', 'Datos', 'Resumen'].map((s, i) => `<li class="${i + 1 === q.step ? 'cur' : i + 1 < q.step ? 'on' : ''}">${i + 1}. ${s}</li>`).join('')}</ol>
      <div class="two"><div class="card" id="qb">${qs(q.step)}</div><aside class="card" id="sum" style="position:sticky;top:86px"></aside></div>`;
  },
  qdone: () => `<div class="card"><h1>${S.doneTipo === 'COTIZACION' ? 'Cotización enviada' : 'Pedido registrado'}</h1><p>Tu código es <b style="color:var(--c)">${esc(S.done)}</b></p><div class="row"><button class="btn p" onclick="S.tab='${S.doneTipo === 'COTIZACION' ? 'cot' : 'ped'}';acct()">Ver en mi cuenta</button><button class="btn o" onclick="go('home')">Volver al inicio</button></div></div>`,
  track: () => `<h1>Seguimiento de pedidos</h1><div class="card"><label>Código de pedido<input id="tc" value="${esc(S.tc)}" placeholder="Ej.: PED-1001"></label><button class="btn p" onclick="S.tc=$('#tc').value.trim();render()">Consultar</button></div>${S.tc ? trk() : ''}`,
  contact: () => `<h1>Hablemos de tu <span class="grad2">proyecto</span></h1><p class="mu" style="font-size:18px">Cuéntanos tu idea y te asesoramos sin compromiso.</p>
    <div class="contact-grid"><div class="card reveal"><h3>Envíanos un mensaje</h3>
      <label>Nombre<input id="cname" placeholder="Tu nombre" maxlength="60" oninput="this.value=this.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü ]/g,'')"></label>
      <label>Celular<input id="cphone" placeholder="Ej. 969104757" inputmode="numeric" maxlength="9" oninput="this.value=this.value.replace(/[^0-9]/g,'')"></label>
      <label>Correo<input id="cmail" type="email" placeholder="tucorreo@ejemplo.com" maxlength="80"></label>
      <label>¿Qué necesitas?<textarea id="cmsg" rows="4" placeholder="Ej: Quiero un letrero luminoso para mi tienda..." maxlength="500"></textarea></label>
      <div class="row mt"><button class="btn p" onclick="sendC()">Enviar consulta</button><a class="btn o" href="https://wa.me/51969104757" target="_blank" rel="noopener">💬 WhatsApp</a></div><p id="cerr" class="er" role="status"></p>
    </div><div class="card reveal"><h3>Datos de contacto</h3>
      <div class="mini mt">📍 <span><b>Dirección</b><div class="mu">Jr. Grau 721, La Esperanza, Trujillo</div></span></div>
      <div class="mini mt">📱 <span><b>WhatsApp / Teléfono</b><div class="mu">969 104 757</div></span></div>
      <div class="mini mt">✉️ <span><b>Correo</b><div class="mu">dolphin.graphics25@gmail.com</div></span></div>
      <div class="mini mt">🕘 <span><b>Horario</b><div class="mu">Lunes a Sábado, 9:00 am – 8:00 pm</div></span></div>
      <div class="card mt" style="background:rgba(238, 42, 123, .12)"><b>💡 Tip</b><p class="mu" style="margin:6px 0 0">Para cotizar más rápido indícanos producto, medida y si necesitas envío o instalación.</p></div>
    </div></div>`,
  login: () => `<div class="login-shell reveal">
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
      <p class="kicker">Mi cuenta</p><h2 style="margin-top:0">Bienvenido de nuevo</h2><p class="mu">Ingresa para ver tus cotizaciones y pedidos.</p>
      <form onsubmit="event.preventDefault();doLogin('client')">
        <label>Correo<input id="le" type="email" required placeholder="tucorreo@ejemplo.com"></label>
        <label>Contraseña<input id="lp" type="password" required placeholder="Tu contraseña"></label>
        <p class="er" id="ler"></p>
        <button class="btn p" type="submit" style="width:100%;justify-content:center">Ingresar</button>
      </form>
      <p class="help mt">¿No tienes cuenta? <a href="#" onclick="go('register');return false" style="color:var(--m2);font-weight:800">Crear cuenta</a></p>
    </div>
  </div>`,
  client: () => {
    const u = S.user || {}, name = u.name || 'Cliente', mail = u.mail || '';
    const initials = name.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
    const orders = O.filter(o => o.type === 'ped'), quotes = O.filter(o => o.type === 'cot');
    const pending = orders.filter(o => /pend|proce|fab|revis/i.test(o.st || '')).length;
    const done = orders.filter(o => /entreg|listo|enviado/i.test(o.st || '')).length;
    const rows = (S.tab === 'cot' ? quotes : orders).map(orow).join('') || `<tr><td colspan="6" class="mu">Aún no tienes registros aquí. ¡Haz tu primera cotización!</td></tr>`;
    return `<div class="account-hero"><div style="display:flex;gap:16px;align-items:center"><div class="avatar">${esc(initials || 'DG')}</div><div><p class="kicker" style="margin:0 0 6px">Mi cuenta</p><h1 style="margin:0">Hola, <span class="grad2">${esc(name.split(' ')[0] || 'cliente')}</span> 👋</h1><p class="mu" style="margin:4px 0 0">${esc(mail)}</p></div></div><button class="btn o sm" onclick="logout()">Cerrar sesión</button></div>
      <div class="stats reveal mt">${[[orders.length, 'Pedidos'], [quotes.length, 'Cotizaciones'], [pending, 'En proceso'], [done, 'Entregados / listos']].map(x => `<div class="stat"><div class="num">${x[0]}</div><div class="mu">${x[1]}</div></div>`).join('')}</div>
      <div class="card reveal mt"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Mis registros</h3><div class="row"><button class="btn ${S.tab !== 'cot' ? 'p' : 'o'} sm" onclick="S.tab='ped';render()">Pedidos</button><button class="btn ${S.tab === 'cot' ? 'p' : 'o'} sm" onclick="S.tab='cot';render()">Cotizaciones</button><button class="btn gbtn sm" onclick="quote()">+ Nueva cotización</button></div></div><div class="tw mt"><table><thead><tr><th>Código</th><th>Producto</th><th>Fecha</th><th>Estado</th><th>Total</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>
      <div class="g mt"><div class="card reveal"><h3>📦 ¿Necesitas algo nuevo?</h3><p class="mu">Cotiza en minutos y recibe atención personalizada.</p><button class="btn p" onclick="quote()">Cotizar ahora</button></div><div class="card reveal"><h3>💬 Ayuda rápida</h3><p class="mu">¿Dudas con tu pedido? Escríbenos y te atendemos.</p><a class="btn o" href="https://wa.me/51969104757" target="_blank" rel="noopener">Hablar por WhatsApp</a></div></div>
      <div class="card reveal mt" style="display:none"><label>Nombre<input id="pn" value="${esc(name)}" disabled></label><label>Correo<input id="pc" value="${esc(mail)}"></label><label>Teléfono<input id="pt" placeholder="999 999 999" oninput="this.value=this.value.replace(/[^0-9]/g,'').slice(0,9)"></label><label>Dirección de entrega<input id="pd"></label><button class="btn p" onclick="toast('Perfil guardado en este navegador')">Guardar</button></div>`;
  },
  order: () => {
    const o = O.find(x => x.id === S.arg);
    if (!o) return '<div class="card">No se encontró el registro.</div>';
    return `<button class="btn o sm" onclick="go('client')">← Mi panel</button><div class="card mt"><h2 style="margin:0">${esc(o.id)}</h2><p>${esc(o.p)} · ${o.date} · ${bd(o.type === 'cot' ? o.qs : o.st)} · ${mo(o.amt)}</p>${o.type === 'ped' ? prog(o.st) : ''}<h3>Historial de revisiones</h3><p>Estado del diseño: ${bd(o.ds)}</p>${hist(o)}</div>`;
  },
  envios: () => `<h1>Envíos <span class="grad2">a todo el Perú</span></h1><p class="mu" style="font-size:18px;max-width:720px">Fabricamos, protegemos y te lo enviamos o lo recoges. Tú eliges.</p>
    <div class="ship-grid">${[['🏪', 'Recojo en tienda', 'Gratis', 'Recoge en Jr. Grau 721, La Esperanza (Trujillo).', 'pill g'], ['🚚', 'Envío por agencia', 'A nivel nacional', 'Enviamos por Shalom, Olva o Marvisur.', 'pill y'], ['🛠️', 'Fabricación + instalación', 'En Trujillo', 'Letreros y estructuras instalados en tu local.', 'pill m'], ['📍', 'Instalación coordinada', 'Según proyecto', 'Puntos acordados para proyectos especiales.', 'pill']].map(x => `<article class="card reveal ship"><div class="big">${x[0]}</div><span class="${x[4]}">${x[2]}</span><h3 style="margin:10px 0 6px">${x[1]}</h3><p class="mu" style="margin:0">${x[3]}</p></article>`).join('')}</div>
    <h2 class="reveal">¿Cómo llega tu pedido?</h2><div class="timeline reveal">${[['1', 'Confirmas', 'Apruebas tu cotización.'], ['2', 'Fabricamos', 'Producimos tu pieza con el acabado elegido.'], ['3', 'Protegemos', 'Empacamos seguro para que llegue perfecto.'], ['4', 'Recibes', 'Recojo en tienda o envío por agencia.']].map(x => `<div class="tl"><span class="pill y">Paso ${x[0]}</span><b>${x[1]}</b><div class="mu" style="font-size:13px">${x[2]}</div></div>`).join('')}</div>
    <div class="g mt"><div class="card reveal"><h3>🚛 Agencias aliadas</h3><p class="mu">Trabajamos con agencias confiables para llegar a todo el Perú.</p><div class="row"><span class="mini">📦 Shalom</span><span class="mini">📦 Olva Courier</span><span class="mini">📦 Marvisur</span></div><button class="btn p mt" onclick="quote()">Cotizar con envío</button></div><div class="card reveal"><h3>✅ Recomendaciones</h3><ul class="mu" style="margin:0;padding-left:18px"><li>Revisa tu producto al recogerlo en agencia.</li><li>Guarda tu código de seguimiento.</li><li>Productos grandes: coordinación previa.</li></ul></div></div>`,
  admin: () => {
    const T = ['Dashboard', 'Pedidos', 'Cotizaciones', 'Clientes', 'Catálogo', 'Tarifas', 'Producción', 'Envíos', 'Reportes'];
    return `<p class="kicker">Panel administrativo</p><h1 style="margin-top:0">Hola, <span class="grad2">${esc((S.user || {}).name || 'Administrador')}</span></h1><div class="adm"><aside>${T.map(t => `<button class="btn ${S.adm === t ? 'p' : 'o'} sm" onclick="S.adm='${esc(t)}';render()">${t}</button>`).join('')}<button class="btn dg sm" onclick="logout()">Salir</button></aside><section>${(A[S.adm] || A.Dashboard)()}</section></div>`;
  }
};

/* ---------------- Panel administrativo ---------------- */

const A = {
  Dashboard: () => {
    const c = s => O.filter(o => o.st === s).length;
    return `<div class="g">${[['Solicitudes pendientes', O.filter(o => o.qs === 'Pendiente').length], ['Por responder', c('Solicitud recibida') + c('Cotización en revisión')], ['En fabricación', c('En fabricación')], ['Preparados para envío', c('Preparado para despacho')], ['Entregados', c('Entregado')]].map(x => `<div class="card"><div class="kpi">${x[1]}</div>${x[0]}</div>`).join('')}</div><h3>Actividad reciente</h3>${tb(['Código', 'Cliente', 'Producto', 'Estado', 'Importe'], 'r1', O.slice(0, 6).map(o => `<tr><td>${esc(o.id)}</td><td>${esc(o.cl)}</td><td>${esc(o.p)}</td><td>${bd(o.type === 'cot' ? o.qs : o.st)}</td><td>${mo(o.amt)}</td></tr>`).join('') || none(5))}`;
  },
  Pedidos: () => `<div class="row"><label style="flex:2;min-width:160px">Buscar<input value="${esc(S.pf.q)}" oninput="S.pf.q=this.value;$('#pl').innerHTML=prow()"></label><label style="flex:1;min-width:140px">Estado<select onchange="S.pf.s=this.value;$('#pl').innerHTML=prow()">${['Todos', ...ST].map(s => `<option ${s === S.pf.s ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>` + tb(['Código', 'Cliente', 'Producto', 'Estado', 'Importe', 'Acciones'], 'pl', prow()),
  Cotizaciones: () => tb(['Código', 'Cliente', 'Producto', 'Estado', 'Importe', 'Acción'], 'cl', O.filter(o => o.type === 'cot').map(o => `<tr><td>${o.id}</td><td>${esc(o.cl)}</td><td>${esc(o.p)}</td><td>${bd(o.qs)}</td><td>${mo(o.amt)}</td><td><button class="btn o sm" onclick="om('${esc(o.id)}')">Detalle</button></td></tr>`).join('') || none(6)),
  Clientes: () => tb(['Cliente', 'Registros', 'Acción'], 'cn', [...new Set(O.map(o => o.cl))].map(c => `<tr><td>${esc(c)}</td><td>${O.filter(o => o.cl === c).length}</td><td><button class="btn o sm" onclick="S.pf.q='${esc(c)}';S.adm='Pedidos';render()">Ver pedidos</button></td></tr>`).join('') || none(3)),
  'Catálogo': () => {
    const rows = P.map(p => `<tr>
      <td><div class="row" style="gap:10px;align-items:center"><img src="${esc((typeof pimg==='function'?pimg(p):(p.img||'/img/portada.jpg')))}" alt="${esc(p.n)}" style="width:52px;height:52px;object-fit:cover;border-radius:12px;border:1px solid var(--ln)"><div><b>${esc(p.n)}</b><div class="mu" style="font-size:12px">${esc(p.id)} · ${esc(p.c)}</div></div></div></td>
      <td>${p.r ? money(p.r) + ' / m²' : 'A cotizar'}</td>
      <td class="row" style="gap:6px"><button class="btn o sm" onclick="go('product','${esc(p.id)}')">Ver</button><button class="btn o sm" onclick="editProd('${esc(p.id)}')">Editar</button><button class="btn dg sm" onclick="delProd('${esc(p.id)}')">Eliminar</button></td>
    </tr>`).join('');
    return `<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><div><h3 style="margin:0">Productos del catálogo</h3><p class="mu" style="margin:4px 0 0">Agrega o edita productos y cambia su imagen. Puedes arrastrar una foto directamente.</p></div><button class="btn p sm" onclick="editProd('')">+ Nuevo producto</button></div>`
      + tb(['Producto','Tarifa','Acciones'], 'ct', rows || none(3));
  },
  'Categorías': () => tb(['Categoría', 'Productos', 'Acción'], 'cg', CATS.map(c => `<tr><td>${esc(c[0])}</td><td>${P.filter(p => p.c === c[0]).length}</td><td><button class="btn o sm" onclick="setCat('${esc(c[0])}')">Ver catálogo</button></td></tr>`).join('')),

  Materiales: () => '<p class="mu">Opciones de ejemplo por confirmar con la empresa.</p>' + tb(['Producto', 'Campo', 'Opciones'], 'mt', P.flatMap(p => p.f.filter(f => f[3] && f[3].length > 2 && f[0] !== 'inst').map(f => `<tr><td>${esc(p.n)}</td><td>${esc(f[1])}</td><td>${f[3].map(esc).join(', ')}</td></tr>`)).join('')),
  Tarifas: () => tb(['Producto', 'Tarifa', 'Acción'], 'tf', P.filter(p => p.r).map(p => `<tr><td>${esc(p.n)}</td><td>${money(p.r)} / m²</td><td><button class="btn o sm" onclick="editP('${esc(p.id)}')">Editar</button></td></tr>`).join('')) + `<div class="card mt" style="max-width:420px"><h3>Envío por agencia</h3>${Object.keys(SH).map(k => `<label>${k} (S/)<input type="number" min="0" id="sh-${k.replace(' ', '_')}" value="${SH[k]}"></label>`).join('')}<button class="btn p mt" onclick="saveSH()">Guardar</button></div>`,
  Producción: () => tb(['Código', 'Producto', 'Estado', 'Acción'], 'pd', O.filter(o => o.type === 'ped' && ST.indexOf(o.st) < 8).map(o => `<tr><td>${o.id}</td><td>${esc(o.p)}</td><td>${bd(o.st)}</td><td><button class="btn p sm" onclick="adv('${esc(o.id)}')">Avanzar estado</button></td></tr>`).join('') || none(4)),
  Diseños: () => tb(['Código', 'Producto', 'Diseño', 'Acción'], 'ds', O.map(o => `<tr><td>${esc(o.id)}</td><td>${esc(o.p)}</td><td>${bd(o.ds)}</td><td><button class="btn o sm" onclick="modal('<h3>${esc(o.id)}</h3>'+hist(O.find(x=>x.id==='${esc(o.id)}')))">Historial</button></td></tr>`).join('') || none(4)),
  Envíos: () => tb(['Código', 'Agencia', 'Guía', 'Estado', 'Acción'], 'sh', O.filter(o => o.type === 'ped').map(o => `<tr><td>${o.id}</td><td>${esc(o.ag || '—')}</td><td>${esc(o.guia || '—')}</td><td>${bd(o.st)}</td><td><button class="btn o sm" onclick="desp('${esc(o.id)}')">Despachar</button></td></tr>`).join('') || none(5)),
  Reportes: () => `<div class="card">${ST.map(s => { const n = O.filter(o => o.st === s).length; return `<div class="row" style="align-items:center"><span style="width:200px">${s}</span><div style="background:var(--c);height:10px;border-radius:5px;width:${n * 40}px"></div> ${n}</div>`; }).join('')}</div>`,
  Configuración: () => '<div class="card"><label>Razón social<input value="Dolphin Graphic S.A.C."></label><label>Teléfonos<input value="969 104 757"></label><label>Dirección<input value="Jr. Grau 721, La Esperanza, Trujillo"></label></div>'
};

render();
