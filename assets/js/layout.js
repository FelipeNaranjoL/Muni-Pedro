
// Inyecta header, footer, modal y reproductor en TODAS las páginas.
// Cada página debe tener <body data-page="inicio|tramites|ruta-patria|noticias|contacto">
(() => {
  const page = document.body.dataset.page || 'inicio';
  const NAV = [
    ['/index.html', 'Inicio', 'inicio'],
    ['/tramites.html', 'Trámites y Servicios', 'tramites'],
    ['/noticias.html', 'Noticias', 'noticias'],
    ['/contacto.html', 'Contacto', 'contacto']
  ];

  // El footer sí conserva el enlace a Ruta de la Patria
  const FOOTER_NAV = [...NAV];
  FOOTER_NAV.splice(2, 0, ['/ruta-patria.html', 'Ruta de la Patria', 'ruta-patria']);

  // Submenú "Municipalidad"
  const MUNI = [
    ['/autoridades.html', 'Autoridades', 'autoridades', 'fa-user-tie'],
    ['/oficinas-municipales.html', 'Oficinas Municipales', 'oficinas', 'fa-building-columns']
  ];
  const muniActive = MUNI.some((m) => m[2] === page);

  const logo = (c, cls) => `<svg class="${cls}" viewBox="0 0 260 112" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logo Municipalidad de El Monte"><circle cx="172" cy="34" r="21" fill="#FFD500"/><path d="M56 54V42L70 34V22H65V18H70V11H74V18H79V22H74V34L88 42V50L106 58L136 42C142 39 148 40 153 44L165 53L177 48C182 46 187 47 192 50L224 64" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M69 27C69 25.3431 70.3431 24 72 24C73.6569 24 75 25.3431 75 27V32H69V27Z" fill="${c}"/><text x="24" y="84" fill="${c}" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="40" letter-spacing="-0.5">El Monte</text><path d="M52 94C95 85 140 87 185 95" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M156 91C182 86 205 87 226 92" stroke="#FFD500" stroke-width="4.5" stroke-linecap="round"/><line x1="28" y1="104" x2="44" y2="104" stroke="#FFD500" stroke-width="2.5" stroke-linecap="round"/><text x="130" y="107" text-anchor="middle" fill="${c}" font-family="'Montserrat',sans-serif" font-weight="700" font-size="8.5" letter-spacing="2.2">DONDE NACE LA PATRIA</text><line x1="216" y1="104" x2="232" y2="104" stroke="#FFD500" stroke-width="2.5" stroke-linecap="round"/></svg>`;

  // ---- LOGO OFICIAL ----------------------------------------------------------
  // Archivo en /assets/img/logo/ (en el VPS mayúsculas y minúsculas importan).
  // Si el archivo no carga, se muestra automáticamente el logo vectorial de respaldo.
  const LOGO_SRC = '/assets/img/logo/Logotest.png';
  const LOGO_FOOTER_SRC = '/assets/img/logo/Logotest.png';

  // Tu PNG es un lienzo cuadrado con mucho margen transparente: el texto ocupa solo el centro.
  // LOGO_TRIM recorta ese margen por CSS.
  // Si recortas los márgenes del PNG en un editor, pon LOGO_TRIM = null.
  const LOGO_TRIM = { l: 0.14, t: 0.28, w: 0.70, h: 0.395 };

  const LOGO_H = 'h-14 sm:h-[4.25rem]';
  const LOGO_HOVER = 'group-hover:scale-[1.15]';

  // Footer: logo PNG sin placa blanca de fondo.
  const LOGO_FOOTER_MODE = 'white';
  const LOGO_FOOTER_H = 'h-20 sm:h-24';

  window.__logoFb = (c, cls) => logo(c, cls);
  const ONERR = "var w=this.closest('[data-logo]');w.outerHTML=window.__logoFb(w.dataset.fb,w.dataset.fbcls)";

  const logoBox = (src, hCls, fb, extra = '') => {
    const alt = 'Logo Municipalidad de El Monte';

    if (!LOGO_TRIM) {
      return `<img data-logo data-fb="${fb}" data-fbcls="${hCls} w-auto" src="${src}" alt="${alt}" class="${hCls} w-auto object-contain ${extra}" decoding="async" onerror="${ONERR}">`;
    }

    const { l, t, w, h } = LOGO_TRIM;
    const pct = (n) => `${(n * 100).toFixed(2)}%`;

    return `<span data-logo data-fb="${fb}" data-fbcls="${hCls} w-auto" class="relative inline-block shrink-0 overflow-hidden align-top ${hCls} ${extra}" style="aspect-ratio:${(w / h).toFixed(3)}"><img src="${src}" alt="${alt}" decoding="async" draggable="false" style="position:absolute;max-width:none;width:${pct(1 / w)};left:-${pct(l / w)};top:-${pct(t / h)}" onerror="${ONERR}"></span>`;
  };

  // Ambos identificadores se muestran juntos: el logo oficial (archivo) y
  // el logo institucional El Monte (SVG generado directamente por código).
  const logoHeader = `<span class="inline-flex items-center gap-3 sm:gap-4">${logoBox(LOGO_SRC, LOGO_H, '#0039A6', `origin-left transition-transform duration-300 ${LOGO_HOVER}`)}<span class="h-10 sm:h-12 w-px bg-slate-200" aria-hidden="true"></span>${logo('#0039A6', 'h-12 sm:h-14 w-auto')}</span>`;

  const footerSrc = LOGO_FOOTER_SRC || LOGO_SRC;

  // CAMBIO: se elimina el contenedor blanco que rodeaba al PNG.
  const footerImageLogo = logoBox(
    footerSrc,
    LOGO_FOOTER_H,
    '#FFFFFF'
  );

  const logoFooter = `<div class="flex flex-wrap items-center gap-4 sm:gap-5">${footerImageLogo}<span class="hidden sm:block h-16 w-px bg-white/30" aria-hidden="true"></span>${logo('#FFFFFF', 'h-16 sm:h-20 w-auto')}</div>`;

  const deskLink = ([href, label, key]) =>
    `<a href="${href}" ${page === key ? 'aria-current="page"' : ''} class="transition ${page === key ? 'text-patria-blue border-b-2 border-patria-yellow pb-1' : 'hover:text-patria-blue'}">${label}</a>`;

  const mobLink = ([href, label, key]) =>
    `<a href="${href}" data-close-menu ${page === key ? 'aria-current="page"' : ''} class="block px-4 py-2.5 rounded-xl font-semibold ${page === key ? 'bg-blue-50 text-patria-blue' : 'text-slate-700 hover:bg-blue-50 hover:text-patria-blue'}">${label}</a>`;

  const deskMuni = `<div class="relative group">
    <button type="button" aria-haspopup="true" class="inline-flex items-center gap-1.5 transition ${muniActive ? 'text-patria-blue border-b-2 border-patria-yellow pb-1' : 'hover:text-patria-blue'}">Municipalidad <i class="fa-solid fa-chevron-down text-[10px] transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true"></i></button>
    <div class="absolute left-1/2 -translate-x-1/2 top-full pt-3 hidden group-hover:block group-focus-within:block z-50">
      <div class="w-60 rounded-2xl bg-white border border-slate-200 shadow-card-hover p-2">
        ${MUNI.map(([h, l, k, ic]) => `<a href="${h}" ${page === k ? 'aria-current="page"' : ''} class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${page === k ? 'bg-blue-50 text-patria-blue' : 'text-slate-700 hover:bg-blue-50 hover:text-patria-blue'}"><span class="w-8 h-8 rounded-lg bg-blue-50 text-patria-blue flex items-center justify-center"><i class="fa-solid ${ic}" aria-hidden="true"></i></span>${l}</a>`).join('')}
      </div>
    </div>
  </div>`;

  const mobMuni = `<details ${muniActive ? 'open' : ''} class="group rounded-xl ${muniActive ? 'bg-blue-50' : ''}">
    <summary class="flex items-center justify-between px-4 py-2.5 rounded-xl font-semibold cursor-pointer list-none [&::-webkit-details-marker]:hidden ${muniActive ? 'text-patria-blue' : 'text-slate-700 hover:bg-blue-50 hover:text-patria-blue'}">Municipalidad <i class="fa-solid fa-chevron-down text-xs transition-transform group-open:rotate-180" aria-hidden="true"></i></summary>
    <div class="pl-4 pb-1 space-y-1">${MUNI.map(([h, l, k, ic]) => `<a href="${h}" data-close-menu ${page === k ? 'aria-current="page"' : ''} class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold ${page === k ? 'text-patria-blue' : 'text-slate-700 hover:bg-blue-50 hover:text-patria-blue'}"><i class="fa-solid ${ic} text-patria-blue w-4" aria-hidden="true"></i>${l}</a>`).join('')}</div>
  </details>`;

  const deskNav = [deskLink(NAV[0]), deskMuni, ...NAV.slice(1).map(deskLink)].join('');
  const mobNav = [mobLink(NAV[0]), mobMuni, ...NAV.slice(1).map(mobLink)].join('');

  const header = `
<header id="top-nav" class="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
  <div class="bg-patria-blue text-white text-xs py-1.5 px-4">
    <div class="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
      <div class="flex items-center gap-4">
        <span class="inline-flex items-center gap-1.5 font-medium"><i class="fa-solid fa-phone text-patria-yellow" aria-hidden="true"></i> Mesa Central:
          <a href="tel:+56225609700" class="underline hover:text-patria-yellow">2 2560 9700</a></span>
        <span class="hidden md:inline-flex items-center gap-1.5 text-blue-100"><i class="fa-regular fa-clock text-patria-yellow" aria-hidden="true"></i> Lun a Vie: 08:30 – 14:00 hrs</span>
      </div>
      <div class="flex items-center gap-3">
        <button type="button" data-tramite="transparencia" class="hover:text-patria-yellow transition font-medium inline-flex items-center gap-1 cursor-pointer"><i class="fa-solid fa-scale-balanced text-patria-yellow" aria-hidden="true"></i> Transparencia Activa</button>
        <span class="text-blue-400" aria-hidden="true">|</span>
        <a href="/contacto.html#emergencias" class="text-patria-yellow font-bold hover:underline inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-patria-red inline-block"></span> Emergencias</a>
      </div>
    </div>
  </div>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
    <a href="/ruta-patria.html" class="flex items-center group focus:outline-none -ml-2 sm:-ml-3 lg:-ml-4" aria-label="Municipalidad de El Monte: ir a Ruta de la Patria">${logoHeader}</a>
    <nav aria-label="Navegación principal" class="hidden lg:flex items-center gap-5 xl:gap-7 font-semibold text-sm text-slate-700">${deskNav}</nav>
    <div class="flex items-center gap-2.5">
      <button type="button" data-action="start-tour" id="nav-tour-btn" class="inline-flex items-center gap-2 bg-patria-yellow hover:bg-yellow-400 text-patria-blue font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-yellow-glow transition transform hover:-translate-y-0.5 cursor-pointer">
        <span class="w-6 h-6 rounded-full bg-patria-blue text-white flex items-center justify-center text-[10px]"><i class="fa-solid fa-play ml-0.5" aria-hidden="true"></i></span><span class="hidden sm:inline lg:hidden xl:inline">Recorrido en Video</span>
      </button>
      <button type="button" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-menu" class="lg:hidden p-2.5 rounded-xl text-patria-blue hover:bg-blue-50 focus:outline-none cursor-pointer" aria-label="Abrir menú"><i class="fa-solid fa-bars text-xl" aria-hidden="true"></i></button>
    </div>
  </div>
  <div id="mobile-menu" class="hidden lg:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-5 space-y-2 shadow-lg">${mobNav}</div>
</header>`;

  const footer = `
<footer class="bg-patria-blue text-white pt-14 pb-24 border-t-4 border-patria-yellow">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="grid md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
      <div class="md:col-span-5 space-y-4">${logoFooter}
        <p class="text-blue-100 text-xs sm:text-sm max-w-sm leading-relaxed">Ilustre Municipalidad de El Monte. Uniendo patrimonio histórico, cercanía comunitaria y gestión digital moderna al servicio de nuestros vecinos.</p></div>
      <div class="md:col-span-3 space-y-2.5 text-sm"><h5 class="font-baloo text-lg font-bold text-patria-yellow">Navegación</h5>
        <ul class="space-y-2 text-blue-100 text-xs sm:text-sm">${FOOTER_NAV.map(([h, l]) => `<li><a href="${h}" class="hover:text-white transition">${l}</a></li>`).join('')}
        <li><a href="/ruta-patria.html#salidas-pedagogicas" class="hover:text-white transition">Salidas Pedagógicas</a></li>
        ${MUNI.map(([h, l]) => `<li><a href="${h}" class="hover:text-white transition">${l}</a></li>`).join('')}</ul></div>
      <div class="md:col-span-4 space-y-2.5 text-sm"><h5 class="font-baloo text-lg font-bold text-patria-yellow">Transparencia y Normativa</h5>
        <ul class="space-y-2 text-blue-100 text-xs sm:text-sm">
          <li><button type="button" data-tramite="transparencia" class="hover:text-white transition cursor-pointer">Transparencia Activa (Ley 20.285)</button></li>
          <li><button type="button" data-tramite="transparencia" class="hover:text-white transition cursor-pointer">Solicitar Información Pública</button></li>
          <li><button type="button" data-tramite="ordenanzas" class="hover:text-white transition cursor-pointer">Ordenanzas Municipales y PLADECO</button></li>
          <li><a href="https://www.mercadopublico.cl" target="_blank" rel="noopener noreferrer" class="hover:text-white transition">Licitaciones en Mercado Público</a></li></ul></div>
    </div>
    <div class="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-blue-200">
      <p>© 2026 Ilustre Municipalidad de El Monte — Todos los derechos reservados.</p>
      <p>Propuesta de Modernización Digital • Identidad Visual <span class="text-patria-yellow font-semibold">Ruta de la Patria / Agencia Manzanilla</span></p>
    </div>
  </div>
</footer>`;

  const overlays = `
<div id="video-tour-player" role="region" aria-label="Reproductor de recorrido guiado en video" class="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-3xl z-50 hidden">
  <div class="bg-[#0B1736]/95 backdrop-blur-lg text-white rounded-3xl p-4 sm:p-5 shadow-2xl border-2 border-patria-yellow">
    <div class="flex items-start gap-3 mb-3">
      <span class="bg-patria-red text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1.5 shrink-0 mt-0.5"><span class="w-2 h-2 rounded-full bg-white animate-pulse"></span> REC TOUR</span>
      <p id="tour-subtitle" aria-live="polite" class="text-xs sm:text-sm font-medium text-white leading-snug"></p>
    </div>
    <div id="tour-progress-track" class="w-full bg-white/20 h-2 rounded-full overflow-hidden mb-3 cursor-pointer"><div id="tour-progress-bar" class="bg-patria-yellow h-full w-0 transition-all duration-300"></div></div>
    <div class="flex items-center justify-between gap-2 text-xs">
      <div class="flex items-center gap-2">
        <button type="button" id="tour-play-pause-btn" class="bg-patria-yellow text-patria-blue hover:bg-yellow-300 font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition cursor-pointer"><i class="fa-solid fa-pause" aria-hidden="true"></i> <span>Pausar</span></button>
        <button type="button" id="tour-prev-btn" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer" aria-label="Escena anterior"><i class="fa-solid fa-backward-step" aria-hidden="true"></i></button>
        <button type="button" id="tour-next-btn" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer" aria-label="Siguiente escena"><i class="fa-solid fa-forward-step" aria-hidden="true"></i></button>
        <span id="tour-timer" class="font-mono text-blue-200 ml-1">00:00 / 00:45</span>
      </div>
      <div class="flex items-center gap-3"><span id="tour-step-label" class="hidden sm:inline text-patria-yellow font-bold"></span>
        <button type="button" id="tour-stop-btn" class="text-slate-300 hover:text-white font-semibold px-2.5 py-1 rounded-lg hover:bg-white/10 transition cursor-pointer"><i class="fa-solid fa-xmark mr-1" aria-hidden="true"></i> Cerrar</button></div>
    </div>
  </div>
</div>
<div id="tramite-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" class="fixed inset-0 z-50 hidden bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
  <div data-modal-dialog class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-t-8 border-patria-blue relative">
    <button type="button" data-close-tramite class="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer" aria-label="Cerrar ventana"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    <span id="modal-tag" class="inline-block bg-patria-lightyellow text-patria-blue font-bold text-xs px-3 py-1 rounded-full mb-2">Servicio Municipal</span>
    <h3 id="modal-title" class="font-baloo text-2xl sm:text-3xl font-extrabold text-patria-blue"></h3>
    <p id="modal-desc" class="text-slate-600 text-sm mt-2 leading-relaxed"></p>
    <div class="mt-5 bg-slate-50 rounded-2xl p-4 border border-slate-200/80"><h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Requisitos y Documentación:</h4><ul id="modal-reqs" class="space-y-1.5 text-xs sm:text-sm text-slate-700"></ul></div>
    <div class="mt-6 flex flex-col sm:flex-row gap-3">
      <a id="modal-action-link" href="/contacto.html" data-close-tramite class="flex-1 bg-patria-blue hover:bg-patria-darkblue text-white font-bold py-3 px-5 rounded-xl text-center text-sm transition">Gestionar / Solicitar Orientación</a>
      <button type="button" data-close-tramite class="py-3 px-5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition cursor-pointer">Cerrar</button>
    </div>
  </div>
</div>
${page === 'ruta-patria' ? `<div id="image-popup" role="dialog" aria-modal="true" aria-label="Imagen ampliada del hito patrimonial" class="hidden fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm items-center justify-center p-4">
  <button type="button" id="close-image-popup-btn" class="absolute top-5 right-5 text-white text-3xl hover:text-yellow-400 transition cursor-pointer" aria-label="Cerrar imagen"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
  <img id="image-popup-content" src="" alt="Imagen ampliada del hito patrimonial" decoding="async" class="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"></div>` : ''}`;

  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer + overlays);
})();
