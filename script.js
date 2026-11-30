/* Bizcom Legal — interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $$('[data-year]').forEach(e => (e.textContent = new Date().getFullYear()));

  /* nav: transparent over dark hero, solid after scroll, hides on scroll down */
  const nav = $('[data-nav]');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 40);
    const hide = y > 400 && y > lastY && !document.body.classList.contains('menu');
    nav.classList.toggle('is-hidden', hide); document.body.classList.toggle('nav-hidden', hide);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* drawer */
  const drawer = $('#drawer'), burger = $('[data-burger]');
  const setMenu = (open) => {
    drawer.classList.toggle('open', open); drawer.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open); document.body.classList.toggle('menu', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', drawer).focus();
  };
  burger.addEventListener('click', () => setMenu(true));
  $('[data-close]').addEventListener('click', () => { setMenu(false); burger.focus(); });
  addEventListener('keydown', e => e.key === 'Escape' && drawer.classList.contains('open') && setMenu(false));

  /* split headline words */
  $$('.split').forEach(el => {
    const walk = (node) => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) return frag.append(w);
          const o = document.createElement('span'); o.className = 'w';
          const i = document.createElement('span'); i.textContent = w; o.append(i); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    $$('.w > span', el).forEach((s, i) => (s.style.transitionDelay = `${0.08 + i * 0.06}s`));
  });

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv, .split, [data-steps]').forEach(el => io.observe(el));

  /* practice index: cursor-follow image preview */
  $$('[data-pindex]').forEach(list => {
    const pv = list.parentElement.parentElement.querySelector('.ppreview');
    if (!pv || matchMedia('(hover: none)').matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; pv.style.left = cx + 'px'; pv.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    $$('.prow', list).forEach(row => {
      row.addEventListener('mouseenter', e => {
        x = cx = e.clientX + 210; y = cy = e.clientY;
        $$('img', pv).forEach(i => i.classList.toggle('on', i.dataset.k === row.dataset.img));
        pv.classList.add('on'); cancelAnimationFrame(raf); loop();
      });
      row.addEventListener('mousemove', e => { x = e.clientX + 210; y = e.clientY; });
    });
    list.addEventListener('mouseleave', () => { pv.classList.remove('on'); setTimeout(() => cancelAnimationFrame(raf), 400); });
  });

  /* parallax band */
  const par = $$('[data-parallax]');
  if (par.length && !reduce) {
    const tick = () => par.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.transform = `translateY(${p * -8}%)`;
    });
    addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true }); tick();
  }

  /* testimonial carousel */
  $$('[data-carousel]').forEach(c => {
    const track = $('.tcar__track', c), n = track.children.length, cnt = $('[data-count]', c), prog = $('[data-prog]', c);
    let i = 0, timer;
    const pad = v => String(v).padStart(2, '0');
    const go = k => {
      i = (k + n) % n; track.style.transform = `translateX(${-i * 100}%)`;
      cnt.textContent = `${pad(i + 1)} / ${pad(n)}`; prog.style.width = `${((i + 1) / n) * 100}%`;
      [...track.children].forEach((s, j) => s.setAttribute('aria-hidden', j !== i));
    };
    const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 6500); };
    $('[data-next]', c).addEventListener('click', () => { go(i + 1); auto(); });
    $('[data-prev]', c).addEventListener('click', () => { go(i - 1); auto(); });
    c.addEventListener('mouseenter', () => clearInterval(timer)); c.addEventListener('mouseleave', auto);
    let sx = null;
    c.addEventListener('touchstart', e => (sx = e.touches[0].clientX), { passive: true });
    c.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { go(i + (d < 0 ? 1 : -1)); auto(); } sx = null; });
    go(0); auto();
  });

  /* services sub-nav + privacy toc: active section */
  const spy = (links) => {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const o = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { links.forEach(a => a.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); }
    }), { rootMargin: '-35% 0px -60% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && o.observe(s); });
  };
  const sn = $$('.svc-nav a'); if (sn.length) spy(sn);
  const tc = $$('[data-toc] a'); if (tc.length) spy(tc);

  /* enquiry form validation (front-end only — wire to a backend/email service to go live) */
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
      box.classList.toggle('err', res !== true);
      $('.f__err', box).textContent = res === true ? '' : res;
      el.setAttribute('aria-invalid', res !== true);
      return res === true;
    };
    $$('input,select', f).forEach(el => el.addEventListener('blur', () => check(el)));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = $$('input,select', f).filter(el => !check(el));
      if (bad.length) return bad[0].focus();
      f.classList.add('done');
    });
  });
})();
