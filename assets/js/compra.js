// ============================================================================================
// COMPRA DE ENTRADAS: botón → popup para elegir tickets → popup de "compra finalizada".
// Cualquier elemento con el atributo  data-comprar  abre el popup (ver ruta-patria.html).
//
// ⚠ IMPORTANTE: por ahora el pago es SIMULADO (no cobra y no envía correos). Para que sea real
//   hace falta un servidor + pasarela de pago (ver PAGO_ENDPOINT más abajo).
// ============================================================================================
(() => {
  // ───────── CONFIGURACIÓN (lo único que normalmente necesitas cambiar) ─────────
  const TICKETS = [
    { id: 'adulto', nombre: 'Adultos', singular: 'adulto', precio: 9000 },   // 👈 precio adultos
    { id: 'nino',   nombre: 'Niños',   singular: 'niño',   precio: 6500 }    // 👈 precio niños
  ];
  const MAX_POR_CATEGORIA = 10;       // máximo de entradas por categoría en una compra
  const MODO_DEMO = true;             // true = avisa en la confirmación que es una simulación. Ponlo en false cuando el pago sea real
  const PAGO_ENDPOINT = null;         // ej: '/api/comprar'. Si lo defines, se envía la orden (POST JSON) a tu servidor
  // ──────────────────────────────────────────────────────────────────────────────

  const clp = (n) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const etiqueta = (nombre, singular, n) => (n === 1 ? singular : nombre.toLowerCase());
  const cant = Object.fromEntries(TICKETS.map((t) => [t.id, 0]));

  const filas = TICKETS.map((t) => `
    <div class="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] items-center gap-x-6 gap-y-3 py-4 border-b border-slate-100">
      <p class="font-bold text-slate-900 uppercase text-sm tracking-wide">${esc(t.nombre)}</p>
      <p class="text-sm font-semibold text-slate-600 text-right sm:text-left">${clp(t.precio)}</p>
      <div class="col-span-2 sm:col-span-1 flex items-stretch justify-self-end w-40 border border-slate-200 rounded-xl overflow-hidden bg-white">
        <button type="button" data-compra-menos="${t.id}" class="w-11 h-11 flex items-center justify-center text-patria-blue hover:bg-blue-50 transition cursor-pointer disabled:text-slate-300 disabled:cursor-default disabled:hover:bg-transparent" aria-label="Quitar una entrada de ${esc(t.nombre)}"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
        <output data-compra-cant="${t.id}" class="flex-1 flex items-center justify-center font-bold text-slate-900" aria-live="polite">0</output>
        <button type="button" data-compra-mas="${t.id}" class="w-11 h-11 flex items-center justify-center text-patria-blue hover:bg-blue-50 transition cursor-pointer disabled:text-slate-300 disabled:cursor-default disabled:hover:bg-transparent" aria-label="Agregar una entrada de ${esc(t.nombre)}"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
      </div>
    </div>`).join('');

  const html = `
<div id="compra-modal" role="dialog" aria-modal="true" aria-labelledby="compra-titulo" class="fixed inset-0 z-[60] hidden bg-slate-900/60 backdrop-blur-sm items-center justify-center p-4">
  <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border-t-8 border-patria-blue relative">
    <button type="button" data-compra-cerrar class="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer" aria-label="Cerrar ventana"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>

    <span class="inline-block bg-patria-lightyellow text-patria-blue font-bold text-xs px-3 py-1 rounded-full mb-2">Ruta de la Patria</span>
    <h3 id="compra-titulo" class="font-baloo text-2xl sm:text-3xl font-extrabold text-patria-blue">Comprar entradas</h3>
    <p class="text-slate-600 text-sm mt-2 leading-relaxed">Elige cuántas entradas necesitas por categoría (máximo ${MAX_POR_CATEGORIA} por categoría).</p>

    <form id="compra-form" class="mt-6">
      <div class="hidden sm:grid grid-cols-[1fr_auto_auto] gap-x-6 pb-3 border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500">
        <span>Ticket</span><span>Precio</span><span class="w-40 text-center">Selecciona cantidad</span>
      </div>
      ${filas}

      <div class="mt-5 flex items-center justify-between gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total a pagar</p>
          <p id="compra-detalle" class="text-xs text-slate-500 mt-0.5">Aún no has seleccionado entradas</p>
        </div>
        <p id="compra-total" class="font-baloo text-3xl font-extrabold text-patria-blue">${clp(0)}</p>
      </div>

      <div class="mt-5">
        <label for="compra-email" class="block text-xs font-bold text-slate-700 mb-1.5">Correo electrónico donde recibirás tu QR *</label>
        <input id="compra-email" type="email" required autocomplete="email" placeholder="correo@ejemplo.cl" class="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-patria-blue focus:ring-2 focus:ring-patria-blue/15">
      </div>
      <p id="compra-error" role="alert" class="hidden mt-3 text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"></p>

      <div class="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
        <button type="button" data-compra-cerrar class="py-3 px-5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition cursor-pointer">Cancelar</button>
        <button type="submit" id="compra-pagar" disabled class="py-3 px-7 rounded-xl bg-patria-blue hover:bg-patria-darkblue text-white font-bold text-sm transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-patria-blue">
          <i class="fa-solid fa-lock text-patria-yellow text-xs" aria-hidden="true"></i><span id="compra-pagar-txt">Pagar</span>
        </button>
      </div>
    </form>
  </div>
</div>

<div id="compra-ok" role="dialog" aria-modal="true" aria-labelledby="compra-ok-titulo" class="fixed inset-0 z-[60] hidden bg-slate-900/60 backdrop-blur-sm items-center justify-center p-4">
  <div class="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border-t-8 border-patria-yellow text-center">
    <div class="w-16 h-16 mx-auto rounded-full bg-patria-blue text-patria-yellow flex items-center justify-center text-3xl mb-4"><i class="fa-solid fa-check" aria-hidden="true"></i></div>
    <h3 id="compra-ok-titulo" tabindex="-1" class="font-baloo text-2xl sm:text-3xl font-extrabold text-patria-blue focus:outline-none">¡Compra finalizada de manera satisfactoria!</h3>
    <p class="text-slate-600 text-sm mt-3 leading-relaxed">Le llegará a su correo <strong id="compra-ok-email" class="text-slate-900 break-all"></strong> el <strong>QR</strong> que deberá mostrar en recepción.</p>

    <div class="mt-5 bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-left text-sm">
      <p class="flex justify-between gap-3"><span class="text-slate-500">N° de compra</span><span id="compra-ok-codigo" class="font-mono font-bold text-patria-blue"></span></p>
      <ul id="compra-ok-lineas" class="mt-3 space-y-1.5 text-slate-700"></ul>
      <p class="mt-3 pt-3 border-t border-slate-200 flex justify-between gap-3 font-bold text-slate-900"><span>Total</span><span id="compra-ok-total"></span></p>
    </div>
    <p id="compra-ok-demo" class="hidden mt-4 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">Modo demostración: no se realizó ningún cobro ni se envió ningún correo.</p>

    <button type="button" data-compra-cerrar class="mt-6 w-full py-3 px-5 rounded-xl bg-patria-blue hover:bg-patria-darkblue text-white font-bold text-sm transition cursor-pointer">Entendido</button>
  </div>
</div>`;

  document.body.insertAdjacentHTML('beforeend', html);
  const $ = (id) => document.getElementById(id);
  const modal = $('compra-modal'), ok = $('compra-ok'), form = $('compra-form');
  const total = () => TICKETS.reduce((s, t) => s + cant[t.id] * t.precio, 0);
  const unidades = () => TICKETS.reduce((s, t) => s + cant[t.id], 0);
  let abierto = null, foco = null;

  function pintar() {
    TICKETS.forEach((t) => {
      form.querySelector(`[data-compra-cant="${t.id}"]`).textContent = cant[t.id];
      form.querySelector(`[data-compra-menos="${t.id}"]`).disabled = cant[t.id] <= 0;
      form.querySelector(`[data-compra-mas="${t.id}"]`).disabled = cant[t.id] >= MAX_POR_CATEGORIA;
    });
    const sel = TICKETS.filter((t) => cant[t.id] > 0).map((t) => `${cant[t.id]} ${etiqueta(t.nombre, t.singular, cant[t.id])}`);
    $('compra-detalle').textContent = sel.length ? sel.join(' · ') : 'Aún no has seleccionado entradas';
    $('compra-total').textContent = clp(total());
    $('compra-pagar').disabled = unidades() === 0;
    $('compra-pagar-txt').textContent = unidades() ? `Pagar ${clp(total())}` : 'Pagar';
  }

  function abrir(el) {
    foco = document.activeElement;
    el.classList.remove('hidden'); el.classList.add('flex');
    document.body.style.overflow = 'hidden';
    abierto = el;
  }
  function cerrar() {
    if (!abierto) return;
    abierto.classList.add('hidden'); abierto.classList.remove('flex');
    abierto = null;
    document.body.style.overflow = '';
    if (foco && foco.focus) foco.focus();
  }

  function abrirCompra() {
    TICKETS.forEach((t) => { cant[t.id] = 0; });
    form.reset(); $('compra-error').classList.add('hidden');
    $('compra-pagar').disabled = true;
    pintar(); abrir(modal);
    form.querySelector(`[data-compra-mas="${TICKETS[0].id}"]`).focus();
  }

  // Pago: simulado. Con PAGO_ENDPOINT envía la orden a tu servidor (debe responder JSON { codigo })
  async function procesarPago(orden) {
    if (PAGO_ENDPOINT) {
      const r = await fetch(PAGO_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orden) });
      if (!r.ok) throw new Error('El pago no pudo procesarse');
      return r.json();
    }
    await new Promise((res) => setTimeout(res, 1200));
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return { codigo: `ELM-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}` };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (unidades() === 0) return;
    const btn = $('compra-pagar'), txt = $('compra-pagar-txt'), err = $('compra-error');
    const orden = { email: $('compra-email').value.trim(), total: total(),
      items: TICKETS.filter((t) => cant[t.id] > 0).map((t) => ({ id: t.id, nombre: t.nombre, singular: t.singular, cantidad: cant[t.id], precio: t.precio })) };
    err.classList.add('hidden'); btn.disabled = true; txt.textContent = 'Procesando…';
    try {
      const res = await procesarPago(orden);
      $('compra-ok-email').textContent = orden.email;
      $('compra-ok-codigo').textContent = res.codigo || '—';
      $('compra-ok-lineas').innerHTML = orden.items.map((i) =>
        `<li class="flex justify-between gap-3"><span>${i.cantidad} × ${esc(i.cantidad === 1 ? i.singular : i.nombre.toLowerCase())}</span><span>${clp(i.cantidad * i.precio)}</span></li>`).join('');
      $('compra-ok-total').textContent = clp(orden.total);
      $('compra-ok-demo').classList.toggle('hidden', !MODO_DEMO);
      const previo = foco; cerrar(); foco = previo; abrir(ok); $('compra-ok-titulo').focus();
    } catch (_) {
      err.textContent = 'No pudimos procesar tu compra. Inténtalo nuevamente en unos minutos.';
      err.classList.remove('hidden'); pintar();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-comprar]')) { e.preventDefault(); abrirCompra(); return; }
    const mas = e.target.closest('[data-compra-mas]'), menos = e.target.closest('[data-compra-menos]');
    if (mas) { const id = mas.dataset.compraMas; cant[id] = Math.min(MAX_POR_CATEGORIA, cant[id] + 1); pintar(); return; }
    if (menos) { const id = menos.dataset.compraMenos; cant[id] = Math.max(0, cant[id] - 1); pintar(); return; }
    if (e.target.closest('[data-compra-cerrar]') || e.target === modal || e.target === ok) cerrar();
  });

  document.addEventListener('keydown', (e) => {
    if (!abierto) return;
    if (e.key === 'Escape') { cerrar(); return; }
    if (e.key === 'Tab') {   // el foco no se escapa del popup
      const f = [...abierto.querySelectorAll('button:not(:disabled), input, [tabindex="-1"]')].filter((x) => x.offsetParent !== null && x.tabIndex !== -1);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();