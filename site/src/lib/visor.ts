import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { VisorItem } from '../scripts/pantallas-led/visor';

type Texto = { alt: string; title: string; text: string };

/** Foto a pantalla completa para el visor: webp de hasta 1600 px, con sus medidas reales. */
export async function visorFoto(src: ImageMetadata, texto: Texto): Promise<VisorItem> {
  const img = await getImage({ src, width: Math.min(src.width, 1600), format: 'webp' });
  return { kind: 'image', src: img.src, w: Number(img.attributes.width), h: Number(img.attributes.height), ...texto };
}

/** Video del visor: el póster pasa por astro:assets; el mp4 se sirve tal cual desde proyectos_videos/. */
export async function visorVideo(video: string, poster: ImageMetadata, w: number, h: number, texto: Texto): Promise<VisorItem> {
  const img = await getImage({ src: poster, format: 'webp' });
  return { kind: 'video', video, poster: img.src, w, h, ...texto };
}

/** JSON para un <script type="application/json">: sin "<" literal, no puede cerrar la etiqueta. */
export const jsonScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
