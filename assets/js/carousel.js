// Carrusel de la portada (#portada-carousel): una slide a la vez, bucle infinito,
// autoplay, arrastre/deslizar, teclado, puntos y flechas.
(() => {
  const root = document.getElementById('portada-carousel');
  if (!root) return;

  const AUTOPLAY_MS = 5500; // 0 = sin autoplay
  const slides = [...root.querySelectorAll('.cc-slide')];
  const n = slides.length;
  if (n < 3) return;

  const viewport = root.querySelector('.cc-viewport');
  const prev = root.querySelector('.cc-prev');
  const next = root.querySelector('.cc-next');
  const dotsBox = root.querySelector('.cc-dots');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Posición relativa de la slide k respecto de la activa c (…, -1, 0, 1, …) en un bucle circular
  const rel = (k, c) => {
    let d = (((k - c) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  let i = 0, timer = null, startX = null;
  const pos = slides.map((_, k) => rel(k, 0));

  dotsBox.innerHTML = slides.map((_, k) =>
    `<button type="button" aria-label="Ir a la imagen ${k + 1}"></button>`).join('');
  const dots = [...dotsBox.children];

  function render(dir) {
    slides.forEach((s, k) => {
      const d = rel(k, i);
      if (Math.abs(d - pos[k]) > 1) {
        // Salto del bucle: la slide entra desde fuera de pantalla sin cruzarla toda
        s.style.transition = 'none';
        s.style.transform = `translateX(${(d + dir) * 100}%)`;
        void s.offsetWidth;
        s.style.transition = '';
      }
      s.style.transform = `translateX(${d * 100}%)`;
      pos[k] = d;
      s.dataset.active = String(d === 0);
      s.dataset.far = String(Math.abs(d) > 1);
      s.setAttribute('aria-hidden', String(d !== 0));
    });
    dots.forEach((b, k) => {
      b.className = `w-3 h-3 border rounded-full cursor-pointer shadow transition ${k === i ? 'bg-[#fcc105] border-[#fcc105]' : 'bg-white/70 border-white'}`;
    });
  }

  function go(target, dir) {
    const t = ((target % n) + n) % n;
    if (dir === undefined) dir = rel(t, i) >= 0 ? 1 : -1;
    i = t;
    render(dir);
  }

  const play = () => { if (reduce || !AUTOPLAY_MS || timer) return; timer = setInterval(() => go(i + 1, 1), AUTOPLAY_MS); };
  const stop = () => { clearInterval(timer); timer = null; };

  prev.addEventListener('click', () => go(i - 1, -1));
  next.addEventListener('click', () => go(i + 1, 1));
  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', play);
  root.tabIndex = 0;
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(i - 1, -1);
    if (e.key === 'ArrowRight') go(i + 1, 1);
  });

  // Deslizar con el dedo o arrastrar con el mouse; un toque en una slide vecina la lleva al centro
  viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  viewport.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); return; }
    const s = e.target.closest('.cc-slide');
    if (s) { const k = slides.indexOf(s); if (k !== i) go(k); }
  });
  viewport.addEventListener('pointercancel', () => { startX = null; });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));

  render(1);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('cc-ready')));
  play();
})();