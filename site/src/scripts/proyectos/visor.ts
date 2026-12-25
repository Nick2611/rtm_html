/**
 * Visor de obras (components/proyectos/Visor.astro).
 * - El deslizamiento es scroll nativo con scroll-snap; los botones y las flechas mueven la misma tira.
 * - Abrir agrega #obra-<id> al historial: Atrás cierra. Entrar directo con ese hash abre la obra.
 * - Los videos no tienen sonido: arrancan solos al llegar, salvo con movimiento reducido.
 * - Al cerrar, el foco vuelve a la obra que se estaba mirando.
 */
export interface MedioVisor { src: string; w: number; h: number; alt: string; video?: string }
export interface ObraVisor { id: string; titulo: string; detalle: string; tipo: string; href: string; medios: MedioVisor[] }

const PREFIJO = '#obra-';
const reducido = matchMedia('(prefers-reduced-motion: reduce)');

/** `visibles` devuelve los ids de las obras que deja el filtro, en orden. `alCerrar` recibe la que se estaba mirando. */
export function iniciarVisor(dialogo: HTMLDialogElement, obras: ObraVisor[], visibles: () => string[], alCerrar: (id: string) => void) {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => dialogo.querySelector<T>(s)!;
  const tira = $<HTMLUListElement>('.visor__tira'), pie = $('.visor__pie'), enlace = $<HTMLAnchorElement>('.visor__pie a');
  const previo = $<HTMLButtonElement>('.visor__paso--previo'), siguiente = $<HTMLButtonElement>('.visor__paso--siguiente');
  let pasos: { obra: ObraVisor; medio: MedioVisor; n: number }[] = [];
  let actual = 0, quieto = 0;

  const delHash = () => (location.hash.startsWith(PREFIJO) ? obras.find(o => o.id === location.hash.slice(PREFIJO.length)) : undefined);

  function lamina({ medio }: { medio: MedioVisor }) {
    const li = document.createElement('li');
    const el = medio.video ? document.createElement('video') : new Image(medio.w, medio.h);
    if (el instanceof HTMLVideoElement) {
      Object.assign(el, { src: medio.video, poster: medio.src, muted: true, loop: true, playsInline: true, controls: true, preload: 'none' });
      el.setAttribute('aria-label', medio.alt);
    } else Object.assign(el, { loading: 'lazy', decoding: 'async', src: medio.src, alt: medio.alt, draggable: false });
    li.append(el);
    return li;
  }
  function pintar() {
    const { obra, n } = pasos[actual];
    pie.querySelector('strong')!.textContent = `${obra.titulo}.`;
    pie.querySelector('p span')!.textContent = [obra.detalle, obra.medios.length > 1 && `${n} de ${obra.medios.length}`].filter(Boolean).join(' ');
    enlace.href = obra.href;
    enlace.querySelector('span')!.textContent = `Ver ${obra.tipo}`;
    previo.setAttribute('aria-disabled', String(actual === 0));
    siguiente.setAttribute('aria-disabled', String(actual === pasos.length - 1));
    if (location.hash !== PREFIJO + obra.id) history.replaceState(history.state, '', PREFIJO + obra.id);
  }
  function reproducir() {
    [...tira.children].forEach((li, i) => {
      const v = li.firstElementChild;
      if (!(v instanceof HTMLVideoElement)) return;
      if (i !== actual || !dialogo.open) v.pause();
      else if (!reducido.matches) v.play().catch(() => {});
    });
  }
  function ir(delta: number, inmediato: boolean) {
    const i = Math.min(Math.max(actual + delta, 0), pasos.length - 1);
    tira.scrollTo({ left: i * tira.clientWidth, behavior: inmediato || reducido.matches ? 'instant' : 'smooth' });
  }

  function mostrar(obra: ObraVisor, teclado: boolean) {
    // Las obras del filtro; la de la portada, o una que el filtro no muestra, va primera.
    const ids = visibles();
    const lista = ids.includes(obra.id) ? ids : [obra.id, ...ids];
    pasos = lista.map(id => obras.find(o => o.id === id)!).flatMap(o => o.medios.map((medio, i) => ({ obra: o, medio, n: i + 1 })));
    actual = pasos.findIndex(p => p.obra === obra);
    tira.replaceChildren(...pasos.map(lamina));
    dialogo.classList.toggle('visor--inmediato', teclado);
    dialogo.showModal();
    tira.scrollTo({ left: actual * tira.clientWidth, behavior: 'instant' });
    pintar();
    reproducir();
  }
  function cerrar() {
    // Si el visor agregó su entrada al historial, cerrar es volver atrás.
    if (history.state?.capa === 'obra') history.back();
    else {
      history.replaceState(history.state, '', location.pathname + location.search);
      dialogo.close();
    }
  }

  // Sin JavaScript cada obra abre su foto; con JavaScript, abrirla en otra pestaña lleva a la obra en esta página.
  document.querySelectorAll<HTMLAnchorElement>('a[data-obra]').forEach(a => { a.href = PREFIJO + a.dataset.obra; });
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-obra]');
    const obra = a && obras.find(o => o.id === a.dataset.obra);
    if (!obra || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    history.pushState({ ...history.state, capa: 'obra' }, '', PREFIJO + obra.id);
    mostrar(obra, e.detail === 0);
  });
  addEventListener('popstate', () => {
    const obra = delHash();
    if (!obra) { if (dialogo.open) dialogo.close(); } else if (!dialogo.open) mostrar(obra, true);
  });

  dialogo.addEventListener('close', () => {
    reproducir();
    const { obra } = pasos[actual];
    alCerrar(obra.id);
    document.querySelector<HTMLElement>(`a[data-obra="${obra.id}"]`)?.focus();
  });
  dialogo.addEventListener('cancel', e => { e.preventDefault(); dialogo.classList.add('visor--inmediato'); cerrar(); });
  dialogo.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target instanceof HTMLVideoElement) return;
    e.preventDefault();
    ir(e.key === 'ArrowRight' ? 1 : -1, true);
  });
  // Un toque en el fondo, fuera de la foto, cierra.
  tira.addEventListener('click', e => { if ((e.target as Element).matches('li, ul')) cerrar(); });
  tira.addEventListener('scroll', () => {
    if (!dialogo.open || !tira.clientWidth) return;
    const i = Math.min(Math.max(Math.round(tira.scrollLeft / tira.clientWidth), 0), pasos.length - 1);
    if (i !== actual) { actual = i; pintar(); }
    clearTimeout(quieto);
    quieto = window.setTimeout(reproducir, 140);
  }, { passive: true });
  addEventListener('resize', () => { if (dialogo.open) tira.scrollTo({ left: actual * tira.clientWidth, behavior: 'instant' }); });
  $('.visor__cerrar').addEventListener('click', e => { dialogo.classList.toggle('visor--inmediato', e.detail === 0); cerrar(); });
  previo.addEventListener('click', e => ir(-1, e.detail === 0));
  siguiente.addEventListener('click', e => ir(1, e.detail === 0));

  const directa = delHash();
  if (directa) mostrar(directa, true);
}
