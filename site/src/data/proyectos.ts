import type { ImageMetadata } from 'astro';
import { foto } from '../lib/fotos';
import { landings } from '../lib/landings';
import salonFrente from '../assets/pantallas-led/salon-t-frente.jpg';
import salonIzquierda from '../assets/pantallas-led/salon-t-izquierda.jpg';
import salonMesas from '../assets/pantallas-led/salon-t-mesas.jpg';
import salonRecorrido from '../assets/pantallas-led/salon-t-recorrido.jpg';
import salonLuces from '../assets/pantallas-led/salon-t-luces.jpg';
import posterBruno from '@repo/miniaturas_videos/bruno.jpg';
import posterLeones from '@repo/miniaturas_videos/salon_leones.jpg';
import posterSpeed from '@repo/miniaturas_videos/speed_mini.jpg';

/**
 * Obras reales de RTM para /proyectos.html, en el orden en que se muestran. Las verticales van de a dos: en el
 * teléfono comparten la fila. Nunca una escena generada.
 * `titulo` y `detalle` dicen el lugar, el cliente y el equipo que ya figuran en la home, en las landings o en la
 * galería anterior; no se agrega nada. `tipos` son los slugs de las landings que ya muestran esa obra (o cuyo equipo
 * se ve en la foto): el primero es el enlace del visor y todos cuentan para el filtro.
 */
export interface Medio { src: ImageMetadata; alt: string; video?: string }
export interface Obra { id: string; tipos: [string, ...string[]]; titulo: string; detalle?: string; medios: [Medio, ...Medio[]] }

const obra = (nombre: string, alt: string): Medio => ({ src: foto(`proyectos_imagenes/${nombre}.webp`), alt });
const video = (nombre: string, src: ImageMetadata, alt: string): Medio => ({ src, alt, video: `/proyectos_videos/${nombre}.mp4` });

/** La foto de la portada. También abre la recorrida del visor. */
export const portada: Obra = {
  id: 'local-nocturno', tipos: ['pantallas-led'], titulo: 'Local nocturno', detalle: 'Una línea de pantallas a lo largo de la pared.',
  medios: [obra('proyecto_18', 'Una línea de pantallas LED recorre la pared de un local con iluminación roja.')],
};

