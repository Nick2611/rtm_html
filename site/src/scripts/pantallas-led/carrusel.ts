import { openVisor, readItems, type VisorItem } from './visor';

/**
 * "Más instalaciones": estante con scroll nativo y scroll-snap. Las flechas avanzan 80 % del ancho;
 * cada foto abre el visor y, al cerrar, el estante deja a la vista la foto en la que quedó.
 */
export function iniciarCarrusel(section: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = (): ScrollBehavior => (reduce.matches ? 'instant' : 'smooth');
  const list = section.querySelector<HTMLUListElement>('#projects')!;
  const cards = [...list.children] as HTMLElement[];
  const buttons = cards.map(li => li.querySelector('button')!);
  const prev = section.querySelector<HTMLButtonElement>('#prev')!;
  const next = section.querySelector<HTMLButtonElement>('#next')!;
  const state = section.querySelector<HTMLElement>('#project-state')!;
  const items = readItems<VisorItem[]>(section.querySelector('[data-instalaciones]'));

  function update() {
    prev.setAttribute('aria-disabled', String(list.scrollLeft < 2));
    next.setAttribute('aria-disabled', String(list.scrollLeft + list.clientWidth >= list.scrollWidth - 2));
    const origin = cards[0].offsetLeft;
    const found = cards.findIndex(li => li.offsetLeft - origin >= list.scrollLeft - 2);
    const first = found < 0 ? cards.length - 1 : found;
    state.textContent = `Instalación ${first + 1} de ${cards.length}. ${items[first].title}`;
  }
  let timer = 0;
  list.addEventListener('scroll', () => { clearTimeout(timer); timer = window.setTimeout(update, 150); }, { passive: true });
  list.addEventListener('scrollend', update);
  new ResizeObserver(update).observe(list);

  prev.addEventListener('click', () => list.scrollBy({ left: -list.clientWidth * 0.8, behavior: behavior() }));
  next.addEventListener('click', () => list.scrollBy({ left: list.clientWidth * 0.8, behavior: behavior() }));

  // Trae la foto k entera a la vista, alineada a su punto de snap. Lo usan el foco con teclado y el
  // visor, que al cerrar en otra foto la acomoda antes de la animación de vuelta.
  function reveal(k: number) {
    const box = list.getBoundingClientRect(), card = cards[k].getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(list).paddingLeft) || 0;
    if (card.left < box.left + pad - 1 || card.right > box.right - pad + 1) list.scrollLeft += card.left - box.left - pad;
  }
  buttons.forEach((b, i) => {
    // Con teclado, la foto enfocada entra entera; el foco que devuelve el visor ya lo acomodó reveal().
    b.addEventListener('focus', e => {
      const from = e.relatedTarget as Element | null;
      if (b.matches(':focus-visible') && !from?.closest('#visor')) reveal(i);
    });
    b.addEventListener('click', () => openVisor(items, i, {
      opener: b, label: 'Fotos de instalaciones',
      origin: k => buttons[k].querySelector('img'), returnFocus: k => buttons[k], beforeClose: reveal,
    }));
  });
}

/** Cinta de logos: se pausa con su botón y fuera de pantalla. El loop es CSS sobre dos listas iguales. */
export function iniciarLogos(partners: HTMLElement) {
  const pause = partners.querySelector<HTMLButtonElement>('#marquee-btn')!;
  pause.addEventListener('click', () => {
    const paused = partners.classList.toggle('still');
    pause.setAttribute('aria-label', paused ? 'Reanudar logos' : 'Pausar logos');
  });
  new IntersectionObserver(([entry]) => partners.classList.toggle('off', !entry.isIntersecting)).observe(partners);
}
