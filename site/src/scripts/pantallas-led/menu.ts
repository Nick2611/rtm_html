/**
 * Menú principal.
 * - 800 px o menos: el botón abre un panel fijo del borde inferior del header al pie de la pantalla.
 *   Mientras está abierto la página no scrollea, main y footer quedan inert y Escape lo cierra
 *   devolviendo el foco al botón. Seguir un enlace o cruzar el breakpoint también lo cierra.
 * - Escritorio: "Productos" es un desplegable (clic, flecha abajo, Escape, clic o foco afuera).
 */
export function iniciarMenu() {
  const mobile = matchMedia('(max-width: 800px)');
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('header')!;
  const button = document.getElementById('menu-btn')!;
  const menu = document.getElementById('menu')!;
  const productNav = menu.querySelector<HTMLElement>('.product-nav')!;
  const productButton = document.getElementById('product-toggle')!;
  const productLinks = document.getElementById('product-links')!;
  const behind = () => document.querySelectorAll<HTMLElement>('main, footer, .quick');
  const isOpen = () => root.classList.contains('menu-open');

  function setProducts(open: boolean) {
    productButton.setAttribute('aria-expanded', String(open));
    productLinks.hidden = !open;
  }
  function place() {
    root.style.setProperty('--menu-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
  }
  function setMenu(open: boolean, { focusButton = false } = {}) {
    if (open === isOpen()) return;
    if (open) place();
    root.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    behind().forEach(el => { el.inert = open; });
    setProducts(open);
    if (!open && focusButton) button.focus();
  }

  button.addEventListener('click', () => setMenu(!isOpen()));
  // Seguir un enlace del header cierra el menú antes de que el navegador salte al ancla.
  header.addEventListener('click', e => {
    if ((e.target as Element).closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) setMenu(false, { focusButton: true });
  });
  mobile.addEventListener('change', () => { setMenu(false); setProducts(false); });
  addEventListener('resize', () => { if (isOpen()) place(); });

  productButton.addEventListener('click', () => setProducts(productLinks.hidden));
  productButton.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    setProducts(true);
    productLinks.querySelector('a')?.focus();
  });
  // En escritorio el desplegable se cierra solo; en el panel móvil queda abierto con el menú.
  document.addEventListener('click', e => {
    if (!mobile.matches && !productButton.contains(e.target as Node)) setProducts(false);
  });
  document.addEventListener('focusin', e => {
    if (!mobile.matches && !productNav.contains(e.target as Node)) setProducts(false);
  });
  productNav.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || mobile.matches || productLinks.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    setProducts(false);
    productButton.focus();
  });
}
