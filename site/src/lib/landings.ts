import type { Landing } from './landing';
import pantallasLed from '../data/pantallas-led';

/**
 * Todas las landings de producto, en orden de slug. Pantallas LED tiene página propia
 * (pages/productos/pantallas-led.astro) y por eso vive fuera de data/landings/, que es lo que
 * genera [slug].astro; el menú y el catálogo la siguen listando desde acá.
 */
export const landings: Landing[] = [
  ...Object.values(import.meta.glob<{ default: Landing }>('../data/landings/*.ts', { eager: true })).map(m => m.default),
  pantallasLed,
].sort((a, b) => (a.slug < b.slug ? -1 : 1));
