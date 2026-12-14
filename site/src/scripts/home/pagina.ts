/**
 * Menú, carrusel de instalaciones, foto ampliada y cinta de logos del prototipo Continuo. El
 * formulario es el real: lo valida y lo envía /js/contact-form.js.
 */
export function iniciarPagina(): void {
  const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $<HTMLButtonElement>('#menu');
  function toggleMenu(open: boolean) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use')!.setAttribute('href', open ? '#close' : '#bars');
  }
  // Apaisado y bajo sólo con pantalla táctil: una laptop con zoom de 150 a 200 % conserva el escritorio.
  const mobile = matchMedia('(max-width:850px), (max-width:980px) and (max-height:520px) and (pointer:coarse)');
  function orderMenu() {
    toggleMenu(false);
    // Mover el enlace en el DOM le saca el foco: se lo devuelve.
    const contact = $('.contact-link');
    const focused = document.activeElement === contact;
    if (mobile.matches) menu.before(contact);
    else $('#nav').after(contact);
    if (focused) contact.focus({ preventScroll:true });
  }
  orderMenu();
  mobile.addEventListener('change', orderMenu);
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {
    const target = e.target as Element;
    if (target.closest('a') || !target.closest('header')) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    toggleMenu(false);
    menu.focus();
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

  const lightbox = $<HTMLDialogElement>('#lightbox');
  lightbox.querySelector<HTMLButtonElement>('.close')!.onclick = () => lightbox.close();
  let downOnBackdrop = false;
  lightbox.onpointerdown = e => { downOnBackdrop = e.target === lightbox; };
  lightbox.onclick = e => {
    if (downOnBackdrop && e.target === lightbox) lightbox.close();
    downOnBackdrop = false;
  };

  const rail = $('.rail');
  const projects = [...rail.children] as HTMLElement[];
  let current = 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  function show(index: number) {
    current = index;
    rail.scrollTo({ left:projects[current].offsetLeft, behavior:reduced.matches ? 'instant' : 'smooth' });
  }
  const slide = (delta: number) => show((current + delta + projects.length) % projects.length);
  $<HTMLButtonElement>('.prev').onclick = () => slide(-1);
  $<HTMLButtonElement>('.next').onclick = () => slide(1);
  rail.onkeydown = e => {
    // Alt+← y Cmd+← son del navegador.
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    slide(e.key === 'ArrowLeft' ? -1 : 1);
    if (e.target !== rail) projects[current].querySelector('a')!.focus({ preventScroll:true });
  };
  // Con Tab, la foto enfocada se muestra entera: el snap dejaba la segunda y la cuarta casi afuera.
  // Se espera un cuadro: WebKit corre su propio scroll hacia el foco después del evento.
  rail.addEventListener('focusin', e => {
    const card = (e.target as Element).closest('li');
    if (card) requestAnimationFrame(() => show(projects.indexOf(card)));
  });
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

  // Una foto que no carga pasa a un píxel transparente: sin ícono roto ni el alt sobre un bloque vacío.
  // El alt sigue para los lectores de pantalla.
  const blank = (image: HTMLImageElement) => {
    if (image.src.startsWith('data:')) return;
    image.srcset = '';
    image.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  };
  document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement) blank(e.target); }, true);
  for (const image of document.images) if (image.complete && !image.naturalWidth && image.currentSrc) blank(image);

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
