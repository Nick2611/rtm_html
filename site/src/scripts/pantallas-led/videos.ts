import { closable, showFrom } from './dialogo';

/** "Ver videos": cuatro clips sin sonido de los equipos, con su descripción para quien no los ve. */
export function iniciarVideos(opener: HTMLElement, dialog: HTMLDialogElement) {
  const video = dialog.querySelector('video')!;
  const description = dialog.querySelector<HTMLElement>('[data-video-desc]')!;
  const clips = [...dialog.querySelectorAll<HTMLButtonElement>('[data-src]')];

  function play(i: number) {
    clips.forEach((b, k) => b.setAttribute('aria-pressed', String(i === k)));
    video.src = clips[i].dataset.src!;
    video.setAttribute('aria-label', `Video sin sonido. ${clips[i].textContent}`);
    description.textContent = clips[i].dataset.desc!;
    video.play().catch(() => {});
  }
  clips.forEach((b, i) => b.addEventListener('click', () => play(i)));
  opener.addEventListener('click', () => {
    showFrom(dialog, opener);
    play(0);
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  closable(dialog);
}
