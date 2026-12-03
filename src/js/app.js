/* =========================================================
   SB · Dark · v3 · motion system
   Vertical-only movement, one easing family. The particle field
   is the illustration: each section swaps in its own figure and
   a caption says what you are looking at.
   ========================================================= */
import { startWidgets } from './widgets.js?v=3';
import { createField } from './field.js?v=8';
import { initMascot } from './mascot.js?v=3';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const small = matchMedia('(max-width: 820px)').matches;
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
const { gsap, ScrollTrigger: ST, SplitText: Split, Lenis } = window;
const EASE = 'expo.out';
let introDone = false;

/* figure per section · shape id, where it sits, how bright · lab before work */
const SECTIONS = [
  { sel: '#top',     page: 0,  shape: 0,  off: [0.44, 0.02],  scale: 1.0,  alpha: 1 },
  { sel: '#origin',  page: 1,  shape: 1,  off: [0.52, 0.05],  scale: 0.62, alpha: 0.85 },
  { sel: '#lab',     page: 2,  shape: 2,  off: [0.0, 0.0],    scale: 0.95, alpha: 0.35 },
  { sel: '#case-1',  page: 3,  shape: 3,  off: [0.46, 0.0],   scale: 0.85, alpha: 0.95 },
  { sel: '#case-2',  page: 4,  shape: 4,  off: [0.46, 0.0],   scale: 0.85, alpha: 0.95 },
  { sel: '#case-3',  page: 5,  shape: 5,  off: [0.42, 0.0],   scale: 0.92, alpha: 1 },
  { sel: '#case-4',  page: 6,  shape: 6,  off: [0.46, 0.0],   scale: 0.85, alpha: 0.95 },
  { sel: '#case-5',  page: 7,  shape: 7,  off: [0.42, 0.0],   scale: 0.92, alpha: 1 },
  { sel: '#path',    page: 8,  shape: 8,  off: [0.5, 0.0],    scale: 0.9,  alpha: 0.9 },
  { sel: '#about',   page: 9,  shape: 9,  off: [-0.46, 0.02], scale: 0.86, alpha: 0.45 },
  { sel: '#contact', page: 10, shape: 10, off: [0.0, -0.04],  scale: 1.3,  alpha: 1 }
];

/* ---------- clock ---------- */
(function clock() {
  const el = $('#clock');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);
})();

/* ---------- widgets ---------- */
if ('requestIdleCallback' in window) requestIdleCallback(() => startWidgets(), { timeout: 1500 });
else setTimeout(() => startWidgets(), 300);

/* ---------- section bookkeeping (index for mascot, caption) ---------- */
function setSection(sec) {
  const el = $(sec.sel);
  window.__sbSection = el;
  root.dataset.page = String(sec.page);
  root.classList.toggle('at-hero', sec.page === 0);
  root.classList.toggle('at-end', sec.page === 10);
  const num = $('#figNum'), txt = $('#figText');
  if (el && num && txt) {
    const next = `Fig. ${el.dataset.fig}`;
    if (num.textContent !== next) {
      if (gsap && !reduce) {
        gsap.timeline()
          .to('#fig', { opacity: 0, y: 6, duration: 0.25, ease: 'power2.in' })
          .add(() => { num.textContent = next; txt.textContent = el.dataset.figtext; })
          .to('#fig', { opacity: 1, y: 0, duration: 0.6, ease: EASE });
      } else { num.textContent = next; txt.textContent = el.dataset.figtext; }
    }
  }
  $$('.nav-links a').forEach((a) => {
    const target = $(a.getAttribute('href'));
    a.classList.toggle('on', !!target && (target === el || target.contains(el)));
  });
}

/* =========================================================
   MOTION
   ========================================================= */
function start() {
  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  gsap.config({ nullTargetWarn: false });

  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  wireAnchors(lenis);
  wireFolds(lenis);

  const hero = buildHero();
  buildLines();
  buildReveals();
  buildThesis();
  buildStats();
  buildNav();
  buildCursor();
  const field = buildField(lenis);
  buildHeads();
  buildDescent(field);
  buildDepth(field);
  buildPortrait();

  intro(() => {
    introDone = true;
    lenis && lenis.start();
    hero.play();
    if (field) gsap.to(field.state, { alpha: small ? 0.45 : 1, ambient: small ? 0.6 : 1, duration: 2.2, ease: 'power2.out' });
    gsap.from('#fig', { opacity: 0, y: 8, duration: 1, delay: 1, ease: EASE });
    try { initMascot(); } catch (e) { console.error('mascot', e); }
  });

  const refresh = debounce(() => ST.refresh(), 200);
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh);
}

