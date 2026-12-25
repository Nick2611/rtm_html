import type { ImageMetadata } from 'astro';
import shell from '../../assets/clientes/shell.webp';
import tyc from '../../assets/clientes/tyc.webp';
import aa2000 from '../../assets/clientes/aeropuertos.webp';
import speed from '../../assets/clientes/speed.webp';
import caba from '../../assets/clientes/caba.webp';
import olimpico from '../../assets/clientes/olimpico.webp';
import bcra from '../../assets/clientes/bcra.webp';
import echeverria from '../../assets/clientes/echeverria.webp';
import minciencia from '../../assets/clientes/ciencia.webp';
import unlam from '../../assets/clientes/unlam.webp';

/** Clientes de la cinta: los diez logos de logos_clientes/ a una tinta (scripts/imagenes/logos.py). */
export const clientes: { src: ImageMetadata; alt: string }[] = [
  { src: shell, alt: 'Shell' },
  { src: tyc, alt: 'TyC Sports' },
  { src: aa2000, alt: 'Aeropuertos Argentina 2000' },
  { src: speed, alt: 'Speed' },
  { src: caba, alt: 'Ciudad de Buenos Aires' },
  { src: olimpico, alt: 'Comité Olímpico' },
  { src: unlam, alt: 'Universidad Nacional de La Matanza' },
  { src: bcra, alt: 'Banco Central de la República Argentina' },
  { src: echeverria, alt: 'Municipio de Esteban Echeverría' },
  { src: minciencia, alt: 'Ministerio de Ciencia, Tecnología e Innovación' },
];
