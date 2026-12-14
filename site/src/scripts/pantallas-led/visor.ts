/**
 * Visor a pantalla completa, compartido por "¿Dónde la querés instalar?" y "Más instalaciones".
 * - Abre y cierra con FLIP desde la miniatura (respeta object-fit: cover y object-position).
 * - El deslizamiento horizontal es scroll nativo con scroll-snap.
 * - Arrastrar en vertical cierra; al soltar decide con la velocidad proyectada.
 * - Al cerrar, el foco vuelve al elemento que corresponde a la foto actual.
 * - Con reduced motion, sólo opacidad.
 */
interface Base { w: number; h: number; alt: string; title: string; text: string }
export type VisorItem = (Base & { kind: 'image'; src: string }) | (Base & { kind: 'video'; video: string; poster: string });

export interface VisorOptions {
  label?: string;
  opener?: HTMLElement;
  origin?: (i: number) => Element | null | undefined;
  returnFocus?: (i: number) => HTMLElement | undefined;
  beforeClose?: (i: number) => void;
}

interface State { x: number; y: number; s: number; c: [number, number, number, number] }
interface Measure { T: DOMRect; cover: boolean; px: number; py: number }
interface Rect { left: number; top: number; width: number; height: number }

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ease = () => getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease';
const icon = (id: string) => `<svg class="icon" width="24" height="24" aria-hidden="true"><use href="#${id}"/></svg>`;
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

// Resorte con los dos parámetros de Apple: response (segundos) y damping ratio.
// Avanza un progreso de 0 a 1 y acepta una velocidad inicial relativa (1/s).
function spring({ velocity = 0, response = 0.35, damping = 1, onUpdate, onDone }:
  { velocity?: number; response?: number; damping?: number; onUpdate: (p: number) => void; onDone: () => void }) {
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
  let x = 0, v = velocity, last = performance.now(), frame = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000), n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    last = now;
    for (let i = 0; i < n; i++) { v += (-k * (x - 1) - c * v) * h; x += v * h; }
    if (Math.abs(v) < 0.01 && Math.abs(1 - x) < 0.001) { onUpdate(1); onDone(); return; }
    onUpdate(x);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
const rubber = (o: number, d: number) => o * d * 0.55 / (d + 0.55 * Math.abs(o));
const project = (v: number) => v / 1000 * 0.99 / (1 - 0.99);
const fit = (r: number, w: number, h: number) => (w / h > r ? [h * r, h] : [w, w / r]);

// Un estado describe la foto del visor con transform-origin 0 0 y un recorte.
const transform = (st: State) => `translate3d(${st.x}px,${st.y}px,0) scale(${st.s})`;
const inset = (st: State) => `inset(${st.c.map(v => v + 'px').join(' ')})`;
const mix = (a: State, b: State, p: number): State => ({
  x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: a.s + (b.s - a.s) * p,
  c: a.c.map((v, i) => v + (b.c[i] - v) * p) as State['c'],
});

