import type { ImageMetadata } from 'astro';
import { image } from '../../lib/landing';

/** "Instalaciones": el carrusel de fotos. Cada foto se amplía en el visor. */
export interface Instalacion { src: ImageMetadata; titulo: string; alt: string }

export const instalaciones: Instalacion[] = [
  { src: image('proyectos_imagenes/proyecto_18.webp'), titulo: 'Local nocturno', alt: 'Pantallas a lo largo de una pared bajo luces rojas.' },
  { src: image('proyectos_imagenes/proyecto_15.webp'), titulo: 'Salón de eventos', alt: 'Pantalla horizontal entre dos paneles verticales en un salón con mesas.' },
  { src: image('proyectos_imagenes/proyecto_2.webp'), titulo: 'Estación de servicio Shell', alt: 'Pantalla LED de Shell Helix sobre un surtidor.' },
  { src: image('proyectos_imagenes/conjunto_6_1.webp'), titulo: 'Mostrador LED', alt: 'Gráfica azul y violeta que continúa de un lado al otro del mostrador.' },
  { src: image('proyectos_imagenes/proyecto_6.webp'), titulo: 'Oficina comercial', alt: 'Dos pantallas verticales junto a la entrada de M&M Propiedades.' },
];
