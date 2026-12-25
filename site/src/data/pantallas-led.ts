import posterLeones from '@repo/miniaturas_videos/salon_leones.jpg';
import { defineLanding } from '../lib/landing';

export default defineLanding({
  slug: 'pantallas-led',
  category: 'pantallas-led',
  product: 'Pantallas LED',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Pantallas LED para interior y exterior — Fabricación e instalación | RTM',
    description: 'Fabricamos, vendemos e instalamos pantallas LED de interior, exterior, escenario y vehiculares. Definimos serie, pitch y medida según el lugar y el uso.',
    ogImage: '/proyectos_imagenes/proyecto_2.webp',
  },
  hero: {
    h1: ['Pantallas', 'LED'],
    lead: 'Las fabricamos a medida, para interior y exterior. Las instalamos en todo el país.',
    image: 'proyectos_imagenes/proyecto_17.webp',
  },
  models: {
    title: 'Modelos',
    lead: 'Cuanto más cerca se mira, más chico conviene el paso de píxel.',
    groups: { indoor: 'Interior', outdoor: 'Exterior' },
    specs: ['Paso de píxel', 'Panel'],
  },
  process: {
    steps: [
      { title: 'Relevamiento', text: 'Medimos el espacio y la distancia.' },
      { title: 'Fabricación e instalación', text: 'Hacemos la estructura y el montaje.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: 'proyectos_imagenes/proyecto_16.webp', caption: 'Showroom de vehículos', alt: 'Pantalla LED de pared en un local con piso de mármol, mostrando la foto de un auto deportivo azul.' },
      { image: 'proyectos_imagenes/proyecto_12.webp', caption: 'Estación de servicio', alt: 'Cuatro pantallas LED encendidas sobre los surtidores de una estación de servicio, de noche.' },
      { image: 'proyectos_imagenes/proyecto_15.webp', caption: 'Salón de eventos', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
      { image: 'proyectos_imagenes/proyecto_17.webp', caption: 'Hall corporativo', alt: 'Hall oscuro con una pantalla LED en la pared y otra en el frente del mostrador, las dos en celeste.' },
      { image: 'proyectos_imagenes/proyecto_6.webp', caption: 'Oficina', alt: 'Dos paneles LED de gran formato encendidos en azul con el logo de M&M Propiedades, a los lados de la entrada de una oficina.' },
      { image: posterLeones, caption: 'Salón de Leones', alt: 'Una pantalla LED horizontal y dos verticales detrás de la mesa principal de un salón.', video: '/proyectos_videos/salon_leones.mp4' },
    ],
  },
  closing: {
    title: 'Cotizá tu proyecto',
  },
  wa: {
    quote: 'Hola, quiero cotizar una pantalla LED.\n\nDónde va: \nMedida aproximada: \nUso previsto: ',
    advice: 'Hola, estoy viendo pantallas LED y quiero asesoramiento para elegir el modelo y el paso de píxel.',
  },
});