// Estado que hace coincidir la foto en reposo (rect R) con la miniatura de la página.
function measure(el: Element | null | undefined): Measure | null {
  if (!el) return null;
  const T = el.getBoundingClientRect();
  if (!T.width || T.bottom < 0 || T.top > innerHeight || T.right < 0 || T.left > innerWidth) return null;
  const cs = getComputedStyle(el);
  const pos = cs.objectPosition.split(' ').map(v => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
  return { T, cover: cs.objectFit === 'cover', px: pos[0] ?? 0.5, py: pos[1] ?? 0.5 };
}
function stateFrom(m: Measure | null, R: Rect): State | null {
  if (!m) return null;
  const { T, cover, px, py } = m;
  const s = cover ? Math.max(T.width / R.width, T.height / R.height) : Math.min(T.width / R.width, T.height / R.height);
  const ox = Math.max(0, R.width * s - T.width), oy = Math.max(0, R.height * s - T.height);
  return { x: T.left - ox * px - R.left, y: T.top - oy * py - R.top, s, c: [oy * py / s, ox * (1 - px) / s, oy * (1 - py) / s, ox * px / s] };
}

let dlg: HTMLDialogElement;
let scrim: HTMLElement, track: HTMLUListElement, count: HTMLElement, prevButton: HTMLButtonElement, nextButton: HTMLButtonElement;
let chrome: HTMLElement[] = [];
let items: VisorItem[] = [], index = 0, opts: VisorOptions = {};
let metrics: { pl: number; pt: number; cw: number; ch: number } = { pl: 0, pt: 0, cw: 0, ch: 0 };
let anims: Animation[] = [], settle: (() => void) | null = null, closing = false, idle = 0;
let drag: { id: number; x: number; y: number; base: { tx: number; ty: number }; mode: 'x' | 'y' | null; samples: [number, number, number][] } | null = null;
let pose: { tx: number; ty: number; ox: number; oy: number } | null = null;

const media = (i = index) => track.children[i]?.firstElementChild as HTMLImageElement | HTMLVideoElement | undefined;
const rest = (i = index): Rect => {
  const it = items[i], [w, h] = fit(it.w / it.h, metrics.cw, metrics.ch);
  return { left: metrics.pl + (metrics.cw - w) / 2, top: metrics.pt + (metrics.ch - h) / 2, width: w, height: h };
};

function build(it: VisorItem) {
  const li = document.createElement('li');
  li.className = 'v-slide';
  if (it.kind === 'video') {
    const m = document.createElement('video');
    Object.assign(m, { muted: true, playsInline: true, loop: true, controls: true, preload: 'none', poster: it.poster });
    m.dataset.src = it.video;
    m.setAttribute('aria-label', it.alt);
    m.className = 'v-media';
    li.append(m);
  } else {
    const m = document.createElement('img');
    Object.assign(m, { src: it.src, alt: it.alt, decoding: 'async', draggable: false });
    m.className = 'v-media';
    li.append(m);
  }
  return li;
}
function layout() {
  const cs = getComputedStyle(track.firstElementChild!);
  const pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop);
  metrics = { pl, pt, cw: track.clientWidth - pl - parseFloat(cs.paddingRight), ch: track.clientHeight - pt - parseFloat(cs.paddingBottom) };
  items.forEach((_, i) => {
    const r = rest(i), m = media(i)!;
    m.style.width = r.width + 'px';
    m.style.height = r.height + 'px';
  });
}
function update() {
  const it = items[index];
  count.textContent = `${index + 1} de ${items.length}`;
  dlg.querySelector('.v-title')!.textContent = it.title;
  dlg.querySelector('.v-text')!.textContent = it.text;
  prevButton.setAttribute('aria-disabled', String(index === 0));
  nextButton.setAttribute('aria-disabled', String(index === items.length - 1));
}
function playActive() {
  track.querySelectorAll('video').forEach(v => {
    if (v === media() && !closing) {
      if (!v.src) { v.preload = 'metadata'; v.src = v.dataset.src!; }
      if (!reduce.matches) v.play().catch(() => {});
    } else v.pause();
  });
}
function go(delta: number) {
  const i = clamp(index + delta, 0, items.length - 1);
  track.scrollTo({ left: i * track.clientWidth, behavior: reduce.matches ? 'instant' : 'smooth' });
}
const setChrome = (o: string) => chrome.forEach(el => { el.style.opacity = o; });
function paint(st: State, scrimOpacity: number, mediaOpacity = 1) {
  const m = media()!;
  m.style.transform = transform(st);
  m.style.clipPath = st.c.some(v => v > 0.01) ? inset(st) : '';
  m.style.opacity = String(mediaOpacity);
  scrim.style.opacity = String(scrimOpacity);
}
function clear() {
  const m = media();
  if (m) { m.style.transform = ''; m.style.clipPath = ''; m.style.opacity = ''; }
  scrim.style.opacity = '';
  setChrome('');
}

function finish() { if (dlg.open) dlg.close(); }

