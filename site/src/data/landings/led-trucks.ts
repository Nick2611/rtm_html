import posterSpeed from '@repo/miniaturas_videos/speed_mini.jpg';
import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'led-trucks',
  category: 'led-trucks',
  product: 'LED Trucks',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'LED Trucks: camiones con pantalla LED para publicidad móvil | RTM',
    description: 'Camiones equipados con pantallas LED para campañas, eventos y activaciones. RTM realiza el diseño, la fabricación, la instalación y la puesta en marcha.',
    ogImage: '/proyectos_imagenes/proyecto_1.webp',
  },
  hero: {
    h1: ['LED Trucks'],
    accent: 'publicidad móvil sobre camión',
    lead: 'Montamos la pantalla y el sonido. Te entregamos el camión funcionando.',
    image: 'proyectos_imagenes/proyecto_11.webp',
    focus: '72% 50%',
  },
  models: {
    title: 'Dónde va la pantalla',
    gallery: [
      { image: 'proyectos_imagenes/proyecto_1.webp', caption: 'Un lateral', alt: 'Camión con una pantalla LED en el lateral, con gráfica de Buenos Aires 2018 y una mascota posando al lado.' },
      { image: 'proyectos_imagenes/proyecto_11.webp', caption: 'Arriba de la caja', alt: 'Camión con una pantalla LED sobre la caja, con gente sentada en un espacio armado en la vereda.' },
      { image: 'proyectos_imagenes/proyecto_10.webp', caption: 'Toda la caja', alt: 'Camión negro con la caja cubierta por pantallas LED, estacionado al sol.' },
    ],
  },
  process: {
    steps: [
      { title: 'Relevamiento', text: 'Medimos la caja y vemos la estructura.' },
      { title: 'Fabricación e instalación', text: 'Montamos la pantalla y el sonido, y los probamos.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: posterSpeed, caption: 'Camión de Speed Unlimited', alt: 'Camión negro de Speed Unlimited con varias pantallas LED encendidas en rojo y naranja.', video: '/obras/speed.mp4' },
      { image: 'proyectos_imagenes/proyecto_9.webp', caption: 'Escenario móvil', alt: 'Escenario móvil con escaleras y una pantalla LED de Mercado Libre en la parte de arriba.' },
      { image: 'proyectos_imagenes/proyecto_3.webp', caption: 'Show sobre un camión', alt: 'Camión escenario con pantallas LED de Speed Unlimited, de noche.' },
    ],
  },
  closing: {
    title: 'Cotizá tu LED Truck',
    lead: 'No alquilamos camiones.',
    example: 'Si ya tenés camión, medida de la caja y para qué lo vas a usar.',
  },
  wa: {
    quote: 'Hola, quiero cotizar un LED Truck.\n\nTengo camión propio: \nMedida de la caja: \nPara qué lo voy a usar: ',
    advice: 'Hola, estoy viendo los LED Trucks y quiero cotizar uno.',
  },
});
