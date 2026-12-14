/**
 * Cambia el destino de un enlace wa.me que ya pudo haberse tocado. conversion-tracking.js guarda el
 * texto original en data-rtm-wa-base-text al primer clic y lo reusa en los siguientes: sin borrarlo,
 * el enlace seguiría mandando el mensaje anterior.
 */
export function setWhatsApp(anchor: HTMLAnchorElement, href: string) {
  anchor.href = href;
  delete anchor.dataset.rtmWaBaseText;
}
