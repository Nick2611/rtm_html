/**
 * Menú, fichas de modelo, carrusel de instalaciones, foto ampliada y cinta de logos del prototipo
 * Continuo. El formulario es el real: lo valida y lo envía /js/contact-form.js.
 */
export interface Ficha {
  name: string; environment: string; description: string;
  pitch: string; brightness: string; refresh: string; size: string;
  quote: string; images: { src: string; alt: string; thumb: string }[];
}

export function iniciarPagina(): void {
  const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const $$ = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $<HTMLButtonElement>('#menu');
  const products = $<HTMLDetailsElement>('.products');
  function toggleMenu(open: boolean) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use')!.setAttribute('href', open ? '#close' : '#bars');
    if (!open) products.open = false;
  }
  const mobile = matchMedia('(max-width:850px), (max-width:980px) and (max-height:520px)');
  function orderMenu() {
    toggleMenu(false);
    if (mobile.matches) menu.before($('.contact-link'));
    else $('#nav').after($('.contact-link'));
  }
  orderMenu();
  mobile.addEventListener('change', orderMenu);
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {
    const target = e.target as Element;
    if (!target.closest('.products')) products.open = false;
    if (target.closest('a') || !target.closest('header')) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (products.open) {
      products.open = false;
      products.querySelector('summary')!.focus();
    } else if (menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menu.focus();
    }
  });
  $('header').addEventListener('focusout', e => {
    const next = e.relatedTarget as Node | null;
    if (next && !(e.currentTarget as Element).contains(next)) toggleMenu(false);
  });

  // El campo enfocado no queda debajo del acceso a WhatsApp.
  $('#contact-form').addEventListener('focusin', event => {
    const field = (event.target as Element).closest('.form-field');
    if (!field) return;
    const box = field.getBoundingClientRect();
    if (box.top < 0 || box.bottom > $('.dock').getBoundingClientRect().top) field.scrollIntoView({ block:'center', behavior:'instant' });
  });

  for (const dialog of $$<HTMLDialogElement>('dialog')) {
    dialog.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close();
    let downOnBackdrop = false;
    dialog.onpointerdown = e => { downOnBackdrop = e.target === dialog; };
    dialog.onclick = e => {
      if (downOnBackdrop && e.target === dialog) dialog.close();
      downOnBackdrop = false;
    };
  }
  const sheet = $<HTMLDialogElement>('#sheet');
  const fichas = JSON.parse($('#sheet-data').textContent!) as Ficha[];
  function openModel(model: Ficha) {
    $('#model-name').textContent = model.name;
    $('#environment').textContent = model.environment;
    $('#description').textContent = model.description;
    $('#pitch').textContent = model.pitch;
    $('#brightness').textContent = model.brightness;
    $('#refresh').textContent = model.refresh;
    $('#size').textContent = model.size;
    $('#quote-model span').textContent = model.name;
    const quote = $<HTMLAnchorElement>('#quote-model');
    quote.href = model.quote;
    // conversion-tracking.js guarda el texto del primer clic: sin borrarlo, otra ficha mandaría ese mensaje.
    delete quote.dataset.rtmWaBaseText;

    const images = model.images;
    const thumbs = $('#thumbnails');
    const product = $<HTMLImageElement>('#product');
    function select(index: number) {
      product.src = images[index].src;
      product.alt = images[index].alt;
      [...thumbs.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    thumbs.replaceChildren();
    if (images.length > 1) {
      images.forEach((image, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'Ver foto ' + (index + 1) + ' de ' + model.name);
        const thumb = new Image();
        thumb.alt = '';
        thumb.src = image.thumb;
        button.append(thumb);
        button.onclick = () => select(index);
        thumbs.append(button);
      });
    }
    select(0);
    sheet.showModal();
    sheet.querySelector('.sheet-layout')!.scrollTop = 0;
  }

  const switches = $$<HTMLButtonElement>('.switch button');
  const rows = $$<HTMLButtonElement>('.model');
  function render(env: string) {
    const current = switches.find(b => b.dataset.env === env)!;
    $('#brightness-summary').textContent = current.dataset.summary!;
    rows.forEach(row => { row.hidden = row.dataset.env !== env; });
    switches.forEach(b => b.setAttribute('aria-pressed', String(b === current)));
    $('#model-status').textContent = rows.filter(row => !row.hidden).length + ' modelos para ' + current.textContent!.toLowerCase();
  }
  switches.forEach(b => { b.onclick = () => render(b.dataset.env!); });
  rows.forEach(row => {
    row.onclick = () => {
      row.focus({ preventScroll:true });
      openModel(fichas[Number(row.dataset.model)]);
    };
  });
  render(location.hash === '#modelos-outdoor' ? 'outdoor' : 'indoor');

  const rail = $('.rail');
  const projects = [...rail.children] as HTMLElement[];
  const lightbox = $<HTMLDialogElement>('#lightbox');
  let current = 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  function slide(delta: number) {
    current = (current + delta + projects.length) % projects.length;
    const card = projects[current];
    rail.scrollTo({ left:card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2,
      behavior:reduced.matches ? 'instant' : 'smooth' });
  }
  $<HTMLButtonElement>('.prev').onclick = () => slide(-1);
  $<HTMLButtonElement>('.next').onclick = () => slide(1);
  rail.onkeydown = e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    slide(e.key === 'ArrowLeft' ? -1 : 1);
    if (e.target !== rail) projects[current].querySelector('a')!.focus({ preventScroll:true });
  };
  const focusedProject = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .55) continue;
      current = projects.indexOf(entry.target as HTMLElement);
      $('#current').textContent = pad(current + 1) + ' / ' + pad(projects.length);
    }
  }, { root:rail, threshold:.55 });
  projects.forEach(item => {
    focusedProject.observe(item);
    const link = item.querySelector('a')!;
    link.onclick = e => {
      e.preventDefault();
      const image = lightbox.querySelector('img')!;
      image.src = link.href;
      image.alt = link.querySelector('img')!.alt;
      link.focus({ preventScroll:true });
      lightbox.showModal();
    };
  });

  // La cinta duplicada sale del servidor; acá sólo se pausa y se describe.
  const clients = $('.clients');
  function toggleLogos() {
    if (reduced.matches) return;
    const paused = clients.classList.toggle('paused');
    clients.setAttribute('aria-label', paused ? 'Clientes de RTM. Movimiento en pausa.' : 'Clientes de RTM');
  }
  function describeLogos() {
    if (reduced.matches) {
      clients.classList.remove('paused');
      clients.setAttribute('aria-label', 'Clientes de RTM');
      clients.removeAttribute('aria-describedby');
    } else clients.setAttribute('aria-describedby', 'logo-help');
  }
  describeLogos();
  reduced.addEventListener('change', describeLogos);
  clients.onclick = toggleLogos;
  clients.onkeydown = e => {
    if (reduced.matches || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    toggleLogos();
  };
}
