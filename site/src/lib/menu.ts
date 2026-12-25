import { grupos } from '../data/home/productos';

/**
 * El menú de productos de todo el sitio, agrupado por uso como "Según tu negocio" en la home: mismo orden,
 * mismos nombres y siempre a la landing. Los usan Header.astro y Footer.astro.
 */
export interface MenuItem { slug: string; label: string; href: string }
export interface MenuGroup { title: string; items: MenuItem[] }

export const menuGroups: MenuGroup[] = grupos.map(g => ({
  title: g.titulo,
  items: g.lineas.map(l => ({ slug: l.slug, label: l.nombre, href: `/productos/${l.slug}.html` })),
}));

/** Las demás páginas, en el orden del menú. */
export const paginas = [
  { label: 'Proyectos', href: '/proyectos.html' },
  { label: 'Servicios', href: '/servicios.html' },
  { label: 'Guía', href: '/guia.html' },
];
