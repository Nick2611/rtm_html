import { defineLanding } from '../../lib/landing';

export default defineLanding({
  slug: 'soluciones',
  category: 'soluciones',
  product: 'Soluciones LED',
  trackingVersion: '20260813-beacon1',
  seo: {
    title: 'Carteleras LED para colectivos y pantallas de diseño especial | RTM',
    description: 'Carteleras y lunetas LED para transporte público, con control por red 4G y GPS, y pantallas de diseño especial fabricadas a medida.',
    ogImage: '/proyectos_imagenes/conjunto_7_2.webp',
  },
  hero: {
    h1: ['Soluciones LED', 'a medida'],
    accent: 'transporte y proyectos especiales',
    lead: 'Carteleras y lunetas para colectivos, y pantallas de diseño especial.',
    image: 'proyectos_imagenes/conjunto_7_1.webp',
  },
  models: {
    title: 'Modelos',
    groups: { 'unidades-colectivos': 'Para colectivos', 'disenos-especiales': 'Diseños especiales' },
    specs: ['Paso de píxel', 'Panel'],
  },
  process: {
    steps: [
      { title: 'Relevamiento', text: 'Vemos dónde va y las medidas.' },
      { title: 'Fabricación e instalación', text: 'La armamos a medida y la montamos.' },
      { title: 'Servicio técnico', text: 'Tenemos módulos, fuentes y placas de repuesto.' },
    ],
  },
  projects: {
    title: 'Proyectos',
    items: [
      { image: 'proyectos_imagenes/conjunto_7_2.webp', caption: 'Luneta con publicidad', alt: 'Luneta LED encendida con una publicidad en la parte trasera de un colectivo.' },
      { image: 'proyectos_imagenes/conjunto_6_1.webp', caption: 'Mostrador en dos caras', alt: 'Mostrador revestido con pantallas LED en dos caras, encendidas con gráficos azules y violetas, en un ambiente oscuro.' },
      { image: 'proyectos_imagenes/conjunto_7_3.webp', caption: 'Flota de colectivos', alt: 'Fila de colectivos estacionados con las lunetas LED encendidas.' },
      { image: 'proyectos_imagenes/conjunto_7_4.webp', caption: 'Colectivo de la línea 60', alt: 'Luneta LED con la marca Bridgestone en un colectivo de la línea 60.' },
      { image: 'proyectos_imagenes/conjunto_6_2.webp', caption: 'El mismo mostrador, desde la esquina', alt: 'El mismo mostrador con gráficos rojos y naranjas que siguen en la esquina.' },
    ],
  },
  closing: {
    title: 'Cotizá tu proyecto',
    example: 'Dónde va, qué muestra y desde dónde se mira.',
  },
  wa: {
    quote: 'Hola, quiero consultar por una solución LED a medida.\n\nDónde se monta: \nQué tiene que mostrar: \nMedida aproximada: ',
    advice: 'Hola, estoy viendo las soluciones LED a medida y quiero asesoramiento para mi proyecto.',
  },
});
