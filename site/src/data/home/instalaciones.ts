import type { ImageMetadata } from 'astro';
import { image } from '../../lib/landing';

/** "Proyectos": el carrusel de fotos. Cada foto se amplía en el visor. */
export interface Instalacion { src: ImageMetadata; titulo: string; alt: string }

export const instalaciones: Instalacion[] = [
  { src: image('proyectos_imagenes/proyecto_2.webp'), titulo: 'Estación de servicio Shell. Pantalla sobre el surtidor.', alt: 'Pantalla LED de Shell Helix instalada sobre un surtidor de una estación de servicio.' },
  { src: image('proyectos_imagenes/proyecto_18.webp'), titulo: 'Local nocturno. Una línea de pantallas a lo largo de la pared.', alt: 'Una línea de pantallas LED recorre la pared de un local con iluminación roja.' },
  { src: image('proyectos_imagenes/proyecto_15.webp'), titulo: 'Salón de eventos. Tres pantallas detrás de la mesa principal.', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
  { src: image('proyectos_imagenes/proyecto_6.webp'), titulo: 'Oficina. Dos pantallas a los lados de la entrada.', alt: 'Dos paneles LED de gran formato encendidos en azul con el logo de M&M Propiedades, a los lados de la entrada de una oficina.' },
  { src: image('proyectos_imagenes/proyecto_16.webp'), titulo: 'Local comercial. Pantalla de pared en el salón de ventas.', alt: 'Pantalla LED de pared en un local con piso de mármol, mostrando la foto de un auto deportivo azul.' },
  { src: image('proyectos_imagenes/proyecto_1.webp'), titulo: 'Campaña. Pantalla en el lateral de un camión.', alt: 'Camión con una pantalla LED en el lateral, con gráfica de Buenos Aires 2018 y una mascota posando al lado.' },
  { src: image('proyectos_imagenes/conjunto_6_1.webp'), titulo: 'Mostrador revestido con pantallas en dos caras.', alt: 'Mostrador revestido con pantallas LED en dos caras, encendidas con gráficos azules y violetas, en un ambiente oscuro.' },
];
