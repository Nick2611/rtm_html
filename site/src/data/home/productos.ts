import type { ImageMetadata } from 'astro';
import { landings } from '../../lib/landings';
import { foto, recortada } from '../../lib/fotos';

/**
 * "Según tu negocio": las líneas de producto agrupadas por uso, en este orden. El título del
 * grupo, la frase y la foto de cada fila son de la home; el nombre sale de la landing. El menú de todo el
 * sitio (lib/menu.ts) usa los mismos grupos.
 */
const usos: { titulo: string; filas: [slug: string, frase: string, foto: string][] }[] = [
  {
    titulo: 'Para tu local o tu empresa',
    filas: [
      ['pantallas-led', 'Para frentes, vidrieras y salones.', 'imagenes_productos/pantallas_led/indoor/IFI960.webp'],
      ['totems', 'Para la entrada o el salón de ventas.', 'imagenes_productos/totems/par.webp'],
    ],
  },
  {
    titulo: 'Para eventos y shows',
    filas: [
      ['tour-series', 'Para escenarios y giras.', 'imagenes_productos_restantes/RI-RO-500/mmexport1779842190832.webp'],
      ['pisos-led', 'Con video o efectos de luz.', 'imagenes_productos/pisos_led/PDANCE.webp'],
      ['iluminacion-profesional', 'Cabezales, barras y flashes.', 'imagenes_productos/iluminacion_profesional/beam/cmb_7_r/cbm7r-1.webp'],
    ],
  },
  {
    titulo: 'Para la calle y las rutas',
    filas: [
      ['led-trucks', 'Camiones con pantalla y sonido.', 'proyectos_imagenes/proyecto_1.webp'],
      ['porticos', 'Carteles para rutas y accesos.', 'imagenes_productos/soluciones/LPR9648.webp'],
    ],
  },
  {
    titulo: 'Para proyectos especiales',
    filas: [
      ['soluciones', 'Para colectivos y formas especiales.', 'imagenes_productos/soluciones/CARTELERA.webp'],
    ],
  },
];

/** Cómo va la foto en su recuadro: el equipo sin fondo, el equipo sobre blanco o una foto que lo llena. */
export type Encuadre = 'recorte' | 'blanco' | 'foto';
export interface Linea { slug: string; nombre: string; frase: string; foto: ImageMetadata; encuadre: Encuadre }
export interface Grupo { titulo: string; lineas: Linea[] }

function linea([slug, frase, path]: [string, string, string]): Linea {
  const landing = landings.find(l => l.slug === slug);
  if (!landing) throw new Error(`Landing inexistente: ${slug}`);
  const encuadre = path.startsWith('proyectos_imagenes/') ? 'foto' : recortada(path) ? 'recorte' : 'blanco';
  return { slug, nombre: landing.product, frase, foto: foto(path), encuadre };
}

export const grupos: Grupo[] = usos.map(({ titulo, filas }) => ({ titulo, lineas: filas.map(linea) }));
