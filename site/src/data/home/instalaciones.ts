import type { ImageMetadata } from 'astro';
import { foto } from '../../lib/fotos';

/** "Proyectos" de la home, para sitio/Rail.astro. */
export interface Instalacion { image: ImageMetadata; caption: string; alt: string }

export const instalaciones: Instalacion[] = [
  { image: foto('proyectos_imagenes/proyecto_2.webp'), caption: 'Estación de servicio Shell', alt: 'Pantalla LED de Shell Helix instalada sobre un surtidor de una estación de servicio.' },
  { image: foto('proyectos_imagenes/proyecto_18.webp'), caption: 'Local nocturno', alt: 'Una línea de pantallas LED recorre la pared de un local con iluminación roja.' },
  { image: foto('proyectos_imagenes/proyecto_15.webp'), caption: 'Salón de eventos', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
  { image: foto('proyectos_imagenes/proyecto_6.webp'), caption: 'Oficina', alt: 'Dos paneles LED de gran formato encendidos en azul con el logo de M&M Propiedades, a los lados de la entrada de una oficina.' },
  { image: foto('proyectos_imagenes/proyecto_16.webp'), caption: 'Showroom de vehículos', alt: 'Pantalla LED de pared en un local con piso de mármol, mostrando la foto de un auto deportivo azul.' },
  { image: foto('proyectos_imagenes/proyecto_1.webp'), caption: 'Campaña en un camión', alt: 'Camión con una pantalla LED en el lateral, con gráfica de Buenos Aires 2018 y una mascota posando al lado.' },
  { image: foto('proyectos_imagenes/conjunto_6_1.webp'), caption: 'Mostrador en dos caras', alt: 'Mostrador revestido con pantallas LED en dos caras, encendidas con gráficos azules y violetas, en un ambiente oscuro.' },
];
