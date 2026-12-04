const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PHONE = '+16046148015';

/* ---------- Year + date min ---------- */
$('#year').textContent = new Date().getFullYear();
const dateInput = $('#eventDate');
if (dateInput) {
  const d = new Date();
  dateInput.min = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/* ---------- Header, back-to-top ---------- */
const bar = $('#topbar');
const toTop = $('#toTop');
const onScroll = () => {
  const y = window.scrollY;
  bar.classList.toggle('scrolled', y > 24);
  toTop.classList.toggle('show', y > 700);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const menu = $('#menuToggle');
const links = $('#navlinks');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menu.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
addEventListener('resize', () => { if (innerWidth > 820) setMenu(false); });

/* ---------- Scroll reveal ---------- */
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('in'));
}

/* ---------- Active nav link ---------- */
if ('IntersectionObserver' in window) {
  const map = new Map();
  $$('.navlinks a[href^="#"]').forEach((a) => {
    const target = $(a.getAttribute('href'));
    if (target && !a.classList.contains('btn')) map.set(target, a);
  });
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const link = map.get(en.target);
      if (link) link.classList.toggle('active', en.isIntersecting);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, section) => spy.observe(section));
}

/* ---------- Service enquiry prefill ---------- */
$$('[data-service]').forEach((a) => a.addEventListener('click', () => {
  const select = $('#service');
  const wanted = a.dataset.service;
  if ([...select.options].some((o) => o.value === wanted || o.text === wanted)) select.value = wanted;
}));

/* ---------- Gallery: filter ---------- */
const grid = $('#galleryGrid');
const items = $$('.g-item', grid);

// Masonry: each photo spans rows according to its true aspect ratio, so nothing is cropped
const ROW = 8;
const layoutGrid = () => {
  grid.classList.add('is-masonry');
  const cs = getComputedStyle(grid);
  const cols = cs.gridTemplateColumns.split(' ').length;
  const gap = parseFloat(cs.columnGap) || 18;
  const colW = (grid.clientWidth - gap * (cols - 1)) / cols;
  items.forEach((it) => {
    const img = $('img', it);
    const ratio = Number(img.getAttribute('height')) / Number(img.getAttribute('width'));
    it.style.gridRowEnd = `span ${Math.ceil((colW * ratio + gap) / ROW)}`;
  });
};
layoutGrid();
addEventListener('resize', layoutGrid);
$$('.filter').forEach((btn) => btn.addEventListener('click', () => {
  const f = btn.dataset.filter;
  $$('.filter').forEach((b) => {
    const on = b === btn;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  items.forEach((it) => {
    const show = f === 'all' || it.dataset.cat.split(' ').includes(f);
    it.hidden = !show;
    it.classList.remove('fade-in');
    if (show && !reduced) { void it.offsetWidth; it.classList.add('fade-in'); }
  });
}));

/* ---------- Gallery: lightbox ---------- */
const lb = $('#lightbox');
const lbImg = $('#lbImg');
const lbCap = $('#lbCap');
const lbCount = $('#lbCount');
let current = 0;
let opener = null;
const visible = () => items.filter((it) => !it.hidden);

const fitImage = () => {
  // Photos are small originals: scale up modestly, never beyond the viewport.
  const nh = lbImg.naturalHeight || 400;
  const maxH = Math.min(innerHeight * 0.74, nh * 2.4);
  lbImg.style.height = `${Math.round(maxH)}px`;
};

const show = (index) => {
  const list = visible();
  if (!list.length) return;
  current = (index + list.length) % list.length;
  const fig = list[current];
  const img = $('img', fig);
  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = $('figcaption b', fig).textContent;
  lbCount.textContent = `${current + 1} / ${list.length}`;
  if (lbImg.complete) fitImage();
};
lbImg.addEventListener('load', fitImage);
addEventListener('resize', () => { if (lb.open) fitImage(); });

const openLb = (fig) => {
  const list = visible();
  opener = $('.g-btn', fig);
  show(list.indexOf(fig));
  if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
  document.documentElement.style.overflow = 'hidden';
};
const closeLb = () => {
  if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open');
};
lb.addEventListener('close', () => {
  document.documentElement.style.overflow = '';
  if (opener) opener.focus({ preventScroll: true });
});

items.forEach((fig) => $('.g-btn', fig).addEventListener('click', () => openLb(fig)));
$('#lbClose').addEventListener('click', closeLb);
$('#lbPrev').addEventListener('click', () => show(current - 1));
$('#lbNext').addEventListener('click', () => show(current + 1));
// Click on the dark backdrop (not the photo) closes
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
// Swipe on touch screens
let sx = 0;
lb.addEventListener('touchstart', (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- Compliments slider ---------- */
const slides = $$('.compliment-slide');
const dotsWrap = $('#ccDots');
let ci = 0;
let timer = null;
const dots = slides.map((_, i) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.className = 'cc-dot';
  d.setAttribute('aria-label', `Show compliment ${i + 1}`);
  d.addEventListener('click', () => { go(i); restart(); });
  dotsWrap.appendChild(d);
  return d;
});
const go = (i) => {
  ci = (i + slides.length) % slides.length;
  slides.forEach((s, n) => {
    s.classList.toggle('is-active', n === ci);
    s.setAttribute('aria-hidden', String(n !== ci));
  });
  dots.forEach((d, n) => {
    d.classList.toggle('is-active', n === ci);
    d.setAttribute('aria-current', String(n === ci));
  });
};
const stop = () => { clearInterval(timer); timer = null; };
const restart = () => {
  stop();
  if (!reduced) timer = setInterval(() => go(ci + 1), 5500);
};
$('#ccPrev').addEventListener('click', () => { go(ci - 1); restart(); });
$('#ccNext').addEventListener('click', () => { go(ci + 1); restart(); });
const slider = $('#complimentSlider');
slider.addEventListener('mouseenter', stop);
slider.addEventListener('mouseleave', restart);
slider.addEventListener('focusin', stop);
slider.addEventListener('focusout', restart);
go(0);
restart();

/* ---------- Enquiry form → SMS ---------- */
$('#bookingForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  if (!form.reportValidity()) return;
  const f = new FormData(form);
  const message =
    `Hello Safina, I'd like to enquire about an appointment.\n` +
    `Name: ${f.get('name')}\n` +
    `My phone: ${f.get('phone')}\n` +
    `Service: ${f.get('service')}\n` +
    `Preferred date: ${f.get('date')}\n` +
    `Event notes: ${f.get('notes') || 'None'}`;
  const sms = `sms:${PHONE}?body=${encodeURIComponent(message)}`;
  $('#smsFallback').href = sms;
  $('#formSuccess').classList.add('show');
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) location.href = sms;
});
