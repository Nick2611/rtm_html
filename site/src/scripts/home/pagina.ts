/** Dos detalles de la home que no son de la pantalla 3D ni de las piezas compartidas. */
export function iniciarPagina(): void {
  // Una foto que no carga pasa a un píxel transparente: sin ícono roto ni el alt sobre un bloque vacío.
  // El alt sigue para los lectores de pantalla.
  const blank = (image: HTMLImageElement) => {
    if (image.src.startsWith('data:')) return;
    image.srcset = '';
    image.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  };
  document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement) blank(e.target); }, true);
  for (const image of document.images) if (image.complete && !image.naturalWidth && image.currentSrc) blank(image);
}
