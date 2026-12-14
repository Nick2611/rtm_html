import type { ImageMetadata } from 'astro';
import { landings } from '../../lib/landings';
import { image, modelGroups } from '../../lib/landing';

/**
 * "Según tu negocio": las líneas de producto agrupadas por uso, en este orden. El título, la línea del
 * grupo y la frase de cada fila son de la home; el nombre y la foto salen de la landing de cada línea.
 */
const usos: { titulo: string; linea: string; filas: [slug: string, frase: string][] }[] = [
  {
    titulo: 'Para tu local o tu empresa',
    linea: 'Se ve desde la vereda y cambiás el mensaje cuando quieras.',
    filas: [
      ['pantallas-led', 'Para frentes, vidrieras, recepciones y salones.'],
      ['totems', 'Pantallas verticales para la entrada o el salón de ventas.'],
    ],
  },
  {
    titulo: 'Para eventos y shows',
    linea: 'Equipos que se arman y desarman para cada fecha.',
    filas: [
      ['tour-series', 'Pantallas livianas para escenarios y giras.'],
      ['pisos-led', 'Pisos que muestran video o efectos de luz.'],
      ['iluminacion-profesional', 'Cabezales, barras y flashes para shows.'],
    ],
  },
  {
    titulo: 'Para la calle y las rutas',
    linea: 'Tu mensaje donde pasa la gente.',
    filas: [
      ['led-trucks', 'Camiones con pantalla, entregados funcionando.'],
      ['porticos', 'Carteles con mensajes que cambian, para rutas y accesos.'],
    ],
  },
  {
    titulo: 'Para proyectos especiales',
    linea: 'Cuando la medida no es estándar.',
    filas: [
      ['soluciones', 'Pantallas para colectivos y espacios con formas especiales.'],
    ],
  },
];

export interface Linea { slug: string; nombre: string; frase: string; foto: ImageMetadata }
export interface Grupo { titulo: string; linea: string; lineas: Linea[] }

function linea([slug, frase]: [string, string]): Linea {
  const landing = landings.find(l => l.slug === slug);
  if (!landing) throw new Error(`Landing inexistente: ${slug}`);
  // La foto del primer modelo del catálogo. LED Trucks no tiene modelos: usa la primera de su galería.
  const gallery = landing.models.gallery?.[0]?.image;
  const foto = modelGroups(landing)[0]?.models[0]?.image ?? (gallery ? image(gallery) : undefined);
  if (!foto) throw new Error(`Sin foto para ${slug}`);
  return { slug, nombre: landing.product, frase, foto };
}

export const grupos: Grupo[] = usos.map(({ titulo, linea: texto, filas }) => ({ titulo, linea: texto, lineas: filas.map(linea) }));