// Cerrar con botón, Esc o un toque fuera de la foto: vuelve a la miniatura por el mismo camino.
function close() {
  if (closing || !dlg.open) return;
  closing = true;
  playActive();
  if (anims.some(a => a.playState === 'running')) {
    anims.forEach(a => a.reverse());
    anims[0].finished.then(finish, finish);
    return;
  }
  anims.forEach(a => a.cancel());
  opts.beforeClose?.(index);
  const m = media()!, R = rest();
  const end = reduce.matches ? null : stateFrom(measure(opts.origin?.(index)), R);
  const timing: KeyframeAnimationOptions = { duration: end ? 260 : 200, easing: ease(), fill: 'forwards' };
  anims = [
    end
      ? m.animate([{ transform: 'none', clipPath: 'inset(0px)' }, { transform: transform(end), clipPath: inset(end) }], timing)
      : m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: reduce.matches ? 'none' : 'scale(.96)' }], timing),
    scrim.animate([{ opacity: getComputedStyle(scrim).opacity }, { opacity: 0 }], timing),
    ...chrome.map(el => el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { ...timing, duration: 140 })),
  ];
  anims[0].finished.then(finish, finish);
}

// Arrastre vertical para cerrar. El desplazamiento horizontal queda en manos del scroll nativo.
function poseState(p: NonNullable<typeof pose>) {
  const y = p.ty > 0 ? p.ty : rubber(p.ty, innerHeight);
  const k = clamp(Math.max(y, 0) / innerHeight, 0, 1), s = 1 - k * 0.35;
  return { st: { x: p.tx + p.ox * (1 - s), y: y + p.oy * (1 - s), s, c: [0, 0, 0, 0] } as State, k };
}
function follow() {
  const { st, k } = poseState(pose!);
  paint(st, 1 - Math.min(k * 2.4, 1) * 0.88);
  setChrome(String(1 - Math.min(k * 7, 1)));
}
function release(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if (d.mode !== 'y') return;
  const [t0, , y0] = d.samples[0], [t1, , y1] = d.samples.at(-1)!;
  const vy = (y1 - y0) / (Math.max(16, t1 - t0) / 1000);
  if (pose!.ty + project(vy) > Math.min(innerHeight * 0.18, 150) && vy > -250) dismiss(vy);
  else snapBack(vy);
}
function snapBack(vy: number) {
  if (reduce.matches) { clear(); pose = null; return; }
  const start = { ...pose! };
  settle = spring({
    velocity: start.ty ? clamp(vy / -start.ty, -12, 12) : 0, response: 0.35, damping: 0.8,
    onUpdate: p => { pose!.tx = start.tx * (1 - p); pose!.ty = start.ty * (1 - p); follow(); },
    onDone: () => { settle = null; pose = null; clear(); },
  });
}
function dismiss(vy: number) {
  closing = true;
  playActive();
  opts.beforeClose?.(index);
  const { st: from, k } = poseState(pose!);
  const scrimFrom = 1 - Math.min(k * 2.4, 1) * 0.88;
  const end = reduce.matches ? null : stateFrom(measure(opts.origin?.(index)), rest());
  const target = end || { ...from, y: from.y + innerHeight * 0.5 };
  const distance = target.y - from.y;
  setChrome('0');
  settle = spring({
    velocity: distance > 1 ? clamp(vy / distance, 0, 12) : 0, response: 0.38, damping: 1,
    onUpdate: p => paint(mix(from, target, p), scrimFrom * (1 - p), end ? 1 : 1 - p),
    onDone: () => { settle = null; finish(); },
  });
}

