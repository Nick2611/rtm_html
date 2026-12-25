/**
 * Video de la portada (components/landings/Hero.astro). La imagen es la que se ve primero y la que mide el LCP: el
 * video se pide recién cuando la página terminó de cargar, aparece encima cuando ya está andando y se detiene fuera
 * de la pantalla. Con prefers-reduced-motion o con ahorro de datos no se pide.
 */
export function iniciarPortada() {
  const video = document.querySelector<HTMLVideoElement>('.portada video');
  const image = document.querySelector<HTMLImageElement>('.portada img');
  if (!video || !image) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia(video.dataset.media!);
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;

  let ready = false, visible = false;
  const source = () => (phone.matches ? video.dataset.alta : video.dataset.ancha);
  function update() {
    const src = source();
    if (!ready || !visible || !src || reduce.matches) {
      video!.pause();
      // Sin video para este ancho, o con movimiento reducido, queda la imagen.
      if (!src || reduce.matches) video!.classList.remove('is-on');
      return;
    }
    if (video!.getAttribute('src') !== src) { video!.classList.remove('is-on'); video!.src = src; }
    video!.play().catch(() => {}); // el navegador puede no permitirlo (modo de bajo consumo): queda la imagen
  }
  video.addEventListener('playing', () => video.classList.add('is-on'));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(video);
  for (const query of [phone, reduce]) query.addEventListener('change', update);

  const start = () => image.decode().catch(() => {}).then(() => requestAnimationFrame(() => { ready = true; update(); }));
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
