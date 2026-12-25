/**
 * La ficha de modelo (components/sitio/Ficha.astro): un diálogo por página que abre cualquier <a data-ficha="slug">.
 *
 * La URL manda: con #ficha-<slug> la ficha está abierta y sin él, cerrada. Abrir suma una entrada al historial y
 * anterior/siguiente reemplazan esa entrada, así Atrás siempre cierra. Sólo cambia el hash, nunca location.search.
 * Cerrar con la cruz, Escape, un toque afuera o el gesto cierra en el momento y después retrocede; como
 * history.back() es asíncrono, si en el medio se abre otra ficha su entrada se agrega al terminar de volver.
 */
export interface FichaFoto { src: string; thumb: string; w: number; h: number; alt: string; cut: boolean }
export interface FichaData {
  slug: string; category: string; name: string; use: string; description: string;
  main: [label: string, value: string][];
  rest: [label: string, value: string][];
  photos: FichaFoto[]; quote: string;
}

const HASH = '#ficha-';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
// Mismo corte que styles/ficha.css: ahí la ficha es una hoja que sube desde abajo.
const phone = matchMedia('(max-width: 850px)');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function iniciarFicha(dialog: HTMLDialogElement) {
  const models: FichaData[] = JSON.parse(dialog.querySelector('[data-modelos]')!.textContent!);
  const $ = <T extends HTMLElement = HTMLElement>(name: string) => dialog.querySelector<T>(`[data-f=${name}]`)!;
  const body = $('body'), photos = $('photos'), info = $('info'), strip = $('strip'), thumbs = $('thumbs'), quote = $<HTMLAnchorElement>('quote');
  const from = (hash: string) => (hash.startsWith(HASH) ? models.findIndex(m => m.slug === hash.slice(HASH.length)) : -1);

  let index = -1;                        // modelo a la vista
  let photo = 0;                         // foto a la vista
  let opener: HTMLElement | null = null; // a quién le vuelve el foco
  let returning = false;                 // pedimos history.back() y todavía no llegó
  let queued = -1;                       // ficha abierta mientras tanto: su entrada se agrega al volver
  let back: HTMLElement | null = null;   // quién tenía que quedarse con el foco después de volver

  // ---- Contenido
  const rows = (list: [string, string][]) => list.map(([label, value]) => {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label; dd.textContent = value;
    row.append(dt, dd);
    return row;
  });
  function render(i: number) {
    index = i; photo = 0;
    const m = models[i];
    $('use').textContent = m.use;
    $('name').textContent = m.name;
    $('description').textContent = m.description;
    $('main').replaceChildren(...rows(m.main));
    $('rest').replaceChildren(...rows(m.rest));
    $('main').hidden = !m.main.length;
    $('rest').hidden = !m.rest.length;
    $('say').textContent = `${m.name}, modelo ${i + 1} de ${models.length}`;
    strip.replaceChildren(...m.photos.map((p, k) => {
      const li = document.createElement('li'), img = new Image(p.w, p.h);
      li.classList.toggle('is-cut', p.cut);
      img.alt = p.alt; img.decoding = 'async'; img.draggable = false;
      if (k) img.loading = 'lazy';
      // La miniatura ocupa el lugar hasta que llega la foto grande.
      img.style.backgroundImage = `url("${p.thumb}")`;
      img.onload = () => { img.style.backgroundImage = ''; };
      img.src = p.src;
      li.append(img);
      return li;
    }));
    thumbs.replaceChildren(...(m.photos.length > 1 ? m.photos.map((p, k) => {
      const b = document.createElement('button'), mini = new Image(64, 64);
      b.type = 'button';
      b.classList.toggle('is-cut', p.cut);
      b.setAttribute('aria-label', `Foto ${k + 1}. ${p.alt}`);
      mini.src = p.thumb; mini.alt = '';
      b.append(mini);
      b.onclick = () => goPhoto(k);
      return b;
    }) : []));
    thumbs.hidden = m.photos.length < 2;
    strip.tabIndex = m.photos.length > 1 ? 0 : -1;
    markPhoto(0);
    quote.href = m.quote;
    // conversion-tracking.js guarda el mensaje original al primer clic: sin borrarlo, seguiría cotizando el anterior.
    delete quote.dataset.rtmWaBaseText;
    quote.dataset.category = m.category;
    quote.dataset.model = m.slug;
    body.scrollTop = info.scrollTop = 0;
    strip.scrollTo({ left: 0, behavior: 'instant' });
  }
  function markPhoto(k: number) {
    photo = k;
    [...thumbs.children].forEach((b, n) => b.setAttribute('aria-current', String(n === k)));
    const list = models[index].photos;
    $('photo').textContent = list.length > 1 ? `Foto ${k + 1} de ${list.length}. ${list[k].alt}` : '';
  }
  const goPhoto = (k: number, behavior: ScrollBehavior = reduce.matches ? 'instant' : 'smooth') =>
    strip.scrollTo({ left: k * strip.clientWidth, behavior });

  // ---- Abrir, cambiar y cerrar
  const still = (value: boolean) => dialog.classList.toggle('is-still', value); // sin animación: teclado o Atrás
  function show(i: number, { quiet = false, source = null as HTMLElement | null } = {}) {
    if (source) opener = source;
    still(quiet);
    if (i !== index || !dialog.open) render(i);
    if (!dialog.open) {
      // continuo.css guarda el lugar de la barra de desplazamiento; si no hay barra, guardarlo corre la página.
      dialog.toggleAttribute('data-bar', innerWidth > document.documentElement.clientWidth);
      dialog.showModal();
      goPhoto(0, 'instant');
    }
  }
  function hide(quiet = false) {
    if (!dialog.open) return;
    still(quiet);
    dialog.close();
  }
  const url = (i: number) => location.pathname + location.search + (i < 0 ? '' : HASH + models[i].slug);
  const push = (i: number) => history.pushState({ ...history.state, capa: 'ficha' }, '', url(i));

  function open(i: number, source: HTMLElement, quiet: boolean) {
    const fresh = !dialog.open;
    show(i, { quiet, source });
    if (returning) queued = i;
    else if (fresh && from(location.hash) < 0) push(i);
    else history.replaceState(history.state, '', url(i));
  }
  function step(delta: number, quiet: boolean) {
    const i = (index + delta + models.length) % models.length;
    show(i, { quiet });
    if (!quiet && !reduce.matches) {
      for (const el of [photos, info]) el.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
    }
    if (returning) queued = i;
    else history.replaceState(history.state, '', url(i));
  }
  // La única salida: también pasa por acá el Escape que el navegador no deja cancelar.
  dialog.addEventListener('close', () => {
    if (dialog.open) return; // se volvió a abrir antes de que llegara el aviso
    dialog.style.transform = '';
    dialog.classList.remove('is-held');
    // Con enlace directo no hay a quién devolverle el foco: va a la tarjeta del modelo.
    const target = opener?.isConnected ? opener : document.querySelector<HTMLElement>(`a[data-ficha="${models[index].slug}"]`);
    target?.focus({ preventScroll: true });
    opener = null;
    if (returning) { queued = -1; return; }
    if (from(location.hash) < 0) return;
    if (history.state?.capa === 'ficha') { returning = true; back = target; history.back(); }
    else history.replaceState(history.state, '', url(-1));
  });

  function sync() {
    const i = from(location.hash);
    if (i < 0) hide(true);
    else if (i !== index || !dialog.open) show(i, { quiet: true });
  }
  addEventListener('popstate', () => {
    if (returning) {
      returning = false;
      const i = queued;
      queued = -1;
      if (i >= 0 && dialog.open && from(location.hash) < 0) { push(i); return; }
      // Si la entrada anterior tiene un ancla (#modelos-title), el navegador le saca el foco a la tarjeta al volver.
      const card = back;
      back = null;
      requestAnimationFrame(() => { if (!dialog.open && document.activeElement === document.body) card?.focus({ preventScroll: true }); });
    }
    sync();
  });
  addEventListener('hashchange', () => { if (!returning) sync(); });
  addEventListener('pageshow', e => { if (e.persisted) { returning = false; queued = -1; sync(); } });

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest?.<HTMLElement>('a[data-ficha]');
    const i = link ? models.findIndex(m => m.slug === link.dataset.ficha) : -1;
    if (!link || i < 0) return;
    e.preventDefault();
    open(i, link, e.detail === 0);
  });
  // La primera foto se pide al acercarse: cuando se abre la ficha, ya está.
  const warm = (e: Event) => {
    const link = (e.target as Element).closest?.<HTMLElement>('a[data-ficha]');
    const first = link && models.find(m => m.slug === link.dataset.ficha)?.photos[0];
    if (first) new Image().src = first.src;
  };
  for (const type of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(type, warm, { passive: true });

  $('close').onclick = e => hide((e as MouseEvent).detail === 0);
  $('prev').onclick = e => step(-1, (e as MouseEvent).detail === 0);
  $('next').onclick = e => step(1, (e as MouseEvent).detail === 0);
  dialog.addEventListener('cancel', e => { if (e.target === dialog) { e.preventDefault(); hide(true); } });
  // Un arrastre que empieza adentro (elegir texto) y termina en el fondo no la cierra.
  let pressed: EventTarget | null = null;
  dialog.addEventListener('pointerdown', e => { pressed = e.target; });
  dialog.addEventListener('click', e => { if (e.target === dialog && pressed === dialog) hide(); });

  // ---- Fotos: scroll nativo con snap; las flechas van a la foto siguiente y Home/End a los extremos.
  // Al cambiar el ancho el navegador mueve la fila antes de avisar: ese desplazamiento no elige otra foto.
  let width = 0;
  strip.addEventListener('scroll', () => {
    if (index < 0 || !dialog.open || strip.clientWidth !== width) return;
    const k = clamp(Math.round(strip.scrollLeft / strip.clientWidth), 0, models[index].photos.length - 1);
    if (k !== photo) markPhoto(k);
  }, { passive: true });
  const keys = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const last = models[index].photos.length - 1;
    const k = e.key === 'Home' ? 0 : e.key === 'End' ? last : clamp(photo + (e.key === 'ArrowRight' ? 1 : -1), 0, last);
    goPhoto(k, 'instant');
    markPhoto(k);
    if (thumbs.contains(document.activeElement)) (thumbs.children[k] as HTMLElement).focus();
  };
  strip.addEventListener('keydown', keys);
  thumbs.addEventListener('keydown', keys);
  new ResizeObserver(() => {
    width = strip.clientWidth;
    if (dialog.open) goPhoto(photo, 'instant');
  }).observe(strip);

  // ---- En el teléfono, deslizar la hoja hacia abajo la cierra: desde la barra siempre y desde el contenido
  // cuando está arriba de todo. Decide la distancia o la velocidad. Un segundo dedo cancela el gesto.
  let drag: { x: number; y: number; dy: number; at: number; bar: boolean; on: boolean } | null = null;
  const drop = () => { drag = null; dialog.classList.remove('is-held'); dialog.style.transform = ''; };
  dialog.addEventListener('touchstart', e => {
    if (e.touches.length > 1) { if (drag) drop(); return; }
    if (!phone.matches || !dialog.open) return;
    const t = e.touches[0];
    drag = { x: t.clientX, y: t.clientY, dy: 0, at: e.timeStamp, bar: !body.contains(e.target as Node), on: false };
  }, { passive: true });
  dialog.addEventListener('touchmove', e => {
    if (!drag) return;
    const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 6) return;
      if (dy <= Math.abs(dx) || (!drag.bar && body.scrollTop > 0)) { drag = null; return; }
      drag.on = true;
      still(false);
      dialog.classList.add('is-held');
    }
    if (e.cancelable) e.preventDefault();
    drag.dy = Math.max(0, dy);
    dialog.style.transform = `translateY(${drag.dy}px)`;
  }, { passive: false });
  dialog.addEventListener('touchend', e => {
    if (!drag?.on) { drag = null; return; }
    const { dy, at } = drag, speed = dy / Math.max(1, e.timeStamp - at);
    drop();
    if (dy > dialog.clientHeight * .25 || (dy > 24 && speed > .5)) hide();
  });
  dialog.addEventListener('touchcancel', drop);
  phone.addEventListener('change', drop);

  if (from(location.hash) >= 0) sync();
}
