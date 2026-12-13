import type { ImageMetadata } from 'astro';
import products from '@repo/data/products.json';
import { image } from '../../lib/landing';

/**
 * Los seis modelos de la landing. Medidas, fotos y orden salen de data/products.json (el mismo
 * catálogo que lee productos.html); acá sólo se suma el texto de la propuesta: una descripción
 * corta y el alt de cada foto, en el orden de `images`.
 */
export type Uso = 'Interior' | 'Exterior';
export interface Foto { src: ImageMetadata; alt: string }
export interface Modelo {
  id: string;
  name: string;
  uso: Uso;
  description: string;
  pitch: string;    // "P1.25 / P1.53 / … / P4"
  brillo: string;   // "500 - 600 nits"
  refresco: string; // "3840 - 7680 Hz"
  panel: string;    // "960 x 960 x 100 mm"
  fotos: Foto[];    // la primera es la miniatura de la fila
  consulta: string; // mensaje de WhatsApp del botón "Cotizar" de la ficha
}

const texto: Record<string, { description: string; alts: string[] }> = {
  ifi960: {
    description: 'Instalación fija en interiores. El acceso frontal por imanes permite hacer mantenimiento desde el frente.',
    alts: ['Frente con peras y estructura trasera de instalación fija'],
  },
  ri640: {
    description: 'Gabinete de aluminio y magnesio con cierre rápido para montajes temporales en interiores.',
    alts: ['Frente con paisaje de río y gabinete trasero', 'Panel con ave y dorso del gabinete', 'Pantalla con flores y gabinete visto de atrás', 'Estructura del gabinete sin tapa', 'Tapa trasera con conectores', 'Vista lateral de los cierres y el gabinete'],
  },
  ri960: {
    description: 'Gabinete de aluminio y magnesio para interior, con cierre rápido y puerta trasera de doble hoja.',
    alts: ['Frente con pingüinos y puerta trasera doble', 'Frente con tigre y dos tapas traseras', 'Pantalla con bosque y parte posterior', 'Pantalla con cascada y gabinete trasero'],
  },
  vp960: {
    description: 'Cartelería y publicidad al aire libre. Cuenta con protección frontal IP65.',
    alts: ['Frente con montaña y canto lateral', 'Frente con cascada', 'Frente con guacamayo', 'Frente con jirafas'],
  },
  re640: {
    description: 'Gabinete de aluminio y magnesio para escenarios y eventos al aire libre. Protección frontal IP65.',
    alts: ['Pantalla con lago y gabinete trasero', 'Pantalla con mar y tapa trasera', 'Pantalla con cascada y gabinete trasero', 'Frente con flores y parte posterior', 'Estructura del gabinete sin tapa', 'Tapa trasera y conectores', 'Perfil trasero con cierres'],
  },
  re960: {
    description: 'Gabinete de aluminio y magnesio para espectáculos y eventos en exteriores.',
    alts: ['Panel con río y puerta doble', 'Panel con costa y parte posterior', 'Panel con cañón y parte posterior', 'Pantalla con tigre y gabinete trasero', 'Pantalla con pingüinos y parte posterior'],
  },
};

const uso: Record<string, Uso> = { indoor: 'Interior', outdoor: 'Exterior' };

const category = products.categories.find(c => c.slug === 'pantallas-led');
if (!category) throw new Error('products.json no tiene la categoría pantallas-led');

export const modelos: Modelo[] = category.subcategories.flatMap(sub => sub.models.map((m: any): Modelo => {
  const extra = texto[m.slug];
  const paths: string[] = m.images ?? [m.image];
  if (!extra || extra.alts.length !== paths.length) throw new Error(`Falta el texto de ${m.slug} o no coincide con sus ${paths.length} fotos`);
  if (!uso[sub.slug]) throw new Error(`Subcategoría sin uso: ${sub.slug}`);
  return {
    id: m.slug,
    name: m.name,
    uso: uso[sub.slug],
    description: extra.description,
    pitch: m.pixelPitch,
    brillo: m.specs.brilloPorM2,
    refresco: m.specs.frecuenciaDeRefresco,
    panel: m.specs.tamañoDelPanel,
    fotos: paths.map((p, i) => ({ src: image(p), alt: extra.alts[i] })),
    consulta: `Hola, quiero cotizar el modelo ${m.name} para ${uso[sub.slug].toLowerCase()}.`,
  };
}));
