import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'tour-series',
  category: 'tour-series',
  product: 'Tour Series',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Tour Series — Pantallas LED para eventos y giras | RTM',
    description: 'Pantallas LED de gabinete liviano para eventos, escenarios y giras: 500×500 y 1000×500 mm, versiones curvas, indoor y outdoor con IP65 frontal.',
    ogImage: '/proyectos_imagenes/proyecto_14.webp',
  },
  hero: {
    h1: ['Pantallas LED', 'para eventos'],
    accent: 'montaje rápido y traslado permanente',
    lead: 'Gabinetes livianos, planos o curvos, que se arman rápido.',
    image: 'proyectos_imagenes/proyecto_14.webp',
  },
  models: {
    title: 'Modelos',
    groups: { indoor: 'Interior', outdoor: 'Exterior' },
    specs: ['Paso de píxel', 'Panel'],
  },
  process: {
    steps: [
      { title: 'Medida del escenario', text: 'Nos decís el tamaño y si va al aire libre.' },
      { title: 'Prueba de armado', text: 'La armamos completa antes de entregarla.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: 'proyectos_imagenes/proyecto_15.webp', caption: 'Salón de eventos', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
      { image: 'proyectos_imagenes/conjunto_2_2.webp', caption: 'Salón con pista LED', alt: 'Salón con luces rosas, una pista LED con video y una pantalla LED sobre el escenario.' },
      { image: 'proyectos_imagenes/proyecto_14.webp', caption: 'Pantalla de interior', alt: 'Pantalla con hojas y el nombre Enramada sobre fondo oscuro.' },
      { image: 'proyectos_imagenes/proyecto_3.webp', caption: 'Show sobre un camión', alt: 'Camión escenario con pantallas LED de Speed Unlimited, de noche.' },
    ],
  },
  closing: {
    title: 'Cotizá tu pantalla',
    lead: 'No alquilamos pantallas.',
    example: 'Medida del escenario, si es interior o exterior y para cuándo.',
  },
  wa: {
    quote: 'Hola, quiero cotizar una pantalla LED Tour Series.\n\nMedida de escenario: \nInterior o exterior: \nFechas por año: ',
    advice: 'Hola, estoy viendo las Tour Series y quiero asesoramiento para elegir el modelo y el paso de píxel.',
  },
});
