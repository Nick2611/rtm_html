/**
 * Las filas de fotos de components/sitio/Rail.astro y su foto ampliada. El deslizamiento es el nativo (dedo,
 * trackpad, rueda horizontal); acá están los botones, el teclado, los videos y el diálogo.
 */
import { anotarLugar, conAtras } from './atras';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

interface Fila { cards: HTMLElement[]; index: () => number; go: (i: number, animate?: boolean) => void; step: (delta: 1 | -1, animate?: boolean) => void }

/** Botones, contador y destinos de una fila que se desliza de costado. Sirve para la fila y para la ampliada. */
function fila(list: HTMLElement, controls: ParentNode, change?: (index: number) => void): Fila {
  const cards = [...list.children] as HTMLElement[];
  const prev = controls.querySelector<HTMLButtonElement>('.prev')!;
  const next = controls.querySelector<HTMLButtonElement>('.next')!;
  const count = controls.querySelector('.count')!;
  // El destino del desplazamiento en curso: dos clics seguidos avanzan dos fotos, no una.
  let goal: number | null = null;
  let timer = 0, shown = 0, width = list.clientWidth;
  const end = () => list.scrollWidth - list.clientWidth;
  const left = (i: number) => Math.min(end(), cards[i].offsetLeft - cards[0].offsetLeft);
  const at = () => goal ?? list.scrollLeft;

  function index() {
    const x = at();
    // En el final cuenta la última, aunque entren varias en la pantalla.
    if (x > 1 && x >= end() - 2) return cards.length - 1;
    return cards.reduce((best, _, i) => Math.abs(left(i) - x) < Math.abs(left(best) - x) ? i : best, 0);
  }
  function update() {
    prev.setAttribute('aria-disabled', String(at() <= 2));
    next.setAttribute('aria-disabled', String(at() >= end() - 2));
    const now = index();
    if (now === shown) return;
    shown = now;
    count.textContent = `${now + 1} de ${cards.length}`;
    change?.(now);
  }
  const release = () => { goal = null; };
  // Sin eventos de scroll durante un rato, el desplazamiento terminó.
  function settle(ms: number) {
    clearTimeout(timer);
    timer = window.setTimeout(() => { release(); update(); }, ms);
  }
  function go(i: number, animate = true) {
    const smooth = animate && !reduced.matches;
    goal = smooth ? left(i) : null;
    // Pisa la espera del desplazamiento anterior: si vencía ahora, borraba este destino.
    settle(400);
    list.scrollTo({ left:left(i), behavior:smooth ? 'smooth' : 'instant' });
    update();
  }
  function step(delta: 1 | -1, animate = true) {
    const x = at();
    const i = delta > 0 ? cards.findIndex((_, i) => left(i) > x + 2) : cards.findLastIndex((_, i) => left(i) < x - 2);
    if (i >= 0) go(i, animate);
  }
  // detail 0: el botón se activó con el teclado, que no anima.
  prev.onclick = e => step(-1, e.detail > 0);
  next.onclick = e => step(1, e.detail > 0);
  for (const type of ['pointerdown', 'wheel', 'touchstart']) list.addEventListener(type, release, { passive:true });
  // Al girar el teléfono el navegador corre la fila antes de avisar: ese desplazamiento no elige otra foto.
  list.addEventListener('scroll', () => {
    if (list.clientWidth !== width) return;
    settle(140);
    update();
  }, { passive:true });
  new ResizeObserver(() => {
    if (!list.clientWidth) return;
    if (list.clientWidth === width) { release(); update(); return; }
    width = list.clientWidth;
    go(shown, false);
  }).observe(list);
  return { cards, index, go, step };
}

const arrow = (e: KeyboardEvent) =>
  // Alt+← y Cmd+← son del navegador.
  e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLVideoElement ? 0 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;

function iniciarRail(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('.rail')!;
  const visor = root.querySelector<HTMLDialogElement>('.visor')!;
  const strip = visor.querySelector<HTMLElement>('.visor__strip')!;
  const links = [...list.querySelectorAll<HTMLAnchorElement>('a')];
  const row = fila(list, root.querySelector('.arrows')!);

  list.addEventListener('keydown', e => {
    const delta = arrow(e);
    if (!delta) return;
    e.preventDefault();
    row.step(delta, false);
    if (e.target !== list) links[row.index()].focus({ preventScroll:true });
  });
  // Con Tab, la foto enfocada se muestra entera. Se espera un cuadro: WebKit corre su propio desplazamiento
  // hacia el foco después del evento.
  list.addEventListener('focusin', e => {
    const i = links.indexOf(e.target as HTMLAnchorElement);
    if (i >= 0 && links[i].matches(':focus-visible')) requestAnimationFrame(() => row.go(i, false));
  });

  // ---------- Videos: mudos y en bucle, sólo mientras se ven ----------
  const clips = [...list.querySelectorAll('video')];
  const visible = new Set<HTMLVideoElement>();
  const calm = () => reduced.matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const play = () => {
    for (const clip of clips) {
      if (visible.has(clip) && !visor.open && !calm()) clip.play().catch(() => {});
      else clip.pause();
    }
  };
  const watch = new IntersectionObserver(entries => {
    for (const e of entries) {
      const clip = e.target as HTMLVideoElement;
      if (e.isIntersecting) visible.add(clip); else visible.delete(clip);
    }
    play();
  }, { threshold:.6 });
  for (const clip of clips) {
    clip.addEventListener('playing', () => { clip.dataset.on = ''; });
    watch.observe(clip);
  }
  if (clips.length) reduced.addEventListener('change', play);

  // ---------- Foto ampliada ----------
  const films = [...strip.querySelectorAll('video')];
  // La foto a la vista. Se guarda porque al cerrar la fila ampliada deja de medir.
  let current = 0;
  const showing = (i: number) => {
    if (!visor.open) return;
    current = i;
    for (const film of films) if (!big.cards[i].contains(film)) film.pause();
    // Un video abierto arranca solo, con sonido y controles: lo pidió quien lo tocó.
    big.cards[i].querySelector('video')?.play().catch(() => {});
  };
  const big = fila(strip, visor, showing);
  const back = conAtras('foto', () => visor.close());
  let volver = () => {};
  links.forEach((link, i) => {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      // Safari no enfoca los enlaces al hacer clic: sin esto, al cerrar el foco se pierde.
      link.focus({ preventScroll:true });
      volver = anotarLugar(list);
      visor.showModal();
      big.go(i, false);
      showing(i);
      play();
      back.abierta();
    });
  });
  visor.addEventListener('close', () => {
    for (const film of films) film.pause();
    volver();
    row.go(current, false);
    links[current].focus({ preventScroll:true });
    play();
    back.cerrada();
  });
  visor.querySelector<HTMLButtonElement>('.close')!.onclick = () => visor.close();
  visor.addEventListener('click', e => {
    if (!(e.target as Element).closest('img, video, figcaption, button')) visor.close();
  });
  visor.addEventListener('keydown', e => {
    const delta = arrow(e);
    if (!delta) return;
    e.preventDefault();
    big.step(delta, false);
  });
}

export function iniciarRails(): void {
  document.querySelectorAll<HTMLElement>('.fotos').forEach(iniciarRail);
}
