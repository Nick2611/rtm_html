import type { ImageMetadata } from 'astro';
import products from '@repo/data/products.json';
import { fichas, type FichaModelo } from './fichas';
import { foto } from './fotos';

/**
 * Una landing de producto = un archivo en src/data/landings/<slug>.ts con esta forma.
 * Regla de texto (condición del refactor): frases cortas y CTAs. Nada de párrafos.
 * CONTRATO con Google Ads/SEO: seo.title, seo.description y el H1 (hero.h1 + hero.accent) no se cambian
 * sin aprobación; los placements y anclas los pone la plantilla.
 */
export interface Landing {
  slug: string;              // = nombre del .html en /productos y data-context del tracking
  category: string;          // slug de la categoría en data/products.json
  product: string;           // nombre corto ("Pantallas LED")
  trackingVersion: string;   // ?v= de conversion-tracking.js
  seo: { title: string; description: string; ogImage: string };
  hero: {
    h1: string[]; accent?: string;
    lead: string;            // bajada de la portada
    image: string;           // foto real para cuando no hay escena (lib/fotos.ts)
    focus?: string;          // object-position de esa foto ("30% 50%")
  };
  models: {
    title: string;
    lead?: string;                          // una frase bajo el título
    groups?: Record<string, string>;        // slug de subcategoría → nombre visible; el orden es el de la página
    specs?: string[];                       // datos de la tarjeta, por su nombre en lib/fichas.ts ("Paso de píxel")
    gallery?: (Media & { image: string })[];  // sólo si la categoría no tiene modelos (LED Trucks)
  };
  process: { steps: { title: string; text: string }[] };
  projects?: { title: string; lead?: string; items: Media[] };  // fotos reales de obra; sin fotos del producto, no va
  closing: { title: string; lead?: string; example?: string };  // example: lo que hay que contar, en el campo del mensaje
  wa: { quote: string; advice: string };
}
/** `image`: la ruta de la foto en el repo o, en un video, su póster importado. */
export interface Media { image: string | ImageMetadata; caption: string; alt: string; video?: string }

export const defineLanding = (l: Landing) => l;

/** Media de una landing con su foto cargada: los items de components/sitio/Rail.astro. */
export const withImage = (items: Media[]) => items.map(m => ({ ...m, image: typeof m.image === 'string' ? foto(m.image) : m.image }));

export interface ModelGroup { name: string; slug: string; models: FichaModelo[] }

/** Los modelos de la landing por subcategoría. `slug` es el ancla #modelos-<slug> que usan los enlaces de Ads. */
export function modelGroups(l: Landing): ModelGroup[] {
  const category = products.categories.find(c => c.slug === l.category);
  if (!category) throw new Error(`Categoría inexistente en products.json: ${l.category}`);
  const models = fichas(l.category), order = Object.keys(l.models.groups ?? {});
  return (category.subcategories ?? [])
    .map(sub => ({ name: l.models.groups?.[sub.slug] ?? sub.name, slug: sub.slug, models: models.filter(m => m.sub === sub.slug) }))
    .filter(group => group.models.length)
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}