export const obras: Obra[] = [
  { id: 'shell', tipos: ['pantallas-led'], titulo: 'Estación de servicio Shell', detalle: 'Pantalla sobre el surtidor.',
    medios: [obra('proyecto_2', 'Pantalla LED de Shell Helix instalada sobre un surtidor de una estación de servicio.')] },
  { id: 'pista-y-pantallas', tipos: ['pisos-led', 'pantallas-led', 'tour-series'], titulo: 'Salón de eventos', detalle: 'Pista y pantallas.',
    medios: [
      obra('conjunto_2_2', 'Salón con luces rosas, una pista LED con video y una pantalla LED sobre el escenario.'),
      obra('conjunto_2_1', 'El mismo salón en azul, con la pista LED encendida y pantallas en dos paredes.'),
      video('conjunto_2_video', foto('proyectos_imagenes/conjunto_2_1.webp'), 'La pista y la pantalla del salón muestran la misma animación.'),
    ] },
  { id: 'speed', tipos: ['led-trucks'], titulo: 'Instalación Speed', detalle: 'Pantallas sobre un camión.',
    // Sin el logo animado con el que abre y cierra proyectos_videos/speed_mini.mp4.
    medios: [{ src: posterSpeed, alt: 'Camión negro de Speed Unlimited con varias pantallas LED encendidas en rojo.', video: '/obras/speed.mp4' }] },
  { id: 'showroom', tipos: ['pantallas-led'], titulo: 'Showroom de vehículos', detalle: 'Pantalla de pared en el salón de ventas.',
    medios: [obra('proyecto_16', 'Pantalla LED de pared en un local con piso de mármol, mostrando la foto de un auto deportivo azul.')] },
  { id: 'salon-en-t', tipos: ['pantallas-led'], titulo: 'Salón de eventos', detalle: 'Pantalla en T entre las ventanas.',
    medios: [
      { src: salonIzquierda, alt: 'Pantalla LED vertical y franja superior con rosas y mariposas, vistas desde la izquierda del salón.' },
      { src: salonFrente, alt: 'Pantalla vertical entre dos ventanas y dos franjas LED sobre ellas, con rosas y mariposas.' },
      { src: salonMesas, alt: 'La pantalla en T vista desde las mesas del salón.' },
      video('salon_t_recorrido', salonRecorrido, 'La cámara recorre las dos franjas y la pantalla central con rosas y mariposas.'),
      video('salon_t_luces', salonLuces, 'La pantalla vista desde las mesas, con las luces del salón encendidas.'),
    ] },
  { id: 'tres-pantallas', tipos: ['pantallas-led', 'tour-series'], titulo: 'Salón de eventos', detalle: 'Tres pantallas detrás de la mesa principal.',
    medios: [obra('proyecto_15', 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.')] },
  { id: 'campana', tipos: ['led-trucks'], titulo: 'Campaña', detalle: 'Pantalla en el lateral de un camión.',
    medios: [obra('proyecto_1', 'Camión con una pantalla LED en el lateral, con gráfica de Buenos Aires 2018 y una mascota posando al lado.')] },
  { id: 'mostrador', tipos: ['soluciones'], titulo: 'Mostrador', detalle: 'Revestido con pantallas en dos caras.',
    medios: [
      obra('conjunto_6_1', 'Mostrador revestido con pantallas LED en dos caras, encendidas con gráficos azules y violetas, en un ambiente oscuro.'),
      obra('conjunto_6_2', 'El mismo mostrador con gráficos rojos y naranjas que siguen en la esquina.'),
    ] },
  { id: 'fiesta', tipos: ['pisos-led'], titulo: 'Fiesta al aire libre', detalle: 'Piso LED en la pista.',
    medios: [obra('conjunto_1_2', 'Personas bailan al atardecer sobre un piso LED celeste con efecto de profundidad.')] },
  { id: 'escenario', tipos: ['pisos-led'], titulo: 'Escenario', detalle: 'Piso LED delante de la banda.',
    medios: [obra('conjunto_1_1', 'Banda en vivo detrás de un piso LED de colores.')] },
  { id: 'costanera', tipos: ['totems'], titulo: 'Costanera', detalle: 'Tótem en la vía pública.',
    medios: [
      obra('conjunto_4_2', 'Tótem LED con publicidad junto a las letras de Posadas, con cielo celeste.'),
      obra('conjunto_4_1', 'Tótem LED encendido frente al río al atardecer.'),
    ] },
  { id: 'salon-leones', tipos: ['pantallas-led'], titulo: 'Salón de Leones', detalle: 'Pantallas detrás de la mesa principal.',
    medios: [video('salon_leones', posterLeones, 'Una pantalla LED horizontal y dos verticales detrás de la mesa principal de un salón.')] },
  { id: 'totem-local', tipos: ['totems'], titulo: 'Local comercial', detalle: 'Tótem de interior.',
    medios: [
      obra('conjunto_3_1', 'Tótem LED encendido con la foto de una mujer con remera roja, en un local oscuro.'),
      obra('conjunto_3_2', 'Tótem LED encendido junto a un sillón, en un ambiente con luz tenue.'),
    ] },
  { id: 'escenario-movil', tipos: ['led-trucks'], titulo: 'Escenario móvil', detalle: 'Pantalla para activaciones y campañas.',
    medios: [obra('proyecto_9', 'Escenario móvil con escaleras y una pantalla LED de Mercado Libre en la parte de arriba.')] },
  { id: 'oficina', tipos: ['pantallas-led', 'totems'], titulo: 'Oficina', detalle: 'Dos pantallas a los lados de la entrada.',
    medios: [obra('proyecto_6', 'Dos paneles LED de gran formato encendidos en azul con el logo de M&M Propiedades, a los lados de la entrada de una oficina.')] },
  { id: 'pista-de-baile', tipos: ['pisos-led'], titulo: 'Pista de baile', detalle: 'Piso LED de colores.',
    medios: [obra('proyecto_4', 'Pista de baile LED de colores en un salón, con sillas a los costados.')] },
  { id: 'hall', tipos: ['pantallas-led'], titulo: 'Hall corporativo', detalle: 'Pantalla en la pared y en el mostrador.',
    medios: [obra('proyecto_17', 'Hall oscuro con una pantalla LED en la pared y otra en el frente del mostrador, las dos en celeste.')] },
  { id: 'evento', tipos: ['pisos-led'], titulo: 'Evento', detalle: 'Piso LED con video en la pista.',
    medios: [video('bruno', posterBruno, 'Piso LED que muestra a una persona acostada, con invitados alrededor de la pista.')] },
  { id: 'baile', tipos: ['pisos-led'], titulo: 'Fiesta en un salón', detalle: 'Piso LED en la pista.',
    medios: [obra('proyecto_8', 'Una pareja baila sobre un piso LED azul en un salón.')] },
  { id: 'colectivos', tipos: ['soluciones'], titulo: 'Colectivos', detalle: 'Luneta LED trasera.',
    medios: [
      obra('conjunto_7_4', 'Luneta LED con la marca Bridgestone en un colectivo de la línea 60.'),
      obra('conjunto_7_2', 'Luneta LED encendida con una publicidad en la parte trasera de un colectivo.'),
      obra('conjunto_7_1', 'Luneta LED con la palabra Mon Ami en un colectivo de la línea 60.'),
      obra('conjunto_7_3', 'Fila de colectivos estacionados con las lunetas LED encendidas.'),
    ] },
  { id: 'show-camion', tipos: ['led-trucks', 'tour-series', 'pantallas-led'], titulo: 'Show sobre camión',
    medios: [obra('proyecto_3', 'Camión escenario con pantallas LED de Speed Unlimited, de noche.')] },
  { id: 'camion-caja', tipos: ['led-trucks'], titulo: 'LED Truck', detalle: 'Pantalla en caja.',
    medios: [obra('proyecto_10', 'Camión negro con la caja cubierta por pantallas LED, estacionado al sol.')] },
  { id: 'piso-con-video', tipos: ['pisos-led'], titulo: 'Piso con video',
    medios: [
      obra('conjunto_5_4', 'Piso LED que muestra flores rojas grandes.'),
      obra('conjunto_5_1', 'Piso LED que muestra una ciudad desde arriba y círculos de color.'),
      obra('conjunto_5_2', 'Piso LED que muestra un pájaro azul sobre fondo verde.'),
      obra('conjunto_5_3', 'Piso LED que muestra un círculo verde y puntos azules sobre fondo negro.'),
    ] },
  { id: 'salon-pista', tipos: ['pisos-led'], titulo: 'Salón de eventos', detalle: 'Piso LED en la pista.',
    medios: [obra('proyecto_7', 'Salón de eventos con una pista LED encendida frente al escenario.')] },
  { id: 'enramada', tipos: ['tour-series', 'pantallas-led'], titulo: 'Pantalla de interior',
    medios: [obra('proyecto_14', 'Pantalla con hojas y el nombre Enramada sobre fondo oscuro.')] },
  { id: 'activacion', tipos: ['led-trucks'], titulo: 'Activación en la calle', detalle: 'Pantalla sobre el camión.',
    medios: [obra('proyecto_11', 'Camión con una pantalla LED sobre la caja, con gente sentada en un espacio armado en la vereda.')] },
  { id: 'estacion', tipos: ['pantallas-led'], titulo: 'Estación de servicio', detalle: 'Pantallas sobre los surtidores.',
    medios: [obra('proyecto_12', 'Cuatro pantallas LED encendidas sobre los surtidores de una estación de servicio, de noche.')] },
];

export interface Tipo { slug: string; label: string; href: string; n: number }
/** Tipos con dos obras o más, de más a menos; el nombre y el destino son los de su landing. */
export const tipos: Tipo[] = landings
  .map(l => ({ slug: l.slug, label: l.product, href: `/productos/${l.slug}.html`, n: obras.filter(o => o.tipos.includes(l.slug)).length }))
  .filter(t => t.n > 1)
  .sort((a, b) => b.n - a.n);

export const tipo = (slug: string): Tipo => {
  const t = tipos.find(x => x.slug === slug);
  if (!t) throw new Error(`Obra con un tipo sin landing: ${slug}`);
  return t;
};
