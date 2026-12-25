import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'iluminacion-profesional',
  category: 'iluminacion-profesional',
  product: 'Iluminación profesional',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Iluminación profesional para escenarios y eventos | RTM',
    description: 'Cabezales móviles beam y 3 en 1, barras móviles y flashes LED para shows, salones y producciones. Servicio técnico y repuestos posventa en Argentina.',
    ogImage: '/proyectos_imagenes/conjunto_2_1.webp',
  },
  hero: {
    h1: ['Iluminación', 'profesional'],
    accent: 'para escenarios, salones y producciones',
    lead: 'Cabezales móviles, barras y flashes.',
    image: 'proyectos_imagenes/conjunto_2_1.webp',
  },
  models: {
    title: 'Modelos',
    lead: 'El beam hace un haz fino y largo. El 3 en 1 suma spot y wash.',
    groups: { beam: 'Beam', 'barras-moviles': 'Barras móviles', '3en1': '3 en 1', flashes: 'Flashes' },
    specs: ['Potencia', 'Lámpara', 'LED'],
  },
  process: {
    steps: [
      { title: 'Elección de equipos', text: 'Según el espacio, la altura y el show.' },
      { title: 'Prueba y entrega', text: 'Probamos cada equipo antes de entregarlo.' },
      { title: 'Servicio técnico', text: 'Tenemos lámparas y placas de repuesto.' },
    ],
  },
  // Las fotos son de pantallas y pistas LED de RTM: el epígrafe no le atribuye las luces.
  projects: {
    title: 'Otros proyectos',
    lead: 'También hacemos la pantalla y la pista.',
    items: [
      { image: 'proyectos_imagenes/conjunto_2_2.webp', caption: 'Salón de eventos', alt: 'Salón con luces rosas, una pista LED con video y una pantalla LED sobre el escenario.' },
      { image: 'proyectos_imagenes/conjunto_1_1.webp', caption: 'Escenario', alt: 'Banda en vivo detrás de un piso LED de colores.' },
      { image: 'proyectos_imagenes/proyecto_15.webp', caption: 'Salón con tres pantallas', alt: 'Salón de eventos con una pantalla LED horizontal y dos verticales detrás de la mesa principal.' },
    ],
  },
  closing: {
    title: 'Cotizá tu iluminación',
    example: 'Cómo es el espacio, altura de montaje y qué equipos ya tenés.',
  },
  wa: {
    quote: 'Hola, quiero cotizar equipos de iluminación.\n\nTipo de espacio: \nAltura de montaje: \nEquipos que ya tengo: ',
    advice: 'Hola, estoy viendo los equipos de iluminación y quiero asesoramiento para armar el equipo de luces.',
  },
});
