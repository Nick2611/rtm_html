/**
 * Filtro en el lugar para el catálogo y Proyectos (components/catalogo/Filtro.astro).
 * El estado vive en el hash (#totems), así el enlace se puede compartir y location.search queda como llegó: lo leen
 * los sitelinks de Google Ads y la medición. Un hash ajeno (#ficha-…, #obra-…) no cambia el filtro.
 */
export interface Filtro {
  readonly actual: string;
  /** Aplica una opción y la deja en el hash. */
  elegir(id: string): void;
}
interface Opciones {
  barra: HTMLElement;
  /** Opción con la que arranca la página si el hash no nombra ninguna. */
  inicial?: string;
  /** Muestra lo que corresponde y devuelve el texto que se anuncia ("4 modelos"). */
  aplicar(id: string): string;
  /** Donde empieza la lista: al filtrar con la barra fija, la página vuelve ahí. */
  lista: HTMLElement;
}

const reducido = matchMedia('(prefers-reduced-motion: reduce)');

export function iniciarFiltro({ barra, inicial, aplicar, lista }: Opciones): Filtro {
  const enlaces = [...barra.querySelectorAll<HTMLAnchorElement>('[data-filtro]')];
  const estado = barra.querySelector<HTMLElement>('[data-filtro-estado]')!;
  const tira = enlaces[0].closest('ul')!;
  const todos = enlaces[0].dataset.filtro!;
  const enlace = (id: string) => enlaces.find(a => a.dataset.filtro === id);
  const delHash = () => (enlace(location.hash.slice(1)) ? location.hash.slice(1) : undefined);
  let actual = todos;

  function mostrar(id: string, anunciar = true) {
    actual = id;
    const activo = enlace(id)!;
    enlaces.forEach(a => (a === activo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    // La opción elegida queda a la vista en la tira del teléfono, con parte de la siguiente asomando.
    tira.scrollTo({ left: activo.offsetLeft - (tira.clientWidth - activo.offsetWidth) / 2, behavior: reducido.matches ? 'instant' : 'smooth' });
    const texto = aplicar(id);
    if (anunciar) estado.textContent = [activo.firstChild!.textContent!.trim(), texto].filter(Boolean).join(': ');
  }
  /** Si la barra ya está fija, la lista nueva empieza justo debajo. */
  function alPrincipio() {
    const tope = lista.getBoundingClientRect().top - barra.offsetHeight;
    if (tope < 0) scrollBy({ top: tope, behavior: 'instant' });
  }
  function elegir(id: string) {
    history.replaceState(history.state, '', `#${id}`);
    mostrar(id);
    alPrincipio();
  }

  barra.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('[data-filtro]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const cambia = a.dataset.filtro !== actual;
    elegir(a.dataset.filtro!);
    // Con el teclado (detail 0) el cambio es inmediato.
    if (cambia && e.detail && !reducido.matches) lista.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  });
  addEventListener('popstate', () => {
    const id = delHash();
    if (id && id !== actual) mostrar(id);
  });

  mostrar(delHash() ?? (inicial && enlace(inicial) ? inicial : todos), false);
  return { get actual() { return actual; }, elegir };
}