function create() {
  dlg = document.createElement('dialog');
  dlg.id = 'visor';
  dlg.innerHTML = `<div class="v-scrim"></div><ul class="v-track" tabindex="0" aria-label="Fotos. Usá las flechas para cambiar."></ul>
<div class="v-top v-chrome"><p class="v-count" aria-live="polite"></p><button class="v-close" aria-label="Cerrar visor" autofocus>${icon('close')}</button></div>
<button class="v-nav v-prev v-chrome" aria-label="Anterior">${icon('arrow')}</button><button class="v-nav v-next v-chrome" aria-label="Siguiente">${icon('arrow')}</button>
<div class="v-cap v-chrome" aria-hidden="true"><p class="v-title"></p><p class="v-text"></p></div>`;
  document.body.append(dlg);
  const $ = <T extends Element>(s: string) => dlg.querySelector<T>(s)!;
  scrim = $('.v-scrim'); track = $('.v-track'); count = $('.v-count');
  prevButton = $('.v-prev'); nextButton = $('.v-next');
  chrome = [...dlg.querySelectorAll<HTMLElement>('.v-chrome')];

  dlg.addEventListener('close', () => {
    track.querySelectorAll('video').forEach(v => v.pause());
    anims.forEach(a => a.cancel());
    anims = []; settle?.(); settle = null; drag = null; pose = null; closing = false;
    clear();
    track.replaceChildren();
    (opts.returnFocus?.(index) || opts.opener)?.focus({ preventScroll: true });
  });
  track.addEventListener('pointerdown', e => {
    if (closing || !e.isPrimary || e.button > 0) return;
    if (anims.length) { anims.forEach(a => a.cancel()); anims = []; }
    const base = settle && pose ? { tx: pose.tx, ty: pose.ty } : { tx: 0, ty: 0 };
    settle?.(); settle = null;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, base, mode: null, samples: [[e.timeStamp, e.clientX, e.clientY]] };
  });
  track.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.mode) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.mode = Math.abs(dy) > Math.abs(dx) || drag.base.ty ? 'y' : 'x';
      if (drag.mode === 'x') { drag = null; return; }
      track.setPointerCapture(e.pointerId);
      const R = rest();
      pose = { tx: drag.base.tx, ty: drag.base.ty, ox: clamp(e.clientX - R.left, 0, R.width), oy: clamp(e.clientY - R.top, 0, R.height) };
      if (drag.base.ty) { drag.x -= drag.base.tx; drag.y -= drag.base.ty; }
    }
    drag.samples.push([e.timeStamp, e.clientX, e.clientY]);
    while (drag.samples.length > 2 && e.timeStamp - drag.samples[0][0] > 100) drag.samples.shift();
    pose!.tx = e.clientX - drag.x;
    pose!.ty = e.clientY - drag.y;
    follow();
  });
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('click', e => {
    const target = e.target as Element;
    if (pose || target !== target.closest('.v-slide')) return;
    close();
  });
  track.addEventListener('scroll', () => {
    if (!items.length) return;
    const i = clamp(Math.round(track.scrollLeft / track.clientWidth), 0, items.length - 1);
    if (i !== index) { index = i; update(); }
    clearTimeout(idle);
    idle = window.setTimeout(playActive, 140);
  }, { passive: true });
  prevButton.onclick = () => go(-1);
  nextButton.onclick = () => go(1);
  $<HTMLButtonElement>('.v-close').onclick = close;
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('keydown', e => {
    if ((e.target as Element).tagName === 'VIDEO' || closing) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  addEventListener('resize', () => {
    if (!dlg.open || !items.length) return;
    layout();
    track.scrollLeft = index * track.clientWidth;
  });
}

export async function openVisor(list: VisorItem[], i: number, options: VisorOptions = {}) {
  if (!dlg) create();
  items = list; index = i; opts = options; closing = false; pose = null;
  const from = measure(options.origin?.(i));
  track.replaceChildren(...list.map(build));
  dlg.classList.toggle('single', list.length < 2);
  dlg.setAttribute('aria-label', options.label || 'Fotos');
  update();
  const m = media()!;
  m.style.opacity = '0';
  scrim.style.opacity = '0';
  setChrome('0');
  dlg.showModal();
  layout();
  track.scrollLeft = index * track.clientWidth;
  if (m instanceof HTMLImageElement) await Promise.race([m.decode().catch(() => {}), new Promise(r => setTimeout(r, 180))]);
  const start = reduce.matches ? null : stateFrom(from, rest());
  const timing: KeyframeAnimationOptions = { duration: reduce.matches ? 200 : 300, easing: ease(), fill: 'both' };
  anims = [
    start
      ? m.animate([{ transform: transform(start), clipPath: inset(start) }, { transform: 'none', clipPath: 'inset(0px)' }], timing)
      : m.animate([{ opacity: 0 }, { opacity: 1 }], timing),
    scrim.animate([{ opacity: 0 }, { opacity: 1 }], timing),
    ...chrome.map(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, delay: start ? 90 : 0 })),
  ];
  clear();
  playActive();
  Promise.all(anims.map(a => a.finished)).then(() => { if (!closing) { anims.forEach(a => a.cancel()); anims = []; } }, () => {});
}

/** Lee la lista del visor que la página emite en build como <script type="application/json">. */
export const readItems = <T>(el: Element | null): T => JSON.parse(el?.textContent || 'null') as T;
