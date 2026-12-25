import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'totems',
  category: 'totems',
  product: 'Tótems LED',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Tótems LED publicitarios para interior y exterior | RTM',
    description: 'Tótems LED de formato vertical para comercios, lobbies, shoppings y vía pública. Indoor de alta definición y outdoor IP65 con vidrio laminado 3+3.',
    ogImage: '/proyectos_imagenes/conjunto_3_2.webp',
  },
  hero: {
    h1: ['Tótems LED', 'verticales'],
    accent: 'para comercios, lobbies y vía pública',
    lead: 'Para interior y exterior. Los fabricamos y los instalamos en todo el país.',
    image: 'proyectos_imagenes/conjunto_3_2.webp',
  },
  models: {
    title: 'Modelos',
    lead: 'Los de exterior tienen más brillo y protección contra el agua.',
    groups: { indoor: 'Interior', outdoor: 'Exterior' },
    specs: ['Paso de píxel', 'Pantalla'],
  },
  process: {
    steps: [
      { title: 'Relevamiento', text: 'Vemos el lugar, la luz y la distancia.' },
      { title: 'Fabricación e instalación', text: 'Hacemos la base y el anclaje.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: 'proyectos_imagenes/conjunto_4_2.webp', caption: 'Costanera de Posadas', alt: 'Tótem LED con publicidad junto a las letras de Posadas, con cielo celeste.' },
      { image: 'proyectos_imagenes/conjunto_4_1.webp', caption: 'El mismo tótem, al atardecer', alt: 'Tótem LED encendido frente al río al atardecer.' },
      { image: 'proyectos_imagenes/conjunto_3_2.webp', caption: 'Local comercial', alt: 'Tótem LED encendido junto a un sillón, en un ambiente con luz tenue.' },
      { image: 'proyectos_imagenes/conjunto_3_1.webp', caption: 'Tótem de interior', alt: 'Tótem LED encendido con la foto de una mujer con remera roja, en un local oscuro.' },
    ],
  },
  closing: {
    title: 'Cotizá tu tótem',
    example: 'Dónde va, si es interior o exterior y la medida aproximada.',
  },
  wa: {
    quote: 'Hola, quiero cotizar un tótem LED.\n\nDónde va: \nInterior o exterior: \nMedida aproximada: ',
    advice: 'Hola, estoy viendo tótems LED y quiero asesoramiento para elegir el modelo.',
  },
});
