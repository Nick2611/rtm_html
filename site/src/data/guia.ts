import { fichas } from '../lib/fichas';

/**
 * Contenido de la guía de compra (/guia.html). Los modelos, sus rangos de paso de píxel salen de
 * lib/fichas.ts; acá van sólo las preguntas y para qué sirve cada producto, con lo que ya decía la guía anterior.
 */

/** Un resultado del elegidor: una línea de producto, adentro o afuera. */
export interface Resultado {
  lugar: 'adentro' | 'afuera';
  uso: 'fija' | 'arma';
  escena: string;            // slug de la landing: de ahí sale la imagen
  titulo: string;
  cerca: Paso;
  lejos: Paso;
  href: string;
}
export interface Paso { mm: number; texto: string }

const mm = (n: number) => String(n).replace('.', ',');

function resultado(lugar: Resultado['lugar'], uso: Resultado['uso']): Resultado {
  const [slug, linea] = uso === 'fija' ? ['pantallas-led', 'Pantallas LED'] : ['tour-series', 'Tour Series'];
  const sub = lugar === 'adentro' ? 'indoor' : 'outdoor';
  const modelos = fichas(slug).filter(m => m.sub === sub);
  const pasos = modelos.flatMap(m => [...(m.specs.find(s => s.label === 'Paso de píxel')?.value ?? '').matchAll(/P([\d.]+)/g)])
    .map(m => Number(m[1]));
  if (!pasos.length) throw new Error(`La guía no puede resumir ${slug}/${sub}: revisar products.json`);
  const [min, max] = [Math.min(...pasos), Math.max(...pasos)];
  return {
    lugar, uso, escena: slug,
    titulo: `${linea} de ${lugar === 'adentro' ? 'interior' : 'exterior'}`,
    cerca: { mm: min, texto: `De cerca conviene el paso de píxel más chico: P${min}, un LED cada ${mm(min)} mm.` },
    lejos: { mm: max, texto: `De lejos alcanza con el paso de píxel más grande: P${max}, un LED cada ${mm(max)} mm.` },
    href: `/productos/${slug}.html#modelos-${sub}`,
  };
}

export const resultados: Resultado[] = [
  resultado('adentro', 'fija'), resultado('adentro', 'arma'), resultado('afuera', 'fija'), resultado('afuera', 'arma'),
];

export const preguntas = [
  { name: 'lugar', titulo: '¿Dónde va?', opciones: [['adentro', 'Interior'], ['afuera', 'Exterior']] },
  { name: 'distancia', titulo: '¿Desde dónde se mira?', opciones: [['cerca', 'De cerca'], ['lejos', 'De lejos']] },
  { name: 'uso', titulo: '¿Cómo la vas a usar?', opciones: [['fija', 'Queda fija'], ['arma', 'Se arma y se desarma']] },
] as const;

/**
 * Los productos, por slug de landing. `id` es el ancla de la guía anterior: no cambiar. El orden y los grupos salen
 * de lib/menu.ts. `subs`: el nombre de cada grupo de modelos.
 */
export interface Producto { id: string; usos: string; subs?: Record<string, string> }
const LUGARES = { indoor: 'Interior', outdoor: 'Exterior' };
export const productos: Record<string, Producto> = {
  'pantallas-led': { id: 'pantallas-led', usos: 'Auditorios, centros comerciales, frentes de edificios, estadios y publicidad exterior.', subs: LUGARES },
  totems: { id: 'totems', usos: 'Entradas, recepciones, puntos de venta, terminales y stands.', subs: LUGARES },
  'tour-series': { id: 'tour-series', usos: 'Recitales, festivales, congresos, eventos deportivos y lanzamientos.', subs: LUGARES },
  'pisos-led': { id: 'pisos-led', usos: 'Discotecas, shows, desfiles y fiestas.' },
  'iluminacion-profesional': { id: 'iluminacion', usos: 'Shows, televisión, teatros, discotecas y festivales.', subs: { beam: 'Beam', '3en1': '3 en 1', 'barras-moviles': 'Barras móviles', flashes: 'Flashes' } },
  'led-trucks': { id: 'led-trucks', usos: 'Publicidad móvil, campañas, activaciones de marca y transmisiones en vivo.' },
  porticos: { id: 'porticos', usos: 'Rutas, autopistas, avenidas y accesos.' },
  soluciones: { id: 'soluciones', usos: 'Transporte público, municipios y proyectos a medida.', subs: { 'unidades-colectivos': 'Colectivos', 'disenos-especiales': 'Diseños especiales' } },
};
