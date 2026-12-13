import type { ImageMetadata } from 'astro';
import { image } from '../../lib/landing';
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
  boton: string;     // selector
  titulo: string;    // pie de foto y título del visor
  texto: string;
  cta: string;       // botón de WhatsApp
  wa: string;        // texto prellenado de WhatsApp
  nota: string;      // lo que "Usar el formulario" escribe en la consulta
  portada: { src: ImageMetadata; alt: string };
  galeria: Medio[];  // lo que abre el visor; sin galería, sólo la portada
}

export const casos: Caso[] = [
  {
    boton: 'Salón',
    titulo: 'Salón de eventos · Pantalla en T',
    texto: 'En este salón, la pantalla sigue la forma de la pared sin tapar las ventanas. Mandanos una foto de tu espacio y te proponemos una distribución y un presupuesto.',
    cta: 'Consultar por mi salón',
    wa: 'Hola, quiero cotizar una pantalla LED para mi salón. ¿Puedo mandarles una foto para ver cómo distribuir los paneles?',
    nota: 'Quiero cotizar una pantalla LED para mi salón de eventos.',
    portada: { src: frente, alt: 'Pantalla vertical entre dos ventanas y dos franjas LED sobre ellas, con rosas y mariposas.' },
    galeria: [
      { tipo: 'foto', src: frente, texto: 'Vista frontal de la pantalla en T entre las ventanas.' },
      { tipo: 'foto', src: izquierda, texto: 'Desde la izquierda, detalle de la pantalla central y la franja superior.' },
      { tipo: 'foto', src: mesas, texto: 'Vista desde las mesas, a la derecha de la pantalla.' },
      { tipo: 'video', src: '/proyectos_videos/salon_t_recorrido.mp4', poster: recorrido, w: 720, h: 1280, texto: 'Video sin sonido, 0:07. La cámara recorre las dos franjas y la pantalla central con rosas y mariposas.' },
      { tipo: 'video', src: '/proyectos_videos/salon_t_luces.mp4', poster: luces, w: 720, h: 1280, texto: 'Video sin sonido, 0:05. Vista desde las mesas con las luces del salón encendidas.' },
    ],
  },
  {
    boton: 'Local',
    titulo: 'Instalación de RTM en un local nocturno',
    texto: 'Mandanos una foto de la pared o la vidriera. Te ayudamos a elegir el tamaño y el brillo para tu local y te pasamos una cotización.',
    cta: 'Consultar por mi local',
    wa: 'Hola, quiero cotizar una pantalla LED para mi local. ¿Les puedo pasar una foto para definir las medidas?',
    nota: 'Quiero cotizar una pantalla LED para mi local.',
    portada: { src: image('proyectos_imagenes/proyecto_18.webp'), alt: 'Una línea de pantallas LED recorre la pared de un local con iluminación roja.' },
    galeria: [],
  },
  {
    boton: 'Exterior',
    titulo: 'Instalación de RTM en una estación Shell',
    texto: '¿La pantalla va al sol o bajo techo? Mostranos el frente del lugar y te ayudamos a elegir el brillo y la estructura.',
    cta: 'Consultar por exterior',
    wa: 'Hola, quiero cotizar una pantalla LED para exterior. ¿Les puedo pasar una foto del lugar para ver el brillo y el montaje?',
    nota: 'Quiero cotizar una pantalla LED para exterior.',
    portada: { src: image('proyectos_imagenes/proyecto_2.webp'), alt: 'Pantalla LED instalada sobre un surtidor de una estación Shell.' },
    galeria: [],
  },
];
