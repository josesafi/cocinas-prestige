const WHATSAPP = '573143025502';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Hero: presentación de fotos ---------- */
(() => {
  const slides = [...document.querySelectorAll('.hero-slides img')];
  const pauseBtn = document.querySelector('.hero-pause');
  if (slides.length < 2 || reduceMotion.matches) return;

  let index = 0;
  let timer = null;
  const next = () => {
    slides[index].classList.remove('is-active');
    index = (index + 1) % slides.length;
    slides[index].classList.add('is-active');
  };
  const play = () => {
    timer = setInterval(next, 6000);
    pauseBtn.textContent = 'Pausar';
  };
  const pause = () => {
    clearInterval(timer);
    timer = null;
    pauseBtn.textContent = 'Reproducir';
  };

  // Carga las fotos siguientes cuando el navegador esté libre
  const warm = () => slides.slice(1).forEach((img) => img.decode?.().catch(() => {}));
  ('requestIdleCallback' in window) ? requestIdleCallback(warm) : setTimeout(warm, 1500);

  pauseBtn.hidden = false;
  pauseBtn.addEventListener('click', () => (timer ? pause() : play()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) { clearInterval(timer); timer = 'hidden'; }
    else if (!document.hidden && timer === 'hidden') play();
  });
  play();
})();

/* ---------- Menú móvil: cerrar al elegir una opción ---------- */
(() => {
  const menu = document.getElementById('menu');
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover();
  });
})();

/* ---------- Resaltar sección activa en el menú ---------- */
(() => {
  const links = new Map(
    [...document.querySelectorAll('.site-nav a')].map((a) => [a.getAttribute('href').slice(1), a])
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((a) => a.removeAttribute('aria-current'));
      links.get(entry.target.id)?.setAttribute('aria-current', 'true');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();

/* ---------- Galería: filtros + lightbox ---------- */
(() => {
  const items = [...document.querySelectorAll('.g-item')];
  const filters = [...document.querySelectorAll('.filter')];
  const dialog = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  let current = 0;

  const applyFilter = (cat) => {
    items.forEach((item) => { item.hidden = cat !== 'todos' && item.dataset.cat !== cat; });
  };

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const run = () => applyFilter(btn.dataset.filter);
      if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(run);
      else run();
    });
  });

  const visible = () => items.filter((i) => !i.hidden);

  const show = (i) => {
    const list = visible();
    current = (i + list.length) % list.length;
    const img = list[current].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = list[current].querySelector('span').textContent;
  };

  items.forEach((item) => {
    item.querySelector('button').addEventListener('click', () => {
      show(visible().indexOf(item));
      dialog.showModal();
    });
  });

  dialog.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Gestos táctiles: deslizar para cambiar de foto
  let startX = null;
  dialog.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  dialog.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  // Respaldo para navegadores sin closedby="any" (clic fuera para cerrar)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
  }
})();

/* ---------- Formulario → WhatsApp ---------- */
(() => {
  const form = document.getElementById('quote-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add('was-submitted');
      form.querySelector(':invalid')?.focus();
      return;
    }
    const data = new FormData(form);
    const lines = [
      'Hola Prestige, quiero cotizar un proyecto.',
      `*Nombre:* ${data.get('nombre').trim()}`,
      `*Celular:* ${data.get('celular').trim()}`,
      `*Proyecto:* ${data.get('tipo')}`,
    ];
    const msg = data.get('mensaje').trim();
    if (msg) lines.push(`*Detalles:* ${msg}`);
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });
})();

/* ---------- Burbuja del botón de WhatsApp ---------- */
(() => {
  const wa = document.querySelector('.wa-float');
  setTimeout(() => {
    wa.classList.add('show-bubble');
    setTimeout(() => wa.classList.remove('show-bubble'), 6000);
  }, 5000);
})();

document.getElementById('year').textContent = new Date().getFullYear();
