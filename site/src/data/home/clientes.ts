import type { ImageMetadata } from 'astro';
import bcra from '@repo/logos_clientes/BCRA_logo.svg.webp';
import shell from '@repo/logos_clientes/Logo-Shell.webp';
import aa2000 from '@repo/logos_clientes/2560px-Aerop_arg_2000_logo.svg.webp';
import tyc from '@repo/logos_clientes/TyCSp.webp';
import caba from '@repo/logos_clientes/Logotipo_de_la_Ciudad_de_Buenos_Aires.svg.webp';
import minciencia from '@repo/logos_clientes/Mincienciaarg.webp';
import echeverria from '@repo/logos_clientes/logo_ee_v2-01.webp';
import speed from '@repo/logos_clientes/logo-speed.webp';
import olimpico from '@repo/logos_clientes/Olympic_rings_without_rims.svg.webp';

/** Clientes de la cinta: los nueve logos de logos_clientes/, los mismos que publica la home. */
export const clientes: { src: ImageMetadata; alt: string }[] = [
  { src: shell, alt: 'Shell' },
  { src: tyc, alt: 'TyC Sports' },
  { src: aa2000, alt: 'Aeropuertos Argentina 2000' },
  { src: speed, alt: 'Speed' },
  { src: caba, alt: 'Ciudad de Buenos Aires' },
  { src: olimpico, alt: 'Comité Olímpico' },
  { src: bcra, alt: 'Banco Central de la República Argentina' },
  { src: echeverria, alt: 'Municipio de Esteban Echeverría' },
  { src: minciencia, alt: 'Ministerio de Ciencia, Tecnología e Innovación' },
];
