import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'porticos',
  category: 'porticos',
  product: 'Pórticos LED',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Pórticos LED de señalización vial para rutas y avenidas | RTM',
    description: 'Pórticos LED de mensajería variable para rutas, autopistas y avenidas. Fabricación a medida del pescante, instalación y servicio técnico en Argentina.',
    ogImage: '/imagenes_productos/soluciones/LPR1264.webp',
  },
  hero: {
    h1: ['Pórticos LED', 'de señalización vial'],
    accent: 'para rutas, autopistas y avenidas',
    lead: 'Carteles de mensaje variable, a la medida del pescante.',
    image: 'imagenes_productos/soluciones/LPR1264.webp',
  },
  models: {
    title: 'Modelos',
    specs: ['Panel'],
  },
  process: {
    steps: [
      { title: 'Relevamiento', text: 'Vemos el ancho y la velocidad de paso.' },
      { title: 'Fabricación e instalación', text: 'Montamos el cartel sobre el pescante.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  // No hay fotos de pórticos instalados: se muestran otros trabajos al aire libre y cada epígrafe dice qué es.
  projects: {
    title: 'Otros proyectos',
    lead: 'Tótems, pantallas y lunetas para la calle.',
    items: [
      { image: 'proyectos_imagenes/conjunto_4_2.webp', caption: 'Costanera de Posadas', alt: 'Tótem LED con publicidad junto a las letras de Posadas, con cielo celeste.' },
      { image: 'proyectos_imagenes/proyecto_12.webp', caption: 'Estación de servicio', alt: 'Cuatro pantallas LED encendidas sobre los surtidores de una estación de servicio, de noche.' },
      { image: 'proyectos_imagenes/conjunto_7_2.webp', caption: 'Luneta en un colectivo', alt: 'Luneta LED encendida con una publicidad en la parte trasera de un colectivo.' },
    ],
  },
  closing: {
    title: 'Cotizá tu pórtico',
    example: 'Dónde va, ancho disponible y para cuándo.',
  },
  wa: {
    quote: 'Hola, quiero consultar por un pórtico LED.\n\nDónde va: \nAncho disponible: \nVelocidad de paso: ',
    advice: 'Hola, estoy viendo los pórticos LED y quiero asesoramiento para mi proyecto vial.',
  },
});
