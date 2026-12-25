/**
 * Lo elegido en un control, en el hash (#espacio=local): el enlace se puede compartir y la elección sigue al
 * recargar. location.search queda como llegó, porque lo leen Google Ads y la medición.
 */
/** El valor guardado, si hay. Quien llega por un enlace compartido va a `seccion`; al recargar, la página no se mueve. */
export function leerHash(clave: string, seccion?: Element): string | null {
  const valor = new URLSearchParams(location.hash.slice(1)).get(clave);
  const [entrada] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (valor && entrada?.type === 'navigate') seccion?.scrollIntoView({ behavior: 'instant' });
  return valor;
}
export const escribirHash = (clave: string, valor: string) =>
  history.replaceState(history.state, '', `#${new URLSearchParams({ [clave]: valor })}`);
