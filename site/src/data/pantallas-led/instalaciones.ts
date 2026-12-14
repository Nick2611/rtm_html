import type { ImageMetadata } from 'astro';
import { image } from '../../lib/landing';

/** "Más instalaciones": el carrusel. El ancho de cada foto sale de su proporción real. */
export interface Instalacion { src: ImageMetadata; titulo: string; alt: string }

export const instalaciones: Instalacion[] = [
  { src: image('proyectos_imagenes/proyecto_6.webp'), titulo: 'Oficina', alt: 'Dos paneles LED de gran formato encendidos en azul con el logo de M&M Propiedades, a los lados de la entrada de una oficina.' },
  { src: image('proyectos_imagenes/proyecto_14.webp'), titulo: 'Pantalla de interior', alt: 'Pantalla con hojas y el nombre Enramada sobre fondo oscuro.' },
  { src: image('proyectos_imagenes/proyecto_15.webp'), titulo: 'Salón de eventos', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
  { src: image('proyectos_imagenes/proyecto_16.webp'), titulo: 'Local comercial', alt: 'Pantalla LED de pared en un local con piso de mármol, mostrando la foto de un auto deportivo azul.' },
  { src: image('proyectos_imagenes/proyecto_1.webp'), titulo: 'Vehículo', alt: 'Camión con una pantalla LED en el lateral, con gráfica de Buenos Aires 2018 y una mascota posando al lado.' },
  { src: image('proyectos_imagenes/conjunto_6_1.webp'), titulo: 'Mostrador con módulos LED', alt: 'Mostrador revestido con pantallas LED en dos caras, encendidas con gráficos azules y violetas, en un ambiente oscuro.' },
];
