import type { ImageMetadata } from 'astro';

/**
 * Única puerta a las imágenes del sitio. Cada función devuelve la versión nueva si existe y, si no, la original,
 * así que una página no cambia cuando llega una imagen mejor.
 * - Escena: portada de producto generada (docs/imagenes/direccion.md). Nunca es una obra: no va en Proyectos.
 * - Modelo: foto de catálogo sin fondo, en src/assets/modelos/ con la misma ruta que la original.
 *   totems/par.webp junta el TI520 y el TE960-S para la fila de la home: uno solo quedaba muy angosto.
 * - Obra: foto real restaurada (luz, ruido, encuadre), en src/assets/obras/ con el mismo nombre.
 */
type Modules = Record<string, { default: ImageMetadata }>;
const escenas = import.meta.glob<{ default: ImageMetadata }>('../assets/escenas/*.webp', { eager: true }) as Modules;
const modelos = import.meta.glob<{ default: ImageMetadata }>('../assets/modelos/**/*.webp', { eager: true }) as Modules;
const obras = import.meta.glob<{ default: ImageMetadata }>('../assets/obras/*.webp', { eager: true }) as Modules;
const originales = import.meta.glob<{ default: ImageMetadata }>(
  ['@repo/proyectos_imagenes/*.webp', '@repo/imagenes_productos/**/*.webp', '@repo/imagenes_productos_restantes/**/*.webp'],
  { eager: true },
) as Modules;
const videos = import.meta.glob('/public/escenas/*.mp4');

const find = (set: Modules, end: string) => Object.entries(set).find(([key]) => key.endsWith(end))?.[1].default;

export interface Escena { ancha: ImageMetadata; alta: ImageMetadata; video?: string; videoAlta?: string }
/** Portada de una landing: 16:9 con el tercio izquierdo negro (`ancha`), 4:5 centrada (`alta`) y su video en bucle. */
export function escena(slug: string): Escena | undefined {
  const ancha = find(escenas, `/${slug}-ancha.webp`);
  const alta = find(escenas, `/${slug}-alta.webp`);
  if (!ancha || !alta) return undefined;
  const clip = (name: string) => (`/public/escenas/${name}.mp4` in videos ? `/escenas/${name}.mp4` : undefined);
  return { ancha, alta, video: clip(`${slug}-ancha`), videoAlta: clip(`${slug}-alta`) };
}

/** true si la foto del modelo ya no tiene fondo: la página la apoya sobre una superficie en vez de un recuadro blanco. */
export const recortada = (path: string) => Boolean(find(modelos, `/modelos/${path}`));

/** Foto por su ruta del repo ("proyectos_imagenes/proyecto_2.webp", "imagenes_productos/totems/indoor/TI640.webp"). */
export function foto(path: string): ImageMetadata {
  const hit = path.startsWith('proyectos_imagenes/')
    ? find(obras, `/obras/${path.split('/').at(-1)}`)
    : find(modelos, `/modelos/${path}`);
  const result = hit ?? find(originales, `/${path}`);
  if (!result) throw new Error(`Imagen inexistente: ${path}`);
  return result;
}

/** Fotos del catálogo que no se muestran: repiten una vista que ya está o quedaron mal recortadas. */
const OMITIDAS = [
  'RI640-2', 'ri640/ri640-2', 'ri640/ri640-3', 'RI960-2', 'ri960/ri960-1', 'ri960/ri960-2', 'VP960-2', 'VP960-3', 'VP960-4',
  'RE640-2', 'RE640-3', 're640/re640-2', 're640/re640-3', 'RE960-2', 'RE960-3', 're960/re960-1', 're960/re960-2', 'TI640-2',
  'RIF500/41490e59-c64f-47fb-a824-377d3167bfa9', 'RIF500/73938fa5-a129-44ea-adbc-fefe5481ec30',
  'RIF500/95252c6b-c7ef-43a0-92d6-666a18a92555', 'RIF500/df4092ad-a415-4a87-8259-181da675d0db',
];
export const visible = (path: string) => !OMITIDAS.some(name => path.endsWith(`/${name}.webp`));
