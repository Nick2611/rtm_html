import products from '@repo/data/products.json';
import { alts, textos } from '../data/fichas';
import { visible } from './fotos';

/**
 * Fichas de modelo: data/products.json (datos y fotos) más data/fichas.ts (textos). Las usan las landings, el
 * catálogo y components/sitio/Ficha.astro. `specs` va de lo más útil a lo menos: los primeros se ven grandes en la
 * ficha. `short` es el mismo dato en corto ("P1.25 a P4") para una tarjeta o un número destacado.
 */
export interface FichaSpec { label: string; value: string; short?: string }
export interface FichaModelo {
  slug: string; category: string; sub: string; name: string; use?: string; description: string;
  specs: FichaSpec[];
  photos: { path: string; alt: string }[];
  quote: string;   // mensaje de WhatsApp
  href: string;    // el modelo en el catálogo: a dónde va el enlace sin JavaScript o en otra pestaña
}

/** "960 x 960 x 100 mm" con signos y espacios correctos. Corrige las letras O que hay en lugar de ceros ("2O6O"). */
const clean = (value: string) => String(value).trim()
  .replace(/\d[\dO]*/g, n => n.replaceAll('O', '0'))
  .replace(/(\d)\s*x\s*(?=\d)/gi, '$1 × ')
  .replace(/(\d)(W|Hz|mm)\b/g, '$1 $2');
const list = (parts: string[], and: string) => (parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')} ${and} ${parts.at(-1)}`);

const pitch = (v: string) => { const p = v.trim().split(/\s*\/\s*/); return { value: list(p, 'y'), short: p.length > 1 ? `${p[0]} a ${p.at(-1)}` : p[0] }; };
// Dos valores son un rango; tres, opciones sueltas.
const range = (v: string) => { const [, nums, unit] = v.match(/^([\d\s-]+?)\s*([a-z]+)$/i) ?? [, v, '']; const n = nums!.split(/\s*-\s*/); return { value: `${n.length > 2 ? list(n, 'o') : n.join(' a ')} ${unit}`.trim() }; };
const size = (v: string) => {
  const options = clean(v).split(/\s*\/\s*/);
  const [, a, b, , unit] = options[0].match(/^(\d+) × (\d+)( × [\d.]+)? ?(\w*)$/) ?? [];
  if (options.length > 1) return { value: list(options, 'o') };
  return { value: options[0].replace('.', ','), short: a ? `${a} × ${b} ${unit}` : undefined };
};
const plain = (v: string) => ({ value: clean(v) });

/** Dato de products.json → nombre visible y formato, en el orden en que se muestran. */
const FIELDS: [key: string, label: string, format: (v: string) => { value: string; short?: string }][] = [
  ['pixelPitch', 'Paso de píxel', pitch],
  ['potencia', 'Potencia', plain],
  ['leds', 'LED', plain],
  ['lampara', 'Lámpara', v => ({ value: v.replace(' - ', ', '), short: v.split(' - ')[0] })],
  ['dimensionesDelDisplay', 'Pantalla', size],
  ['tamañoDelPanel', 'Panel', size],
  ['brilloPorM2', 'Brillo', range],
  ['brillo', 'Brillo', range],
  ['tipo', 'Tipo', v => ({ value: v, short: v.split(' con ')[0] })],
  ['proteccion', 'Protección', plain],
  ['frecuenciaDeRefresco', 'Refresco', range],
  ['dimensionesExteriores', 'Medida exterior', size],
  ['acabadoSuperficial', 'Superficie', plain],
  ['resistencia', 'Resistencia', plain],
  ['efectos', 'Efectos', plain],
  ['prisma', 'Prisma', plain],
  ['ruedaDeColores', 'Colores', plain],
  ['ruedaDeGobosFija', 'Gobos', plain],
  ['prestaciones', 'Prestaciones', () => ({ value: 'Foco, zoom y frost' })],
  ['ruedaDeEfectoDeColores', 'Rueda de efectos', () => ({ value: 'Sí' })],
  ['aplicacion', 'Uso', plain],
];

interface Raw { slug: string; name: string; pixelPitch?: string; image: string; images?: string[]; specs?: Record<string, string> }

function ficha(m: Raw, category: string, sub: string): FichaModelo {
  const t = textos[m.slug];
  if (!t) throw new Error(`Falta el texto de ${m.slug} en data/fichas.ts`);
  const first = (path: string) => Number(Boolean(t.cover && path.endsWith(`/${t.cover}`)));
  const raw: Record<string, string | undefined> = { ...m.specs, pixelPitch: m.pixelPitch };
  const unknown = Object.keys(raw).filter(key => !FIELDS.some(f => f[0] === key));
  if (unknown.length) throw new Error(`Datos sin nombre visible en lib/fichas.ts: ${m.slug} (${unknown})`);
  return {
    slug: m.slug, category, sub, name: m.name, use: t.use, description: t.description,
    specs: FIELDS.filter(([key]) => raw[key] && !t.omit?.includes(key)).map(([key, label, format]) => {
      const { value, short } = format(raw[key]!);
      return short && short !== value ? { label, value, short } : { label, value };
    }),
    photos: (m.images ?? [m.image]).filter(visible).sort((a, b) => first(b) - first(a)).map(path => {
      if (!alts[path]) throw new Error(`Falta el texto alternativo de ${path} en data/fichas.ts`);
      return { path, alt: alts[path] };
    }),
    quote: `Hola, quiero cotizar ${t.quote ?? `el modelo ${m.name}`}.`,
    href: `/productos.html?cat=${category}&sub=${sub}&model=${m.slug}`,
  };
}

const all: FichaModelo[] = products.categories.flatMap(c =>
  (c.subcategories ?? []).flatMap(s => ((s as { models?: Raw[] }).models ?? []).map(m => ficha(m, c.slug, s.slug))));

/** El uso, sin la palabra que ya dice el rótulo del grupo: bajo "Interior", "Interior, giras" queda "Giras". */
export const usoEn = (rotulo: string, uso = '') => {
  const corto = uso.startsWith(`${rotulo}, `) ? uso.slice(rotulo.length + 2)
    : rotulo && uso.toLowerCase().endsWith(` ${rotulo.toLowerCase()}`) ? uso.slice(0, -rotulo.length - 1) : uso;
  return corto.charAt(0).toUpperCase() + corto.slice(1);
};

/** Las fichas de una categoría, en el orden del catálogo. Sin categoría, todas. */
export const fichas = (category?: string): FichaModelo[] => (category ? all.filter(m => m.category === category) : all);