function unveil() { root.classList.remove('is-loading'); $('#loader')?.remove(); }

/* ---------- loader: opening dossier (no 000→100 count) ---------- */
function intro(done) {
  const loader = $('#loader');
  if (!loader) { unveil(); done(); return; }
  const log = $('#bootLog');
  const bar = $('#bootBar');
  const rdy = $('#bootRdy');
  let seen = false;
  try { seen = sessionStorage.getItem('sb-v8') === '1'; sessionStorage.setItem('sb-v8', '1'); } catch (e) {}
  const lines = [
    ['> loading site..............', 'ok'],
    ['> mounting particle field..', 'ok'],
    ['> wiring live experiments..', '02'],
    ['> syncing GitHub index.....', 'live'],
    ['> ready · scroll to explore', '']
  ];
  if (log) log.textContent = '';
  const tl = gsap.timeline();
  tl.from('.boot', { y: 28, opacity: 0, duration: 0.7, ease: EASE });
  lines.forEach((row, i) => {
    tl.add(() => {
      if (!log) return;
      const mark = row[1] ? ` <span class="ok">${row[1]}</span>` : '';
      log.innerHTML += `${row[0]}${mark}${i < lines.length - 1 ? '\n' : ''}`;
      if (bar) bar.style.width = `${((i + 1) / lines.length) * 100}%`;
      if (rdy) rdy.textContent = i === lines.length - 1 ? 'READY' : 'MOUNTING';
    }, seen ? 0.12 + i * 0.08 : 0.28 + i * 0.18);
  });
  tl.to(loader, { yPercent: -110, duration: 0.95, ease: 'expo.inOut' }, seen ? '+=0.2' : '+=0.35')
    .add(() => { root.classList.remove('is-loading'); done(); }, '-=0.45')
    .add(() => loader.remove());
}

/* ---------- hero ---------- */
function buildHero() {
  const tl = gsap.timeline({ paused: true });
  const title = $('[data-hero-lines]');
  if (title && Split) {
    const s = new Split(title, { type: 'lines', mask: 'lines', linesClass: 'ln' });
    tl.from(s.lines, { yPercent: 105, duration: 1.2, stagger: 0.09, ease: EASE }, 0.1);
  }
  tl.from('[data-hero]', { y: 18, opacity: 0, duration: 1, stagger: 0.08, ease: EASE }, 0.25);
  return tl;
}

/* ---------- headings: lines rise out of masks ---------- */
function buildLines() {
  if (!Split) return;
  $$('[data-lines]').forEach((el) => {
    let played = false;
    Split.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
      onSplit(self) {
        if (played) return;
        return gsap.from(self.lines, {
          yPercent: 105, duration: 1.1, stagger: 0.08, ease: EASE,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true, onEnter: () => { played = true; } }
        });
      }
    });
  });
}

/* ---------- everything else: a short fade up ---------- */
function buildReveals() {
  const items = $$('[data-reveal]');
  gsap.set(items, { y: 34, rotationX: small ? 0 : 14, opacity: 0, transformOrigin: '50% 0%', transformPerspective: 1200 });
  ST.batch(items, {
    start: 'top 92%', once: true,
    onEnter: (b) => gsap.to(b, { y: 0, rotationX: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: EASE, overwrite: true, clearProps: 'transform' })
  });
}

