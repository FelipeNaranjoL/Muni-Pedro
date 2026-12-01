// Instagram en noticias.html — SIN token.
// Muestra publicaciones o reels PÚBLICOS de @muni_elmonte incrustados con el embed oficial de Instagram.
//
// CÓMO ACTUALIZAR: en Instagram abre la publicación > "..." > "Copiar enlace" y pégalo en esta lista
// (de 3 a 6 enlaces es lo ideal; el más reciente primero). Guarda, haz push y listo.
const POSTS = [
  // 'https://www.instagram.com/p/XXXXXXXXXXX/',
  // 'https://www.instagram.com/reel/XXXXXXXXXXX/',
];

(() => {
  const box = document.getElementById('instagram-feed');
  if (!box) return;
  const PROFILE = 'https://www.instagram.com/muni_elmonte/';
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const embeds = () => POSTS.map((u) => {
    const m = String(u).match(/instagram\.com\/(p|reels?|tv)\/([A-Za-z0-9_-]+)/i);
    if (!m) return '';
    const kind = m[1].toLowerCase().startsWith('reel') ? 'reel' : m[1].toLowerCase();
    return `<iframe src="https://www.instagram.com/${kind}/${m[2]}/embed/captioned/" title="Publicación de Instagram de @muni_elmonte"
      loading="lazy" scrolling="no" frameborder="0" allowtransparency="true"
      class="w-full rounded-2xl border border-slate-200 bg-white shadow-card" style="height:640px"></iframe>`;
  }).filter(Boolean);

  const card = () => {
    box.innerHTML = `
      <div class="max-w-2xl mx-auto text-center bg-white rounded-3xl border border-slate-200 shadow-card p-8 sm:p-10">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-patria-blue text-patria-yellow flex items-center justify-center text-3xl mb-4"><i class="fa-brands fa-instagram" aria-hidden="true"></i></div>
        <h3 class="font-baloo text-2xl font-extrabold text-patria-blue">Síguenos en Instagram</h3>
        <p class="text-slate-600 text-sm mt-2">Operativos, actividades y noticias de la comuna, al día en <strong>@muni_elmonte</strong>.</p>
        <a href="${PROFILE}" target="_blank" rel="noopener noreferrer" class="mt-5 inline-flex items-center gap-2 bg-patria-yellow hover:bg-yellow-300 text-patria-blue font-extrabold text-sm px-6 py-3 rounded-xl transition">
          Ver publicaciones <i class="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i></a>
      </div>`;
  };

  async function fromJson() {           // Modo opcional con API/token (ver carpeta vps/): se usa si existe /instagram.json
    try {
      const r = await fetch('/instagram.json');
      if (!r.ok) return false;
      const { posts } = await r.json();
      if (!posts || !posts.length) return false;
      box.innerHTML = '<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">' + posts.map((p) => `
        <a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" class="group relative block aspect-square overflow-hidden rounded-2xl bg-slate-200 shadow-card">
          <img src="${esc(p.img)}" alt="${esc(p.caption || 'Publicación de Instagram')}" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-cover transition duration-300 group-hover:scale-105">
        </a>`).join('') + '</div>';
      return true;
    } catch (_) { return false; }
  }

  async function load() {
    const list = embeds();
    if (list.length) {
      box.innerHTML = '<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">' + list.join('') + '</div>' +
        `<p class="text-center mt-6"><a href="${PROFILE}" target="_blank" rel="noopener noreferrer" class="text-patria-blue font-bold text-sm hover:underline">Ver más en @muni_elmonte <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i></a></p>`;
      return;
    }
    if (!(await fromJson())) card();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '300px' }).observe(box);
  } else { load(); }
})();