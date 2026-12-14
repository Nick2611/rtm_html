import { openVisor, readItems, type VisorItem } from './visor';
import { setWhatsApp } from './whatsapp';

/** Lo que la página emite en build para cada espacio (ver components/pantallas-led/Casos.astro). */
export interface CasoData { titulo: string; texto: string; cta: string; href: string; nota: string; verTodo: string; items: VisorItem[] }

/** "¿Dónde la querés instalar?": el selector cambia foto, texto y consulta; la foto abre el visor. */
export function iniciarCasos(section: HTMLElement) {
  const data = readItems<CasoData[]>(section.querySelector('[data-casos]'));
  const selector = [...section.querySelectorAll<HTMLButtonElement>('.choice button')];
  const photos = [...section.querySelectorAll<HTMLImageElement>('#zoom-work img')];
  const opener = section.querySelector<HTMLButtonElement>('#zoom-work')!;
  const seeAll = section.querySelector<HTMLButtonElement>('.see-all')!;
  const inquiry = section.querySelector<HTMLAnchorElement>('.inquiry')!;
  let story = 0;

  function select(i: number) {
    story = i;
    const c = data[i];
    selector.forEach((b, k) => b.setAttribute('aria-pressed', String(i === k)));
    photos.forEach((img, k) => { img.hidden = i !== k; });
    section.querySelector('.case-photo figcaption > span')!.textContent = c.titulo;
    seeAll.querySelector('span')!.textContent = c.verTodo;
    section.querySelector('.case-copy p')!.textContent = c.texto;
    inquiry.querySelector('span')!.textContent = c.cta;
    setWhatsApp(inquiry, c.href);
  }
  selector.forEach((b, i) => b.addEventListener('click', () => select(i)));

  const openScene = (source: HTMLElement) => openVisor(data[story].items, 0, {
    opener: source, label: data[story].titulo, origin: k => (k === 0 ? photos[story] : null),
  });
  opener.addEventListener('click', () => openScene(opener));
  seeAll.addEventListener('click', () => openScene(seeAll));

  // "Usar el formulario" deja escrita la consulta del espacio elegido, sin pisar lo que la persona escribió.
  let lastNote = '';
  section.querySelector('.by-form')!.addEventListener('click', () => {
    const field = document.querySelector<HTMLTextAreaElement>('#mensaje');
    if (!field || (field.value.trim() && field.value !== lastNote)) return;
    lastNote = data[story].nota;
    field.value = lastNote;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
