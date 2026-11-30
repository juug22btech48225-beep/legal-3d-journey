/* Bizcom Legal — "The Path" scroll journey
   A fixed WebGL world (light studio) (three.js) that the camera flies through as you scroll:
   arrive at the 3D monogram → fly through the B's window → practice-area
   gallery → three process gates → voices → the mark again, where you begin. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const small = innerWidth < 760;
const RED = new THREE.Color('#C8102E');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
$$('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));

/* ---------------- smooth scroll ---------------- */
let lenis = null, vel = 0;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.85 });
  lenis.on('scroll', e => (vel = e.velocity));

  lenis.stop();
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 2.4 }) : t.scrollIntoView({ behavior: 'smooth' });
}));

/* ---------------- text splitting + reveals ---------------- */
$$('.split').forEach(el => {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return; if (/^\s+$/.test(w)) return f.append(w);
        const o = document.createElement('span'); o.className = 'w';
        const i = document.createElement('span'); i.textContent = w; o.append(i); f.append(o);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el);
  $$('.w>span', el).forEach((s, i) => (s.style.transitionDelay = `${i * 0.045}s`));
});
const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { rootMargin: '-12% 0px -12% 0px' });
const armReveals = () => $$('.split,[data-in]').forEach(el => io.observe(el));

/* ---------------- nav / drawer / form ---------------- */
const nav = $('[data-nav]');
const drawer = $('#drawer'), burger = $('[data-burger]');
const setMenu = o => { drawer.classList.toggle('open', o); drawer.setAttribute('aria-hidden', !o); burger.setAttribute('aria-expanded', o); o ? lenis?.stop() : lenis?.start(); };
burger.addEventListener('click', () => setMenu(true));
$('[data-close]').addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

$$('[data-form]').forEach(f => {
  const rules = {
    name: v => v.trim().length > 1 || 'Please enter your name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email',
    phone: v => v.replace(/\D/g, '').length >= 8 || 'Please enter a valid phone number',
    area: v => !!v || 'Please choose an area',
  };
  const check = el => {
    const r = rules[el.name]; if (!r) return true;
    const res = r(el.value), box = el.closest('.f');
    box.classList.toggle('err', res !== true); $('.f__err', box).textContent = res === true ? '' : res;
    el.setAttribute('aria-invalid', res !== true); return res === true;
  };
  $$('input,select', f).forEach(el => el.addEventListener('blur', () => check(el)));
  f.addEventListener('submit', e => { e.preventDefault(); const bad = $$('input,select', f).filter(el => !check(el)); if (bad.length) return bad[0].focus(); f.classList.add('done'); });
});

/* ---------------- page transition wipe ---------------- */
const wipe = $('.wipe');
$$('a[href$=".html"],a[href*=".html#"]').forEach(a => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || a.target === '_blank') return;
  e.preventDefault(); wipe.classList.add('on'); setTimeout(() => (location.href = a.href), 700);
}));
addEventListener('pageshow', () => wipe.classList.remove('on'));

/* ---------------- cursor + magnetic ---------------- */
const cur = $('.cursor'), label = $('[data-cursor-label]');
let mx = innerWidth / 2, my = innerHeight / 2, nx = 0, ny = 0;
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; nx = mx / innerWidth * 2 - 1; ny = -(my / innerHeight * 2 - 1); });
let cx = mx, cy = my;
const setCursor = (state, text) => { cur.dataset.state = state || ''; if (text) label.textContent = text; };
if (!touch) {
  document.body.classList.add('has-cursor');
  $$('a,button,select,input,textarea').forEach(el => {
    el.addEventListener('mouseenter', () => setCursor(el.dataset.cursor ? 'label' : 'link', el.dataset.cursor));
    el.addEventListener('mouseleave', () => setCursor(''));
  });
  $$('[data-magnetic]').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`; });
    b.addEventListener('mouseleave', () => (b.style.transform = ''));
  });
}

/* ---------------- journey stops: scroll → depth ---------------- */
const stops = $$('[data-z]');
let marks = [];
const measure = () => { marks = stops.map(s => ({ c: s.offsetTop + s.offsetHeight / 2, d: +s.dataset.z, chap: +(s.dataset.chap || 0) })); };
measure(); addEventListener('resize', measure); addEventListener('load', measure);
const depthAt = y => {
  const a = y + innerHeight / 2;
  if (a <= marks[0].c) return { d: marks[0].d, chap: 0 };
  for (let i = 0; i < marks.length - 1; i++) {
    const m = marks[i], n = marks[i + 1];
    if (a <= n.c) { const t = (a - m.c) / (n.c - m.c); return { d: lerp(m.d, n.d, t), chap: t < 0.5 ? m.chap : n.chap }; }
  }
  const l = marks[marks.length - 1]; return { d: l.d, chap: l.chap };
};
const hudItems = $$('[data-hud] li'), depthEl = $('[data-depth]'), hudLine = $('[data-hudline]'), hint = $('[data-hint]');
const maxD = marks[marks.length - 1].d;

/* camera xy keyframes along depth (fly through the B's lower window) */
const HX = small ? 0 : 8.2, HY = small ? 9.4 : 0.4; // hero mark offset (keeps headline clear)
const MS = small ? 0.62 : 1;                         // mark scale (phones)
const CX = HX - 4.12 * MS, CY = HY - 1.88 * MS;           // the B's lower window, in world space
const KX = [[0, 0, 0.25], [12, CX * 0.55, CY * 0.5], [22, CX, CY], [33, CX, CY], [42, 0, 0], [110, 0, 0], [170, 0, 0.6], [206, 0, 0]];
const camXY = d => {
  for (let i = 0; i < KX.length - 1; i++) {
    const [d0, x0, y0] = KX[i], [d1, x1, y1] = KX[i + 1];
    if (d <= d1) { const t = ease(clamp((d - d0) / (d1 - d0), 0, 1)); return [lerp(x0, x1, t), lerp(y0, y1, t)]; }
  }
  return [0, 0];
};
const Z0 = 30, worldZ = d => Z0 - d; // depth → world z

