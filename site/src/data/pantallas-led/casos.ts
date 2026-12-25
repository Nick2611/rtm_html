import type { ImageMetadata } from 'astro';
import { foto } from '../../lib/fotos';
import frente from '../../assets/pantallas-led/salon-t-frente.jpg';
import izquierda from '../../assets/pantallas-led/salon-t-izquierda.jpg';
import mesas from '../../assets/pantallas-led/salon-t-mesas.jpg';
import recorrido from '../../assets/pantallas-led/salon-t-recorrido.jpg';
import luces from '../../assets/pantallas-led/salon-t-luces.jpg';

/** "¿Dónde la querés instalar?": tres espacios, cada uno con su foto, su texto y su consulta. */
export type Medio =
  | { tipo: 'foto'; src: ImageMetadata; texto: string }
  | { tipo: 'video'; src: string; poster: ImageMetadata; w: number; h: number; texto: string };

export interface Caso {
  id: string;        // en el hash: #espacio=local
  boton: string;     // selector
  titulo: string;    // epígrafe de la foto y título del visor
  texto: string;
  cta: string;       // botón de WhatsApp
  wa: string;        // texto prellenado de WhatsApp
  nota: string;      // lo que "Completar formulario" escribe en la consulta
  portada: { src: ImageMetadata; alt: string };
  galeria: Medio[];  // lo que abre el visor, empezando por la portada; sin galería, sólo la portada
}

export const casos: Caso[] = [
  {
    id: 'salon',
    boton: 'Salón',
    titulo: 'Salón de eventos',
    texto: 'La pantalla sigue la pared sin tapar las ventanas.',
    cta: 'Consultar por salón',
    wa: 'Hola, quiero cotizar una pantalla LED para mi salón. ¿Puedo mandarles una foto para ver cómo distribuir los paneles?',
    nota: 'Quiero cotizar una pantalla LED para mi salón de eventos.',
    portada: { src: izquierda, alt: 'Pantalla LED vertical y franja superior con rosas y mariposas, vistas desde la izquierda del salón.' },
    galeria: [
      { tipo: 'foto', src: izquierda, texto: 'Desde la izquierda, detalle de la pantalla central y la franja superior.' },
      { tipo: 'foto', src: frente, texto: 'Vista frontal de la pantalla en T entre las ventanas.' },
      { tipo: 'foto', src: mesas, texto: 'Vista desde las mesas, a la derecha de la pantalla.' },
      { tipo: 'video', src: '/proyectos_videos/salon_t_recorrido.mp4', poster: recorrido, w: 720, h: 1280, texto: 'Video sin sonido, 0:07. La cámara recorre las dos franjas y la pantalla central con rosas y mariposas.' },
      { tipo: 'video', src: '/proyectos_videos/salon_t_luces.mp4', poster: luces, w: 720, h: 1280, texto: 'Video sin sonido, 0:05. Vista desde las mesas con las luces del salón encendidas.' },
    ],
  },
  {
    id: 'local',
    boton: 'Local',
    titulo: 'Local nocturno',
    texto: 'Con una foto de la pared o de la vidriera definimos el tamaño y el brillo.',
    cta: 'Consultar por local',
    wa: 'Hola, quiero cotizar una pantalla LED para mi local. ¿Les puedo pasar una foto para definir las medidas?',
    nota: 'Quiero cotizar una pantalla LED para mi local.',
    portada: { src: foto('proyectos_imagenes/proyecto_18.webp'), alt: 'Una línea de pantallas LED recorre la pared de un local con iluminación roja.' },
    galeria: [],
  },
  {
    id: 'exterior',
    boton: 'Exterior',
    titulo: 'Estación de servicio Shell',
    texto: 'Mostranos el frente y contanos si le da el sol.',
    cta: 'Consultar por exterior',
    wa: 'Hola, quiero cotizar una pantalla LED para exterior. ¿Les puedo pasar una foto del lugar para ver el brillo y el montaje?',
    nota: 'Quiero cotizar una pantalla LED para exterior.',
    portada: { src: foto('proyectos_imagenes/proyecto_2.webp'), alt: 'Pantalla LED instalada sobre un surtidor de una estación Shell.' },
    galeria: [],
  },
];
