/** Diálogos modales de la página (ficha y videos): abren desde un botón y le devuelven el foco. */
export function showFrom(dialog: HTMLDialogElement, source: HTMLElement) {
  dialog.showModal();
  dialog.addEventListener('close', () => source.focus({ preventScroll: true }), { once: true });
}

/** Cierra con su botón [data-close] o con un toque en el fondo. */
export function closable(dialog: HTMLDialogElement) {
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
}
