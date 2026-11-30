/* Bizcom Legal — "The Path" scroll journey
   A fixed WebGL world (three.js) that the camera flies through as you scroll:
   arrive at the 3D monogram → fly through the B's window → practice-area
   gallery → three process gates → voices → the mark again, where you begin. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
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
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', e => (vel = e.velocity));
  window.__lenis = lenis;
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

/* ---------------- WebGL world ---------------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('[data-gl]'), antialias: !small, powerPreference: 'high-performance' });
} catch (e) { document.body.classList.add('no-gl'); }

const finishLoad = () => {
  document.body.classList.remove('is-loading');
  armReveals(); lenis?.start();
  setTimeout(() => $('.jh1')?.classList.add('in'), 200);
};

if (!renderer) {
  setTimeout(finishLoad, 300);
} else {
  // detect software rendering (no GPU) → start in low-power mode
  let lowGPU = false;
  try { const g = renderer.getContext(), ext = g.getExtension('WEBGL_debug_renderer_info'); lowGPU = /swiftshader|basic render|llvmpipe|software/i.test(ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''); } catch (e) {}
  if (lowGPU) document.body.classList.add('low-gpu');
  renderer.setPixelRatio(lowGPU ? 0.75 : Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0D0F12');
  scene.fog = new THREE.Fog('#0D0F12', 18, 64);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(small ? 55 : 40, innerWidth / innerHeight, 0.05, 200);
  camera.position.set(0, 0.25, Z0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(6, 10, 14); scene.add(key);
  const rim = new THREE.PointLight(RED, 60, 40, 1.6); rim.position.set(-10, -4, -6); scene.add(rim);
  const camLight = new THREE.PointLight(0xffffff, 7, 18, 1.8); scene.add(camLight);

  /* --- monogram from the logo paths (same geometry as the SVG logo) --- */
  const P = (x, y) => [x - 60.75, 30.25 - y];
  const shapeB = new THREE.Shape();
  const m = (s, x, y) => s.moveTo(...P(x, y)), l = (s, x, y) => s.lineTo(...P(x, y));
  const c = (s, a, b, c2, d, e, f) => s.bezierCurveTo(...P(a, b), ...P(c2, d), ...P(e, f));
  m(shapeB, 0, 0); l(shapeB, 59, 0); c(shapeB, 65.4, 0, 69, 3.6, 69, 10); l(shapeB, 69, 27.6); l(shapeB, 66.4, 31); l(shapeB, 71, 35.6); l(shapeB, 71, 50.6);
  c(shapeB, 71, 56.8, 67.3, 60.5, 61.1, 60.5); l(shapeB, 0, 60.5); l(shapeB, 0, 23.5); l(shapeB, 48.4, 23.5); l(shapeB, 50.6, 21.3); l(shapeB, 50.6, 15.7); l(shapeB, 48.4, 13.5); l(shapeB, 0, 13.5); l(shapeB, 0, 0);
  const hole = new THREE.Path(); m(hole, 17, 37); l(hole, 50.8, 37); l(hole, 53, 39.2); l(hole, 53, 44.8); l(hole, 50.8, 47); l(hole, 17, 47); l(hole, 17, 37);
  shapeB.holes.push(hole);
  const shapeL = new THREE.Shape(); m(shapeL, 77.6, 47); l(shapeL, 121.5, 47); l(shapeL, 121.5, 60.5); l(shapeL, 70.2, 60.5); c(shapeL, 74.6, 58.6, 77.6, 54.2, 77.6, 47);
  const ext = { depth: 18, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.9, bevelSegments: 4, curveSegments: 24 };
  const gB = new THREE.ExtrudeGeometry(shapeB, ext); gB.translate(0, 0, -9); gB.scale(0.1, 0.1, 0.1);
  const gL = new THREE.ExtrudeGeometry(shapeL, ext); gL.translate(0, 0, -9); gL.scale(0.1, 0.1, 0.1);
  const matB = new THREE.MeshPhysicalMaterial({ color: RED, metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 1.2 });
  const matL = new THREE.MeshPhysicalMaterial({ color: '#E9EBEE', metalness: 1, roughness: 0.18, envMapIntensity: 1.4 });
  const makeMark = () => { const g = new THREE.Group(); const b = new THREE.Mesh(gB, matB), bl = new THREE.Mesh(gL, matL); g.add(b, bl); g.userData = { b, bl }; g.scale.setScalar(1.6 * MS); return g; };
  const hero = makeMark(); hero.position.set(HX, HY, 0); scene.add(hero);
  // ends where it began: mark on the right, words on the left
  const finale = makeMark(); finale.position.set(HX, HY, worldZ(maxD) - 19); scene.add(finale);
  const fl = new THREE.PointLight(0xffffff, 40, 30, 1.6); fl.position.set(HX - 4, HY + 6, worldZ(maxD) - 8); scene.add(fl);

  /* --- particles --- */
  const N = lowGPU ? 600 : small ? 1400 : 3600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = (Math.random() - 0.5) * 40; pos[i * 3 + 2] = 40 - Math.random() * 260;
    const r = Math.random() < 0.12; col.set(r ? [1, 0.12, 0.2] : [0.8, 0.82, 0.86], i * 3);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const dc = dot.getContext('2d');
  const grd = dc.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); dc.fillStyle = grd; dc.fillRect(0, 0, 64, 64);
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.09, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);

  /* --- the path: a glowing blade-ribbon that draws itself ahead of you --- */
  const roadLen = 230;
  const road = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.08, 0.2), toneMapped: false }));
  road.position.set(0, -2.7, 0); scene.add(road);
  const roadStart = -2;

  /* --- loading manager for gallery textures --- */
  const loadN = $('[data-load]'), loadBar = $('[data-loadbar]');
  let shown = 0, target = 0;
  const mgr = new THREE.LoadingManager();
  mgr.onProgress = (_, a, b) => (target = a / b);
  const tl = new THREE.TextureLoader(mgr);

  /* --- practice gallery panels (custom shader: duotone → colour on hover, rgb shift, velocity bend) --- */
  const vert = `uniform float uVel,uHover,uTime;varying vec2 vUv;
    void main(){vUv=uv;vec3 p=position;p.z+=sin(uv.y*3.1416)*uVel;p.z+=sin(uv.x*6.0+uTime*2.0)*0.06*uHover;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`;
  const frag = `uniform sampler2D uTex;uniform float uHover,uReveal;uniform vec2 uRatio;varying vec2 vUv;
    void main(){vec2 uv=(vUv-0.5)*uRatio*(1.0-0.08*uHover)+0.5;float s=0.003+0.012*uHover;
    vec3 c=vec3(texture2D(uTex,uv+vec2(s,0.0)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(s,0.0)).b);
    float g=dot(c,vec3(0.299,0.587,0.114));vec3 duo=mix(vec3(0.05,0.055,0.07),vec3(0.96,0.95,0.95),g);
    duo=mix(duo,duo*vec3(1.0,0.3,0.36)+vec3(0.14,0.0,0.03),0.45*(1.0-vUv.y));
    vec3 col=mix(duo,c,uHover*0.9);
    float a=1.0-smoothstep(uReveal-0.07,uReveal,vUv.y);
    float edge=smoothstep(uReveal-0.012,uReveal,vUv.y)*a;col=mix(col,vec3(1.0,0.1,0.2)*2.0,edge);
    gl_FragColor=vec4(col,a);
    #include <colorspace_fragment>
    }`;
  const AREAS = [['commercial-law', 'commercial'], ['property-law', 'property'], ['family-law', 'family-law'], ['litigation', 'litigation'], ['wills-estates', 'wills-estates']];
  const areaStops = $$('[data-area]');
  const panels = AREAS.map(([img, id], i) => {
    const tex = tl.load(`assets/${img}.png`); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true,
      uniforms: { uTex: { value: tex }, uVel: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 }, uReveal: { value: 0 }, uRatio: { value: new THREE.Vector2(0.8, 1) } } });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.5, 24, 24), mat);
    const left = areaStops[i].classList.contains('stop--right');
    const sx = small ? 1.7 : 4.3;
    mesh.position.set(left ? -sx : sx, small ? 1.6 : 0.2, worldZ(+areaStops[i].dataset.z) - 9);
    mesh.rotation.y = left ? 0.32 : -0.32;
    if (small) mesh.scale.setScalar(0.62);
    mesh.userData = { id, hover: 0 };
    // thin frame
    const fr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(5.5, 6.8)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.18 }));
    mesh.add(fr);
    scene.add(mesh); return mesh;
  });

  /* --- process gates --- */
  const gates = $$('.stop--step').map((s, i) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.035, 16, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.15, 0.32), toneMapped: false }));
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.01, 8, 160), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 }));
    const ticks = new THREE.Group();
    for (let k = 0; k < 24; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 })); const a = k / 24 * Math.PI * 2; t.position.set(Math.cos(a) * 4.0, Math.sin(a) * 4.0, 0); t.rotation.z = a + Math.PI / 2; ticks.add(t); }
    g.add(ring, ring2, ticks); g.position.set(0, camXY(+s.dataset.z)[1], worldZ(+s.dataset.z) - 7);
    g.userData = { ring, ticks, i }; scene.add(g); return g;
  });

  /* --- post --- */
  let composer = null;
  if (!small && !lowGPU) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.55, 0.85));
    composer.addPass(new OutputPass());
  }

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight);
  });

  /* --- hover picking on panels --- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;
  addEventListener('click', e => {
    if (!hovered || e.target.closest('a,button,input,select,textarea,form')) return;
    wipe.classList.add('on'); setTimeout(() => (location.href = `services.html#${hovered.userData.id}`), 700);
  });

  const clock = new THREE.Clock();
  /* --- intro --- */
  hero.userData.b.position.z = -40; hero.userData.b.rotation.y = -1.1; hero.userData.bl.position.x = 40;
  // intro is driven by the render clock (frame-rate independent, no tween library)
  let introDone = false, introAt = -1;
  const expo = k => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
  const intro = () => { finishLoad(); introAt = clock.getElapsedTime(); };
  const runIntro = t => {
    if (introAt < 0 || introDone) return;
    const e = t - introAt, a = expo(clamp(e / 2.4, 0, 1)), b = expo(clamp((e - 0.9) / 1.8, 0, 1));
    hero.userData.b.position.z = -40 * (1 - a); hero.userData.b.rotation.y = -1.1 * (1 - a);
    hero.userData.bl.position.x = 40 * (1 - b);
    if (b >= 1) introDone = true;
  };

  /* --- loop --- */
  let D = 0, loaded = false, t0 = performance.now(), frames = 0, fpsT = performance.now() + 3000;
  const tick = () => {
    const t = clock.getElapsedTime();
    lenis?.raf(performance.now());

    // loader counter (min 1.4s so the mark reads)
    if (!loaded) {
      const minT = clamp((performance.now() - t0) / 1400, 0, 1);
      shown = Math.min(target, minT); // time-based, not frame-based
      if (performance.now() - t0 > 6000) shown = 1; // never trap the visitor
      loadN.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      loadBar.style.transform = `scaleX(${shown})`;
      if (shown > 0.995) { loaded = true; intro(); }
    }

    runIntro(t);
    // depth from scroll
    const st = depthAt(scrollY);
    D = lerp(D, st.d, (reduce || window.__snap) ? 1 : 0.075);
    const [x, y] = camXY(D);
    const px = touch ? 0 : nx * 0.7, py = touch ? 0 : ny * 0.45;
    camera.position.set(x + px, y + py, worldZ(D));
    camera.lookAt(x + px * 0.3, y + py * 0.3, worldZ(D) - 12);
    camera.rotation.z += (touch ? 0 : nx * -0.02);
    camLight.position.copy(camera.position).add(new THREE.Vector3(0, 1, 2));

    // HUD
    hudItems.forEach((li, i) => li.classList.toggle('on', i === st.chap));
    depthEl.textContent = String(Math.round(D * 3)).padStart(3, '0');
    hudLine.style.transform = `scaleY(${clamp(D / maxD, 0, 1)})`;
    hint.classList.toggle('off', scrollY > 40);
    document.body.classList.toggle('past-hero', D > 6);
    nav.classList.toggle('glass', scrollY > 40);

    // hero mark: float + mouse tilt
    hero.visible = worldZ(D) > -12;
    if (introDone || !reduce) {
      const calm = 1 - clamp(D / 16, 0, 1); // settle so the window lines up for the fly-through
      hero.rotation.y = lerp(hero.rotation.y, (nx * 0.35 + Math.sin(t * 0.4) * 0.06 - 0.12) * calm, 0.05);
      hero.rotation.x = lerp(hero.rotation.x, (-ny * 0.2 + Math.sin(t * 0.5) * 0.03) * calm, 0.05);
      hero.position.y = HY + Math.sin(t * 0.8) * 0.12 * (1 - clamp(D / 14, 0, 1));
    }
    // finale mark: assembles as you approach
    const fd = clamp((camera.position.z - finale.position.z - 20) / 24, 0, 1);
    finale.userData.bl.position.x = ease(fd) * 30;
    finale.userData.b.position.z = -ease(fd) * 12;
    finale.rotation.y = Math.sin(t * 0.35) * 0.18 + nx * 0.2;
    finale.visible = camera.position.z - finale.position.z < 60;

    // road draws ahead of the camera
    const end = Math.min(roadStart - roadLen, camera.position.z - 34);
    const len = Math.max(0.01, roadStart - end);
    road.scale.z = len; road.position.z = roadStart - len / 2;
    road.visible = D > 36;

    // panels
    ndc.set(mx / innerWidth * 2 - 1, -(my / innerHeight * 2 - 1)); ray.setFromCamera(ndc, camera);
    const hit = touch ? null : ray.intersectObjects(panels, false)[0]?.object;
    if (hit !== hovered) { hovered = hit || null; setCursor(hovered ? 'label' : '', 'Explore'); }
    const v = clamp(vel * 0.02, -0.9, 0.9);
    panels.forEach(p => {
      const u = p.material.uniforms, dist = camera.position.z - p.position.z;
      u.uReveal.value = clamp((30 - dist) / 9, 0, 1.08);
      p.userData.hover = lerp(p.userData.hover, p === hovered ? 1 : 0, 0.08);
      u.uHover.value = p.userData.hover; u.uVel.value = lerp(u.uVel.value, v, 0.1); u.uTime.value = t;
      p.position.y += Math.sin(t * 0.6 + p.position.z) * 0.002;
    });

    // gates
    gates.forEach(g => {
      g.userData.ticks.rotation.z = t * 0.15 * (g.userData.i % 2 ? -1 : 1);
      const dist = camera.position.z - g.position.z;
      const s = clamp(1 - (dist - 4) / 30, 0.35, 1); g.userData.ring.scale.setScalar(lerp(0.6, 1, s));
    });

    points.rotation.z = t * 0.01;
    vel *= 0.92;

    // cursor
    cx = lerp(cx, mx, 0.2); cy = lerp(cy, my, 0.2);
    cur.style.transform = `translate(${cx}px,${cy}px)`;

    // adaptive quality: if the device can't hold ~30fps, drop bloom then resolution
    const now = performance.now(); if (now < fpsT) frames = 0; else frames++;
    if (now - fpsT > 2000) {
      const fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now;
      if (fps < 30 && composer) { composer = null; }
      else if (fps < 24 && renderer.getPixelRatio() > 0.75) { renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() - 0.5)); }
    }
    composer ? composer.render() : renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(() => { if (!loaded) { loaded = true; intro(); } }, 6000); // safety even if frames are throttled
  // textures may already be cached
  setTimeout(() => { if (target === 0) target = 1; }, 2500);
}
