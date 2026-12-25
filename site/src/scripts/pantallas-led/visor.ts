/**
 * Visor a pantalla completa de "¿Dónde la querés instalar?" (components/pantallas-led/Casos.astro).
 * - Abre y cierra desde la miniatura (respeta object-fit: cover y object-position). El script sólo mide:
 *   deja la partida o la llegada en --v-transform, --v-clip y --v-opacity y pone o quita .is-away; la
 *   transición es de CSS (#visor en styles/pantallas-led.css). .is-held la suspende mientras se arrastra.
 * - El deslizamiento horizontal es scroll nativo con scroll-snap.
 * - Arrastrar en vertical cierra: la foto sigue al dedo y al soltar decide con la velocidad proyectada.
 * - Al cerrar, el foco vuelve al elemento que corresponde a la foto actual.
 * - Con reduced motion no hay transición: abre y cierra de inmediato, sin esperar nada.
 */
import { anotarLugar, conAtras } from '../sitio/atras';

interface Base { w: number; h: number; alt: string; title: string; text: string }
export type VisorItem = (Base & { kind: 'image'; src: string }) | (Base & { kind: 'video'; video: string; poster: string });

export interface VisorOptions {
  label?: string;
  opener?: HTMLElement;
  origin?: (i: number) => Element | null | undefined;
  returnFocus?: (i: number) => HTMLElement | undefined;
  beforeClose?: (i: number) => void;
}

interface State { x: number; y: number; s: number; c: [number, number, number, number]; r?: number }
interface Measure { T: DOMRect; cover: boolean; px: number; py: number; r: number }
interface Rect { left: number; top: number; width: number; height: number }

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const icon = (d: string) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const CLOSE = icon('M4 4l16 16M4 20 20 4'), ARROW = icon('M2 12h20m-8-8 8 8-8 8');
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

const rubber = (o: number, d: number) => o * d * 0.55 / (d + 0.55 * Math.abs(o));
const project = (v: number) => v / 1000 * 0.99 / (1 - 0.99);
const fit = (r: number, w: number, h: number) => (w / h > r ? [h * r, h] : [w, w / r]);

// Un estado describe la foto del visor con transform-origin 0 0 y un recorte.
const transform = (st: State) => `translate3d(${st.x}px,${st.y}px,0) scale(${st.s})`;
const inset = (st: State) => `inset(${st.c.map(v => v + 'px').join(' ')} round ${st.r ?? 14}px)`;

