import posterBruno from '@repo/miniaturas_videos/bruno.jpg';
import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'pisos-led',
  category: 'pisos-led',
  product: 'Pisos LED',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Pisos LED para eventos, salones y pistas de baile | RTM',
    description: 'Pisos LED transitables para salones, discotecas y eventos: reproducción de video, efectos RGB y superficie resistente al impacto y al agua.',
    ogImage: '/proyectos_imagenes/proyecto_8.webp',
  },
  hero: {
    h1: ['Pisos LED', 'transitables'],
    accent: 'para salones, pistas y escenarios',
    lead: 'Muestran video o efectos de luz. Se puede caminar y bailar encima.',
    image: 'proyectos_imagenes/proyecto_8.webp',
    focus: '50% 100%',
  },
  models: {
    title: 'Modelos',
    specs: ['Paso de píxel', 'Panel'],
  },
  process: {
    steps: [
      { title: 'Medida y uso', text: 'Nos decís el tamaño y si queda fijo.' },
      { title: 'Fabricación e instalación', text: 'Nivelamos el piso y terminamos los bordes.' },
      { title: 'Servicio técnico', text: 'Tenemos paneles, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: 'proyectos_imagenes/proyecto_7.webp', caption: 'Salón de eventos', alt: 'Salón de eventos con una pista LED encendida frente al escenario.' },
      { image: 'proyectos_imagenes/conjunto_1_2.webp', caption: 'Fiesta al aire libre', alt: 'Personas bailan al atardecer sobre un piso LED celeste con efecto de profundidad.' },
      { image: posterBruno, caption: 'Evento', alt: 'Piso LED que muestra a una persona acostada, con invitados alrededor de la pista.', video: '/proyectos_videos/bruno.mp4' },
      { image: 'proyectos_imagenes/conjunto_5_4.webp', caption: 'Piso con video', alt: 'Piso LED que muestra flores rojas grandes.' },
      { image: 'proyectos_imagenes/proyecto_4.webp', caption: 'Pista de baile', alt: 'Pista de baile LED de colores en un salón, con sillas a los costados.' },
      { image: 'proyectos_imagenes/conjunto_1_1.webp', caption: 'Escenario', alt: 'Banda en vivo detrás de un piso LED de colores.' },
      { image: 'proyectos_imagenes/proyecto_8.webp', caption: 'Fiesta en un salón', alt: 'Una pareja baila sobre un piso LED azul en un salón.' },
    ],
  },
  closing: {
    title: 'Cotizá tu piso LED',
    lead: 'No alquilamos pisos.',
    example: 'Medida de la pista, si queda fija y para cuándo.',
  },
  wa: {
    quote: 'Hola, quiero cotizar un piso LED.\n\nMedida de la pista: \nFijo o por evento: \nQué quiero mostrar: ',
    advice: 'Hola, estoy viendo pisos LED y quiero asesoramiento para elegir el modelo.',
  },
});
