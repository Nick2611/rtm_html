/**
 * El catálogo (pages/productos.astro): filtro, buscador, enlaces directos y lo que cambia con la categoría o el modelo.
 * - ?cat= filtra, ?sub= baja hasta el grupo y ?model= abre la ficha, sin tocar location.search. Se atienden una vez por
 *   entrada del historial: al volver atrás o recargar, la página queda donde estaba. Un valor que no existe se ignora.
 * - Lo buscado queda en #buscar=<texto>.
 * - La ficha es de components/sitio/Ficha.astro: se abre con #ficha-<modelo>. Acá se le suman la subcategoría del
 *   evento y el enlace al formulario.
 * - El título de la pestaña y el mensaje del acceso fijo siguen a la categoría, el grupo y el modelo a la vista.
 */
import { iniciarFiltro } from './filtro';
import { escribirHash, leerHash } from '../sitio/hash';
import { wa } from '../../data/site';
import type { FichaData } from '../sitio/ficha';

const TODOS = 'todos';
const normal = (texto: string) => texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function iniciarCatalogo() {
  const $ = <T extends HTMLElement = HTMLElement>(s: string, en: ParentNode = document) => en.querySelector<T>(s)!;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string, en: ParentNode = document) => [...en.querySelectorAll<T>(s)];
  const lista = $('#todos'), barra = $('.filtro'), estado = $('[data-filtro-estado]');
  const secciones = $$('[data-categoria]'), tarjetas = $$<HTMLAnchorElement>('a[data-model]', lista);
  const campo = $<HTMLInputElement>('#global-search'), vacio = $('[data-vacio]');
  const dialogo = $<HTMLDialogElement>('dialog.ficha'), cotizar = $<HTMLAnchorElement>('[data-f=quote]', dialogo);
  const formulario = $<HTMLAnchorElement>('[data-formulario]'), acceso = $<HTMLAnchorElement>('#catalog-whatsapp-cta');

  const seccionDe = (el: Element) => el.closest<HTMLElement>('[data-categoria]')!;
  const grupoDe = (el: Element) => el.closest<HTMLElement>('[data-grupo]')!;
  const tarjetaDe = (modelo?: string | null) => tarjetas.find(a => a.dataset.model === modelo);

  // ---- Enlace directo
  const consulta = new URLSearchParams(location.search);
  function pedido(): { seccion?: HTMLElement; grupo?: HTMLElement; tarjeta?: HTMLAnchorElement } {
    const tarjeta = tarjetaDe(consulta.get('model'));
    if (tarjeta) return { seccion: seccionDe(tarjeta), grupo: grupoDe(tarjeta), tarjeta };
    let cat = consulta.get('cat'), sub = consulta.get('sub');
    // Enlaces viejos: Pórticos era una subcategoría, y Cabezales móviles no tiene modelos propios.
    if (cat === 'soluciones' && sub === 'porticos') { cat = 'porticos'; sub = null; }
    if (sub === 'cabezales-moviles') sub = 'beam';
    const seccion = secciones.find(s => s.id === cat);
    return { seccion, grupo: seccion && $$('[data-grupo]', seccion).find(g => g.dataset.grupo === sub) };
  }
  const directo = pedido();

  // ---- Qué se ve
  const modelos: FichaData[] = JSON.parse($('[data-modelos]', dialogo).textContent!);
  const textoDe = new Map<Element, string>(tarjetas.map(a => {
    const m = modelos.find(x => x.slug === a.dataset.model)!, seccion = seccionDe(a), grupo = grupoDe(a);
    return [a, normal([m.name, m.name.replace(/[^a-z0-9]/gi, ''), $('h2', seccion).textContent, grupo.dataset.nombre,
      m.use, m.description, ...[...m.main, ...m.rest].map(([, valor]) => valor)].join(' '))];
  }));
  // LED Trucks no tiene modelos: se busca por su texto y el de sus fotos.
  secciones.filter(s => !$('a[data-model]', s)).forEach(s => textoDe.set(s, normal([s.textContent, ...$$<HTMLImageElement>('img', s).map(i => i.alt)].join(' '))));

  /** Muestra lo que coincide con la categoría y la búsqueda. Devuelve la cantidad, "4 modelos", o nada si no hay. */
  function pintar(cat: string, buscado = '') {
    const palabras = normal(buscado).split(/\s+/).filter(Boolean);
    // "RI 960" es un modelo, no dos palabras: suelto, "ri" está en "interior" y traía seis.
    const junto = palabras.join('');
    const modelo = palabras.length > 1 && [...textoDe.values()].some(t => t.split(' ').some(w => w.startsWith(junto)));
    const coincide = (el: Element) => (modelo ? [junto] : palabras).every(p => textoDe.get(el)!.includes(p));
    let n = 0;
    secciones.forEach(s => {
      const propias = tarjetas.filter(a => s.contains(a));
      let visibles = 0;
      propias.forEach(a => {
        const ver = coincide(a);
        a.closest('li')!.hidden = !ver;
        if (ver) visibles++;
      });
      s.hidden = (cat !== TODOS && s.id !== cat) || !(propias.length ? visibles : coincide(s));
      if (!s.hidden) n += visibles;
    });
    lista.classList.toggle('buscando', palabras.length > 0);
    vacio.hidden = secciones.some(s => !s.hidden);
    $('p', vacio).textContent = `No hay ningún modelo con "${buscado.trim()}".`;
    return n ? `${n} ${n === 1 ? 'modelo' : 'modelos'}` : '';
  }
  const filtro = iniciarFiltro({
    barra, lista, inicial: directo.seccion?.id,
    aplicar(id) {
      campo.value = '';
      const cantidad = pintar(id);
      actualizar(id);
      return cantidad;
    },
  });
  // La regla con la que productos.astro adelantó el filtro.
  document.getElementById('directo')?.remove();
  function buscar() {
    const valor = campo.value;
    if (!valor.trim()) { filtro.elegir(TODOS); return; }
    // Se busca en todo el catálogo. Cambiar de categoría limpia el campo: se repone.
    if (filtro.actual !== TODOS) { filtro.elegir(TODOS); campo.value = valor; }
    escribirHash('buscar', valor);
    estado.textContent = pintar(TODOS, valor) || (vacio.hidden ? 'LED Trucks' : 'Ningún modelo');
  }
  campo.addEventListener('input', buscar);
  // En el teléfono, "Buscar" baja el teclado y deja ver los resultados.
  campo.addEventListener('keydown', e => { if (e.key === 'Enter' && matchMedia('(pointer: coarse)').matches) campo.blur(); });
  $('button', vacio).addEventListener('click', () => { campo.value = ''; buscar(); campo.focus(); });

  // ---- Título y acceso fijo
  function actualizar(cat: string) {
    const seccion = secciones.find(s => s.id === cat);
    const grupo = seccion && seccion === directo.seccion ? directo.grupo : undefined;
    const tarjeta = dialogo.open ? tarjetaDe(cotizar.dataset.model) : undefined;
    const partes = tarjeta ? [tarjeta.textContent, seccionDe(tarjeta).dataset.nombre] : [grupo?.dataset.nombre, seccion?.dataset.nombre];
    document.title = `${partes.filter(Boolean).join(' - ') || 'Productos'} — RTM Pantallas LED`;

    // Los eventos llevan el modelo y la categoría de la URL sólo mientras siguen a la vista.
    document.body.dataset.queryContext = seccion === directo.seccion && tarjeta === directo.tarjeta ? 'on' : 'off';
    document.body.dataset.category = seccion?.id ?? '';

    const nivel = grupo ? 'catalog-persistent-subcategory' : seccion ? 'catalog-persistent-category' : 'catalog-persistent';
    acceso.dataset.context = acceso.dataset.conversionPlacement = nivel;
    acceso.toggleAttribute('data-category', Boolean(seccion));
    acceso.toggleAttribute('data-subcategory', Boolean(grupo));
    if (seccion) acceso.dataset.category = seccion.id;
    if (grupo) acceso.dataset.subcategory = grupo.dataset.grupo;
    acceso.href = wa(seccion
      ? `Hola, estoy viendo ${$('h2', seccion).textContent} y quiero asesoramiento.`
      : 'Hola, estoy viendo el catálogo de RTM y quiero asesoramiento para elegir una solución LED.');
    // conversion-tracking.js guarda el primer mensaje: si queda, seguiría enviando el anterior.
    acceso.removeAttribute('data-rtm-wa-base-text');
  }

  // ---- Ficha
  $('.ficha__foot', dialogo).append(formulario);
  formulario.hidden = false;
  function completarFicha() {
    const tarjeta = dialogo.open && tarjetaDe(cotizar.dataset.model);
    if (tarjeta) {
      const { category, subcategory, model } = tarjeta.dataset;
      cotizar.dataset.subcategory = subcategory;
      Object.assign(formulario.dataset, { category, subcategory, model });
      const datos = {
        producto: tarjeta.textContent!, categoria: seccionDe(tarjeta).dataset.nombre!,
        subcategoria: grupoDe(tarjeta).dataset.nombre!, origen: 'catalogo',
      };
      formulario.href = `/index.html?${new URLSearchParams(datos)}#contacto`;
    }
    actualizar(filtro.actual);
  }
  const cambios = new MutationObserver(completarFicha);
  cambios.observe(dialogo, { attributeFilter: ['open'] });
  cambios.observe(cotizar, { attributeFilter: ['data-model'] });
  completarFicha();

  // ---- Al llegar. Hasta la categoría o el grupo ya bajó productos.astro.
  const buscado = leerHash('buscar') ?? (location.hash ? null : consulta.get('search'));
  if (buscado) { campo.value = buscado; buscar(); }
  if (!history.state?.visto) {
    const { tarjeta } = directo, abrir = tarjeta && !location.hash;
    history.replaceState({ ...history.state, visto: true }, '', abrir ? `#ficha-${tarjeta.dataset.model}` : undefined);
    if (abrir) {
      tarjeta.closest('li')!.scrollIntoView({ block: 'center', behavior: 'instant' });
      // Abre la ficha sin un clic: un clic mediría product_detail_click.
      dispatchEvent(new HashChangeEvent('hashchange'));
    }
  }
}
