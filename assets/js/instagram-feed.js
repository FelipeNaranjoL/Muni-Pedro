// Muestra las últimas publicaciones de Instagram leyendo /instagram.json (archivo estático
// que genera el VPS cada 2 horas). No carga scripts de terceros y solo descarga al acercarse a la sección.
(() => {
  const box = document.getElementById('instagram-feed');
  if (!box) return;

  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const fallback = () => {
    box.innerHTML = '<p class="text-center text-slate-500 text-sm py-10">Por ahora no pudimos cargar las publicaciones. Míralas directamente en nuestro Instagram.</p>';
  };

  const badge = (type) =>
    type === 'VIDEO' ? '<i class="fa-solid fa-play"></i>' : type === 'CAROUSEL_ALBUM' ? '<i class="fa-solid fa-clone"></i>' : '';

  async function load() {
    try {
      const res = await fetch('/instagram.json');
      if (!res.ok) throw new Error('sin feed');
      const { posts } = await res.json();
      if (!posts || !posts.length) throw new Error('vacío');

      box.innerHTML =
        '<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">' +
        posts.map((p) => `
          <a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer"
             class="group relative block aspect-square overflow-hidden rounded-2xl bg-slate-200 shadow-card">
            <img src="${esc(p.img)}" alt="${esc(p.caption || 'Publicación de Instagram')}" loading="lazy" decoding="async"
                 referrerpolicy="no-referrer" class="w-full h-full object-cover transition duration-300 group-hover:scale-105">
            <span class="absolute top-2 right-2 text-white text-sm drop-shadow">${badge(p.type)}</span>
            <span class="absolute inset-x-0 bottom-0 p-3 text-[11px] leading-snug text-white bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition line-clamp-3">${esc(p.caption)}</span>
          </a>`).join('') +
        '</div>';
    } catch (_) {
      fallback();
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { obs.disconnect(); load(); }
    }, { rootMargin: '300px' }).observe(box);
  } else {
    load();
  }
})();