/* ---------- the thesis lights up as you read ---------- */
function buildThesis() {
  const el = $('[data-scrub]');
  if (!el) return;
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`).join(' ');
  gsap.to($$('.w', el), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: 0.4 } });
}

/* ---------- stats count up (including the live GitHub numbers) ---------- */
function buildStats() {
  const vals = $$('.stat-val');
  let seen = false;
  const count = (el) => {
    const txt = (el.textContent || '').trim();
    if (!/^\d+$/.test(txt) || el.dataset.counted === txt) return;
    el.dataset.counted = txt;
    const o = { v: 0 };
    gsap.to(o, {
      v: +txt, duration: 1.4, ease: 'power3.out',
      onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(txt.length, '0'); el.dataset.counted = el.textContent; },
      onComplete: () => { el.textContent = txt; el.dataset.counted = txt; }
    });
  };
  ST.create({ trigger: '.stats', start: 'top 88%', once: true, onEnter: () => { seen = true; vals.forEach(count); } });
  vals.forEach((el) => new MutationObserver(() => seen && count(el)).observe(el, { childList: true, characterData: true, subtree: true }));
}

/* ---------- nav tucks away going down ---------- */
function buildNav() {
  const nav = $('#nav');
  let hidden = false;
  ST.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const hide = self.direction === 1 && self.scroll() > 240;
      if (hide !== hidden) { hidden = hide; gsap.to(nav, { yPercent: hide ? -120 : 0, duration: 0.55, ease: hide ? 'power3.in' : EASE }); }
    }
  });
}

/* ---------- cursor ---------- */
function buildCursor() {
  const c = $('#cursor');
  if (!c || !fine) return;
  const xTo = gsap.quickTo(c, 'x', { duration: 0.3, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.3, ease: 'power3' });
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const hit = e.target.closest('a, button, summary, input, label[for], .sb01-bot');
    c.classList.toggle('is-link', !!hit && !hit.matches('input'));
    c.classList.toggle('is-hidden', !!hit && hit.matches('input'));
  });
}

/* ---------- particle field ---------- */
function buildField(lenis) {
  const canvas = $('#field');
  const field = canvas ? createField(canvas) : null;
  const st = field && field.state;
  if (field) {
    gsap.ticker.add(field.render);
    let target = 0;
    if (lenis) lenis.on('scroll', (e) => { target = Math.min(1, Math.abs(e.velocity) / 50); });
    gsap.ticker.add(() => { st.spread += (target - st.spread) * 0.08; target *= 0.9; });
    if (fine) {
      const rx = gsap.quickTo(st, 'rotX', { duration: 1.8, ease: 'power3' });
      const ry = gsap.quickTo(st, 'rotY', { duration: 1.8, ease: 'power3' });
      addEventListener('pointermove', (e) => { rx((e.clientY / innerHeight - 0.5) * 0.35); ry((e.clientX / innerWidth - 0.5) * 0.6); }, { passive: true });
    }
    const s0 = SECTIONS[0];
    st.offX = small ? 0 : s0.off[0]; st.offY = small ? 0.25 : s0.off[1]; st.scale = (small ? 0.7 : 1) * s0.scale;
  }
  const go = (sec) => {
    setSection(sec);
    if (!field) return;
    if (field.setShape(sec.shape)) gsap.to(st, { mix: 1, duration: 2.2, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(st, {
      offX: small ? 0 : sec.off[0], offY: small ? 0.1 : sec.off[1],
      scale: (small ? 0.68 : 1) * sec.scale, duration: 1.8, ease: 'power3.inOut', overwrite: 'auto'
    });
    if (introDone) gsap.to(st, { alpha: sec.alpha * (small ? 0.32 : 1), duration: 1.4, ease: 'power2.out' });
  };
  SECTIONS.forEach((sec) => {
    const el = $(sec.sel);
    if (el) ST.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onEnter: () => go(sec), onEnterBack: () => go(sec) });
  });
  setSection(SECTIONS[0]);
  return field;
}

/* ---------- folds open and close with a measured height ---------- */
function wireFolds(lenis) {
  $$('details.more').forEach((d) => {
    const sum = $('summary', d), body = $('.more-body', d);
    if (!sum || !body) return;
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.dataset.busy) return;
      d.dataset.busy = '1';
      if (!d.open) {
        d.open = true;
        gsap.fromTo(body, { height: 0, opacity: 0 }, {
          height: 'auto', opacity: 1, duration: 0.7, ease: EASE,
          onComplete: () => { gsap.set(body, { clearProps: 'height' }); delete d.dataset.busy; ST.refresh(); }
        });
      } else {
        gsap.to(body, {
          height: 0, opacity: 0, duration: 0.45, ease: 'power3.inOut',
          onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height,opacity' }); delete d.dataset.busy; ST.refresh(); }
        });
      }
    });
  });
}

/* ---------- in-page links ---------- */
function wireAnchors(lenis) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.5, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else (target === 0 ? window.scrollTo({ top: 0 }) : target.scrollIntoView());
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });
}

function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

/* ---------- go ---------- */
if (reduce || !gsap || !ST) {
  unveil();
  wireAnchors(null);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { const s = SECTIONS.find((x) => e.target.matches(x.sel)); s && setSection(s); }
  }), { rootMargin: '-45% 0px -45% 0px' });
  SECTIONS.forEach((s) => { const el = $(s.sel); el && io.observe(el); });
  try { initMascot(); } catch (e) {}
} else {
  start();
}


/* ---------- section heads: ghost numerals drift behind the title ---------- */
function buildHeads() {
  $$('.head').forEach((h) => {
    const digits = (($('.num', h) || {}).textContent || '').replace(/\D/g, '').slice(-2);
    if (!digits) return;
    const g = document.createElement('span');
    g.className = 'ph-ghost'; g.setAttribute('aria-hidden', 'true'); g.textContent = digits;
    h.appendChild(g);
    gsap.set(g, { opacity: 0 });
    gsap.fromTo(g, { yPercent: 24 }, { yPercent: -36, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
    ST.create({ trigger: h, start: 'top 92%', once: true, onEnter: () => gsap.to(g, { opacity: 1, duration: 1.4, delay: 0.1, ease: 'power2.out' }) });
  });
}

/* ---------- hero: the stage holds while you descend through the ring ---------- */
let heroDepth = 0;
function buildDescent(field) {
  const hero = $('#top'), stage = $('.hero-stage');
  if (!hero || !stage) return;
  const corners = [
    ['tl', 'Bangalore<br><b>12.97° N · 77.59° E</b>'],
    ['tr', 'Local time<br><b class="cv-clock">--:--</b> IST'],
    ['bl', 'Bangalore<br><b>Build · Understand · Test</b>'],
    ['br', '<span class="descend">Scroll to descend <i></i></span>']
  ];
  corners.forEach(([k, html]) => {
    const d = document.createElement('div');
    d.className = 'corner ' + k; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html;
    stage.appendChild(d);
  });
  const clk = $('.cv-clock', stage);
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => { clk.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);
  gsap.from($$('.corner', stage), { opacity: 0, duration: 1.2, stagger: 0.08, delay: 2.4, ease: 'power2.out' });

  const line = document.createElement('p');
  line.className = 'descent-line'; line.setAttribute('aria-hidden', 'true');
  line.innerHTML = '<span>Descend too fast and a rotor drops into its own downwash.</span><b>Vortex ring state.</b>';
  stage.appendChild(line);
  gsap.set(line, { opacity: 0 });

  if (reduce) return;
  const out = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.8,
    onUpdate: (self) => { heroDepth = self.progress; } } });
  out.fromTo($('.hero-fade', stage), { y: 0, opacity: 1 }, { y: -70, opacity: 0, ease: 'power1.in', duration: 0.42, immediateRender: false }, 0)
    .fromTo($$('.corner', stage), { y: 0, filter: 'opacity(1)' }, { y: -40, filter: 'opacity(0)', ease: 'power1.in', duration: 0.4, stagger: 0.02, immediateRender: false }, 0.05)
    .fromTo(line, { opacity: 0, scale: 0.92, y: 30 }, { opacity: 1, scale: 1, y: 0, ease: 'power2.out', duration: 0.2, immediateRender: false }, 0.44)
    .to(line, { opacity: 0, scale: 1.06, y: -30, ease: 'power2.in', duration: 0.14 }, 0.8)
    .set({}, {}, 1);

  if (!field) return;
  const st = field.state;
  const ease = (x) => x * x;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // descent channels live beside the section tweens: they bend the ring only while it is the figure
  gsap.ticker.add(() => {
    const onRing = st.b === 0;
    const d = onRing ? heroDepth : 0;
    const k = ease(Math.min(1, Math.max(0, (d - 0.08) / 0.82)));
    const tgt = { boost: 3.6 * k, tilt: -0.62 * k, center: sm(0, 0.45, d), gain: 1 + 0.7 * k, fade: 1 - sm(0.82, 0.98, d) };
    const r = onRing ? 0.25 : 0.06;
    for (const key in tgt) st[key] += (tgt[key] - st[key]) * r;
  });
}

/* ---------- depth: the dust you fly through follows the scroll ---------- */
function buildDepth(field) {
  if (!field) return;
  const st = field.state;
  let lastY = scrollY, vel = 0;
  gsap.ticker.add(() => {
    const y = scrollY;
    vel += ((y - lastY) - vel) * 0.15; lastY = y;
    st.travel = y / innerHeight * 0.085 + heroDepth * 0.35;
    st.warp += (Math.min(1, Math.abs(vel) / 60) - st.warp) * 0.1;
  });
}

/* ---------- operator portrait: unmask, then a slow parallax ---------- */
function buildPortrait() {
  const fig = $('.op-portrait');
  if (!fig) return;
  const img = $('img', fig);
  if (reduce) return;
  gsap.set(fig, { clipPath: 'inset(100% 0% 0% 0%)' });
  ST.create({ trigger: fig, start: 'top 85%', once: true, onEnter: () => {
    gsap.to(fig, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1.08, duration: 1.8, ease: 'expo.out' });
  } });
  gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
}
