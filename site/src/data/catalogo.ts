import products from '@repo/data/products.json';
import { modelGroups, type Media, type ModelGroup } from '../lib/landing';
import { landings } from '../lib/landings';
import { menuGroups } from '../lib/menu';

/**
 * Lo que muestra /productos.html: una sección por categoría, en el orden del menú. Los modelos son las
 * fichas (lib/fichas.ts), con los grupos y los nombres de grupo de cada landing (lib/landing.ts).
 */
export interface Grupo extends ModelGroup {
  /** El nombre en products.json ("Indoor"): va en el enlace al formulario y en el título de la pestaña. */
  dato: string;
}
export interface Categoria {
  slug: string;
  nombre: string;      // "Tótems LED"
  corto: string;       // "Tótems", para el filtro
  dato: string;        // el nombre en products.json ("Totems")
  href: string;        // su landing
  grupos: Grupo[];
  fotos: Media[];      // LED Trucks no tiene modelos: se muestran camiones hechos
}

export const catalogo: Categoria[] = menuGroups.flatMap(g => g.items).map(({ slug, href }) => {
  const l = landings.find(x => x.slug === slug)!;
  const categoria = products.categories.find(c => c.slug === l.category)!;
  const grupos = modelGroups(l).map(g => ({ ...g, dato: categoria.subcategories!.find(s => s.slug === g.slug)!.name }));
  return {
    slug: l.category, nombre: l.product, corto: l.product.replace(/ (LED|profesional)$/, ''), dato: categoria.name,
    href, grupos,
    fotos: l.models.gallery ?? [],
  };
});