// Estado que hace coincidir la foto en reposo (rect R) con la miniatura de la página.
function measure(el: Element | null | undefined): Measure | null {
  if (!el) return null;
  const T = el.getBoundingClientRect();
  if (!T.width || T.bottom < 0 || T.top > innerHeight || T.right < 0 || T.left > innerWidth) return null;
  const cs = getComputedStyle(el);
  const pos = cs.objectPosition.split(' ').map(v => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
  // Las puntas redondeadas son del marco de la miniatura, que recorta la foto.
  const r = parseFloat(getComputedStyle(el.parentElement!).borderTopLeftRadius) || 0;
  return { T, cover: cs.objectFit === 'cover', px: pos[0] ?? 0.5, py: pos[1] ?? 0.5, r };
}
function stateFrom(m: Measure | null, R: Rect): State | null {
  if (!m) return null;
  const { T, cover, px, py, r } = m;
  const s = cover ? Math.max(T.width / R.width, T.height / R.height) : Math.min(T.width / R.width, T.height / R.height);
  const ox = Math.max(0, R.width * s - T.width), oy = Math.max(0, R.height * s - T.height);
  return { x: T.left - ox * px - R.left, y: T.top - oy * py - R.top, s, c: [oy * py / s, ox * (1 - px) / s, oy * (1 - py) / s, ox * px / s], r: r / s };
}

let dlg: HTMLDialogElement;
let scrim: HTMLElement, track: HTMLUListElement, count: HTMLElement, prevButton: HTMLButtonElement, nextButton: HTMLButtonElement;
let chrome: HTMLElement[] = [];
let items: VisorItem[] = [], index = 0, opts: VisorOptions = {};
let metrics: { pl: number; pt: number; cw: number; ch: number } = { pl: 0, pt: 0, cw: 0, ch: 0 };
let closing = false, idle = 0, volver = () => {};
let drag: { id: number; x: number; y: number; base: { tx: number; ty: number }; mode: 'x' | 'y' | null; samples: [number, number, number][] } | null = null;
// Mientras la foto está fuera de su lugar (arrastre o vuelta en curso) hay una pose.
let pose: { tx: number; ty: number; ox: number; oy: number } | null = null;
let cancelSettle = () => {};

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
  [...track.children].forEach((li, k) => li.firstElementChild!.classList.toggle('is-current', k === index));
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
// La foto sigue al dedo con estilos en línea; al soltar, clear() los quita y CSS hace el resto.
function paint(st: State, scrimOpacity: number) {
  media()!.style.transform = transform(st);
  scrim.style.opacity = String(scrimOpacity);
}
function clear() {
  const m = media();
  if (m) m.style.transform = '';
  scrim.style.opacity = '';
  setChrome('');
}
// Fuera de su lugar: en la miniatura (st) o, si no hay miniatura a la vista, desvanecida.
function setAway(st: State | null, fallback = 'scale(.96)') {
  dlg.style.setProperty('--v-transform', st ? transform(st) : fallback);
  dlg.style.setProperty('--v-clip', st ? inset(st) : 'inset(0px round 14px)');
  dlg.style.setProperty('--v-opacity', st ? '1' : '0');
  dlg.classList.add('is-away');
}
// Avisa cuando termina la transición de la foto. El temporizador cubre el caso sin recorrido.
function whenSettled(done: () => void) {
  cancelSettle();
  const m = media()!;
  const end = (e?: TransitionEvent) => {
    if (e && (e.target !== m || e.propertyName !== 'transform')) return;
    cancelSettle();
    done();
  };
  const timer = window.setTimeout(end, 420);
  m.addEventListener('transitionend', end);
  cancelSettle = () => { clearTimeout(timer); m.removeEventListener('transitionend', end); cancelSettle = () => {}; };
}

function finish() { if (dlg.open) dlg.close(); }

// Sale hacia la miniatura de la foto actual. Con reduced motion, o si todavía no terminó de abrir, cierra ya.
function leave(fallback?: string) {
  closing = true;
  playActive();
  volver();
  opts.beforeClose?.(index);
  if (reduce.matches || (dlg.classList.contains('is-held') && !pose)) { finish(); return; }
  setAway(stateFrom(measure(opts.origin?.(index)), rest()), fallback);
  dlg.classList.remove('is-held');
  clear();
  whenSettled(finish);
}
// Cerrar con botón, Esc o un toque fuera de la foto.
function close() {
  if (!closing && dlg.open) leave();
}

// Atrás cierra el visor, no la página.
const back = conAtras('visor', () => { if (dlg) close(); });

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
// Dónde está la foto en medio de la vuelta, para retomarla sin salto.
function grab() {
  const mx = new DOMMatrixReadOnly(getComputedStyle(media()!).transform), s = mx.a;
  return { tx: mx.e - pose!.ox * (1 - s), ty: s < 1 ? (1 - s) / 0.35 * innerHeight : mx.f };
}
function release(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if (d.mode !== 'y') { if (pose) snapBack(); return; }
  const [t0, , y0] = d.samples[0], [t1, , y1] = d.samples.at(-1)!;
  const vy = (y1 - y0) / (Math.max(16, t1 - t0) / 1000);
  if (pose!.ty + project(vy) > Math.min(innerHeight * 0.18, 150) && vy > -250) dismiss();
  else snapBack();
}
function snapBack() {
  dlg.classList.remove('is-held');
  clear();
  if (reduce.matches) pose = null;
  else whenSettled(() => { pose = null; });
}
function dismiss() {
  // Sin miniatura a la vista, la foto sigue hacia abajo y se desvanece.
  const { st } = poseState(pose!);
  leave(transform({ ...st, y: st.y + innerHeight * 0.5 }));
}

function create() {
  dlg = document.createElement('dialog');
  dlg.id = 'visor';
  dlg.innerHTML = `<div class="v-scrim"></div><ul class="v-track" tabindex="0" aria-label="Fotos. Usá las flechas para cambiar."></ul>
<div class="v-top v-chrome"><p class="v-count" aria-live="polite"></p><button class="v-close" aria-label="Cerrar visor" autofocus>${CLOSE}</button></div>
<button class="v-nav v-prev v-chrome" aria-label="Anterior">${ARROW}</button><button class="v-nav v-next v-chrome" aria-label="Siguiente">${ARROW}</button>
<div class="v-cap v-chrome" aria-hidden="true"><p class="v-title"></p><p class="v-text"></p></div>`;
  document.body.append(dlg);
  const $ = <T extends Element>(s: string) => dlg.querySelector<T>(s)!;
  scrim = $('.v-scrim'); track = $('.v-track'); count = $('.v-count');
  prevButton = $('.v-prev'); nextButton = $('.v-next');
  chrome = [...dlg.querySelectorAll<HTMLElement>('.v-chrome')];

  dlg.addEventListener('close', () => {
    track.querySelectorAll('video').forEach(v => v.pause());
    cancelSettle(); drag = null; pose = null; closing = false;
    clear();
    dlg.classList.remove('is-away', 'is-held');
    back.cerrada();
    track.replaceChildren();
    (opts.returnFocus?.(index) || opts.opener)?.focus({ preventScroll: true });
  });
  track.addEventListener('pointerdown', e => {
    if (closing || !e.isPrimary || e.button > 0) return;
    let base = { tx: 0, ty: 0 };
    if (pose) {
      base = grab();
      Object.assign(pose, base);
      cancelSettle();
      dlg.classList.add('is-held');
      follow();
    }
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
      dlg.classList.add('is-held');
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
  volver = options.opener ? anotarLugar(options.opener) : () => {};
  track.replaceChildren(...list.map(build));
  dlg.classList.toggle('single', list.length < 2);
  dlg.setAttribute('aria-label', options.label || 'Fotos');
  update();
  // Arranca fuera de lugar y sin transición; cuando la foto está lista, CSS la lleva a su sitio.
  dlg.classList.add('is-held');
  setAway(null);
  dlg.showModal();
  back.abierta();
  layout();
  track.scrollLeft = index * track.clientWidth;
  const m = media()!;
  if (m instanceof HTMLImageElement) await Promise.race([m.decode().catch(() => {}), new Promise(r => setTimeout(r, 180))]);
  if (closing || !dlg.open || items !== list) return;
  setAway(reduce.matches ? null : stateFrom(from, rest()));
  void dlg.offsetWidth;
  dlg.classList.remove('is-held', 'is-away');
  playActive();
}

/** Lee la lista del visor que la página emite en build como <script type="application/json">. */
export const readItems = <T>(el: Element | null): T => JSON.parse(el?.textContent || 'null') as T;
