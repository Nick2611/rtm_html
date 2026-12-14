import type { ImageMetadata } from 'astro';
import { landings } from '../../lib/landings';
import { image, modelGroups } from '../../lib/landing';

/** Líneas de producto de la home, en este orden. Nombre, frase y foto salen de la landing de cada una. */
const orden = ['pantallas-led', 'tour-series', 'led-trucks', 'totems', 'porticos', 'pisos-led', 'iluminacion-profesional', 'soluciones'];

export interface Linea { slug: string; nombre: string; frase: string; foto: ImageMetadata }

export const lineas: Linea[] = orden.map(slug => {
  const landing = landings.find(l => l.slug === slug);
  if (!landing) throw new Error(`Landing inexistente: ${slug}`);
  // La foto del primer modelo del catálogo. LED Trucks no tiene modelos: usa la primera de su galería.
  const gallery = landing.models.gallery?.[0]?.image;
  const foto = modelGroups(landing)[0]?.models[0]?.image ?? (gallery ? image(gallery) : undefined);
  if (!foto) throw new Error(`Sin foto para ${slug}`);
  return { slug, nombre: landing.product, frase: landing.hero.lead, foto };
});
