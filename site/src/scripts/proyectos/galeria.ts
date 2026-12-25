/** Une el filtro, la galería y el visor de /proyectos.html. */
import { iniciarFiltro } from '../catalogo/filtro';
import { iniciarVisor, type ObraVisor } from './visor';

export function iniciarGaleria() {
  const galeria = document.querySelector<HTMLElement>('[data-galeria]')!;
  const lista = galeria.querySelector<HTMLUListElement>('.obras')!;
  const items = [...lista.children] as HTMLLIElement[];
  const id = (li: HTMLLIElement) => li.id.replace('obra-', '');
  const mas = galeria.querySelector<HTMLElement>('[data-mas]')!;
  // Pasó el filtro pero todavía no se muestra: el tope lo pone proyectos.css.
  const plegada = (li: HTMLLIElement) => !li.hidden && !li.getClientRects().length;
  /** Muestra todos los proyectos. Queda anotado para cuando se vuelve con Atrás. */
  function desplegar() {
    lista.dataset.todos = '';
    mas.hidden = true;
    history.replaceState({ ...history.state, todos: true }, '');
  }
  if (history.state?.todos) desplegar();
  mas.querySelector('button')!.addEventListener('click', () => {
    const primera = items.find(plegada);
    desplegar();
    primera?.querySelector('a')!.focus({ preventScroll: true });
  });

  iniciarFiltro({
    barra: galeria.querySelector<HTMLElement>('.filtro')!,
    lista,
    aplicar(tipo) {
      items.forEach(li => { li.hidden = tipo !== 'todos' && !li.dataset.tipos!.split(' ').includes(tipo); });
      const visibles = items.filter(li => !li.hidden);
      mas.hidden = !visibles.some(plegada);
      return visibles.length === 1 ? '1 proyecto' : `${visibles.length} proyectos`;
    },
  });
  const obras = JSON.parse(galeria.querySelector('[data-obras]')!.textContent!) as ObraVisor[];
  iniciarVisor(document.querySelector<HTMLDialogElement>('dialog.visor')!, obras, () => items.filter(li => !li.hidden).map(id), obra => {
    if (items.some(li => id(li) === obra && plegada(li))) desplegar();
  });
}
