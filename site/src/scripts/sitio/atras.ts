/**
 * Una capa que tapa la página (el menú del teléfono, la foto ampliada) suma una entrada al historial, así el
 * botón Atrás la cierra en vez de sacar de la página. La URL no cambia. Quien la usa llama a abierta() al
 * abrir y a cerrada() después de cerrar por otro medio (Escape, la cruz, un toque afuera).
 */
export function conAtras(nombre: string, cerrar: () => void) {
  const encima = () => history.state?.capa === nombre;
  addEventListener('popstate', () => {
    if (encima()) return;
    // Safari acomoda el desplazamiento después de este evento: el modo automático vuelve recién entonces.
    setTimeout(() => { if (!history.state?.capa) history.scrollRestoration = 'auto'; }, 100);
    cerrar();
  });
  // Al volver a la página desde la siguiente, el navegador puede restaurarla con la capa abierta.
  addEventListener('pageshow', event => { if (event.persisted) cerrar(); });
  return {
    encima,
    abierta() {
      if (encima()) return;
      // La página de abajo no se mueve. Sin esto el navegador la lleva a donde estaba al abrir, y si en el medio
      // se giró el teléfono, ese lugar es otra sección.
      history.scrollRestoration = 'manual';
      history.pushState({ ...history.state, capa: nombre }, '');
    },
    cerrada() { if (encima()) history.back(); },
  };
}

/**
 * Anota a qué altura de la pantalla está `el` y devuelve cómo dejarlo ahí otra vez. Con una foto abierta, girar
 * el teléfono corre la página de abajo, y al cerrar aparecía otra sección.
 */
export function anotarLugar(el: Element) {
  const lugar = el.getBoundingClientRect().top / innerHeight;
  return () => scrollBy({ top: el.getBoundingClientRect().top - lugar * innerHeight, behavior: 'instant' });
}
