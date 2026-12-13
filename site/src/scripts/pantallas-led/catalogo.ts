import { closable, showFrom } from './dialogo';
import { readItems } from './visor';
import { setWhatsApp } from './whatsapp';

export interface FichaFoto { src: string; w: number; h: number; alt: string; thumb: string }
export interface FichaData {
  name: string; uso: string; description: string;
  step: string; light: string; refresh: string; size: string;
  quote: string; fotos: FichaFoto[];
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

/**
 * Catálogo plegado: filtros por uso, anclas que lo abren y la ficha de cada modelo en un diálogo.
 * #modelos-title abre el catálogo; #modelos-indoor y #modelos-outdoor (los enlaces del menú del
 * resto del sitio) además lo filtran.
 */
export function iniciarCatalogo(section: HTMLElement, sheet: HTMLDialogElement) {
  const disclosure = section.querySelector<HTMLDetailsElement>('.details-main')!;
  const filters = [...section.querySelectorAll<HTMLButtonElement>('.filters button')];
  const rows = [...section.querySelectorAll<HTMLLIElement>('#list li')];
  const filterState = section.querySelector<HTMLElement>('#filter-state')!;
  const fichas = readItems<FichaData[]>(section.querySelector('[data-fichas]'));

  function filtrar(filter: HTMLButtonElement, announce = true) {
    const uso = filter.dataset.uso;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === filter)));
    rows.forEach(row => { row.hidden = !!uso && row.dataset.uso !== uso; });
    if (announce) filterState.textContent = `${rows.filter(r => !r.hidden).length} modelos. ${filter.textContent}`;
  }
  filters.forEach(f => f.addEventListener('click', () => filtrar(f)));

  const anclas = new Map<string, HTMLButtonElement | null>([
    ['#modelos-title', null], ['#modelos-indoor', filters[1]], ['#modelos-outdoor', filters[2]],
  ]);
  function abrirEn(hash: string) {
    if (!anclas.has(hash)) return false;
    disclosure.open = true;
    const filter = anclas.get(hash);
    if (filter) filtrar(filter, false);
    return true;
  }
  if (abrirEn(location.hash)) section.querySelector('#modelos-title')!.scrollIntoView();
  addEventListener('hashchange', () => abrirEn(location.hash));
  // Se abre antes de que el navegador siga el enlace, así el destino ya es visible al desplazarse.
  document.addEventListener('click', e => {
    const link = (e.target as Element).closest?.('a[href^="#"]');
    if (link) abrirEn(link.getAttribute('href')!);
  }, true);

  // Ficha.
  const strip = sheet.querySelector<HTMLUListElement>('.strip')!;
  const thumbs = sheet.querySelector<HTMLElement>('.thumbs')!;
  const imageState = sheet.querySelector<HTMLElement>('#image-state')!;
  const quote = sheet.querySelector<HTMLAnchorElement>('#quote')!;
  const text = (id: string, value: string) => { sheet.querySelector(`#${id}`)!.textContent = value; };
  let current = -1;
  closable(sheet);

  function setImage(i: number) {
    if (i === current || !sheet.open) return;
    current = i;
    thumbs.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    imageState.textContent = `Foto ${i + 1} de ${strip.children.length}. ${strip.children[i].querySelector('img')!.alt}`;
  }
  const goImage = (i: number) => strip.scrollTo({ left: i * strip.clientWidth, behavior: reduce.matches ? 'instant' : 'smooth' });
  strip.addEventListener('scroll', () => {
    if (strip.clientWidth) setImage(clamp(Math.round(strip.scrollLeft / strip.clientWidth), 0, strip.children.length - 1));
  }, { passive: true });
  strip.addEventListener('keydown', e => {
    if (!KEYS.includes(e.key)) return;
    e.preventDefault();
    const last = strip.children.length - 1;
    goImage(e.key === 'Home' ? 0 : e.key === 'End' ? last : clamp(current + (e.key === 'ArrowRight' ? 1 : -1), 0, last));
  });
  thumbs.addEventListener('keydown', e => {
    if (!KEYS.includes(e.key)) return;
    e.preventDefault();
    const buttons = [...thumbs.children] as HTMLButtonElement[], n = buttons.length;
    const index = buttons.indexOf(e.target as HTMLButtonElement);
    const target = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    buttons[target].focus();
    goImage(target);
  });

  function abrirFicha(f: FichaData, source: HTMLElement) {
    text('model-name', f.name); text('use', f.uso); text('description', f.description);
    text('step', f.step); text('light', f.light); text('refresh', f.refresh); text('size', f.size);
    quote.querySelector('span')!.textContent = `Cotizar ${f.name}`;
    setWhatsApp(quote, f.quote);
    current = -1;
    const many = f.fotos.length > 1;
    strip.replaceChildren(...f.fotos.map(foto => {
      const li = document.createElement('li'), img = new Image(foto.w, foto.h);
      img.src = foto.src; img.alt = foto.alt; img.decoding = 'async';
      li.append(img);
      return li;
    }));
    thumbs.replaceChildren(...(many ? f.fotos.map((foto, i) => {
      const b = document.createElement('button'), mini = new Image(48, 48);
      b.type = 'button';
      b.setAttribute('aria-label', `Foto ${i + 1}. ${foto.alt}`);
      mini.src = foto.thumb; mini.alt = '';
      b.append(mini);
      b.addEventListener('click', () => goImage(i));
      return b;
    }) : []));
    strip.tabIndex = many ? 0 : -1;
    thumbs.hidden = !many;
    showFrom(sheet, source);
    sheet.querySelector('.sheet-main')!.scrollTop = 0;
    strip.scrollTo({ left: 0, behavior: 'instant' });
    setImage(0);
  }
  section.querySelectorAll<HTMLButtonElement>('.modelo').forEach(b =>
    b.addEventListener('click', () => abrirFicha(fichas[Number(b.dataset.index)], b)));

  // En celular la ficha es una hoja: arrastrar la manija más de 86 px hacia abajo la cierra.
  const handle = sheet.querySelector<HTMLElement>('.handle')!;
  let swipe: { start: number; id: number; distance: number } | null = null;
  handle.addEventListener('pointerdown', e => {
    if (!e.isPrimary || reduce.matches) return;
    swipe = { start: e.clientY, id: e.pointerId, distance: 0 };
    handle.setPointerCapture(e.pointerId);
    sheet.style.transition = 'none';
  });
  handle.addEventListener('pointermove', e => {
    if (e.pointerId !== swipe?.id) return;
    swipe.distance = Math.max(0, e.clientY - swipe.start);
    sheet.style.transform = `translateY(${swipe.distance}px)`;
  });
  handle.addEventListener('lostpointercapture', () => {
    if (swipe && swipe.distance > 86) sheet.close();
    sheet.style.transition = '';
    sheet.style.transform = '';
    swipe = null;
  });
}
