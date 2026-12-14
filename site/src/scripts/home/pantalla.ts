/**
 * Pantalla modular en 3D del prototipo Continuo. Seis gabinetes muestran una señal continua; con el
 * scroll cinco se apartan y el sexto viaja hasta Productos, donde se mece de frente. Tocar o arrastrar
 * gira el panel; al subir se reconstruye la pantalla. Todo el movimiento sale de pose(progress).
 */
type Tile = { el: HTMLElement; x: number; y: number; face: CanvasRenderingContext2D };
type Rotation = { angle: number; target: number; dragging: boolean; turn: () => void };
type Drag = { start: number; id: number; angle: number; width: number; timer?: number; held?: boolean };
type Layout = {
  mobile: boolean; width: number; height: number; lead: number; travel: number;
  x: number; y: number; zoom: number; perspective: number; emphasis: number; depth: number;
};

export function iniciarPantalla(): void {
  const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const stage = $('.stage');
  const carrier = $('.flight');
  const camera = $('.camera');
  const wall = $('.wall');
  const shadow = $('.shadow');
  const tools = $('.tools');
  const dock = $('.dock');
  const join = $<HTMLButtonElement>('#join');
  const sample = $('.sample');
  const chapter = $('.catalog');
  const wallLabel = stage.getAttribute('aria-label')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (t: number) => Math.max(0, Math.min(1, t));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  function ease(from: number, to: number, value: number) {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  }

  // Los seis frentes comparten una señal continua. El detalle reutiliza el mismo gabinete.
  const surface = document.createElement('canvas');
  surface.width = 720;
  surface.height = 480;
  const ctx = surface.getContext('2d', { alpha:false });
  // Sin canvas queda la misma imagen que ve quien navega sin JavaScript.
  if (!ctx) {
    wall.insertAdjacentHTML('beforeend', wall.querySelector('noscript')!.textContent!);
    return;
  }
  ctx.scale(.75, .75);
  function tile(parent: HTMLElement, x: number, y: number): Tile {
    const el = $<HTMLTemplateElement>('#tile').content.firstElementChild!.cloneNode(true) as HTMLElement;
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--x', String(x));
    el.style.setProperty('--y', String(y));
    const canvas = el.querySelector('canvas')!;
    canvas.width = canvas.height = 240;
    parent.append(el);
    return { el, x, y, face:canvas.getContext('2d', { alpha:false })! };
  }
  const tiles: Tile[] = [];
  for (const y of [-.5, .5]) {
    for (const x of [-1, 0, 1]) tiles.push(tile(wall, x, y));
  }
  const hero = tiles.at(-1)!;
  const detail = tile(sample, 0, 0);
  sample.hidden = tools.hidden = false;

  // Dibuja la señal del instante t en surface; show() la copia a los frentes. Función flecha: conserva el
  // ctx ya comprobado.
  const paint = (t: number) => {
    const a = Math.sin(t);
    const b = Math.cos(t * .83);
    const c = Math.sin(t * .62 + 1.1);
    ctx.fillStyle = '#10060a';
    ctx.fillRect(0, 0, 960, 640);
    const waves = [
      [-40, 390 + 140 * a, 300, -480 + 50 * b, 190, 700, 300, .65],
      [140 + 50 * c, 930, -370 + 100 * b, 190, 360, -220, 310, .88],
      [580 - 110 * a, -120 + 200 * b, 930 + 60 * c, -80 + 80 * b, 610, -450, 500, 1],
      [710 + 70 * c, 20 - 200 * a, 1140, 150 + 170 * a, 430, -200, 440, .65],
    ];
    ctx.globalCompositeOperation = 'lighter';
    for (const [start, y1, y2, end, width, twist, spread, power] of waves) {
      for (let i = 0; i < 60; i++) {
        const f = i / 60;
        const intensity = power * (.84 + .16 * Math.cos(i * 3.76)) * (.35 + .65 * Math.sin(f * Math.PI));
        const core = Math.exp(-Math.pow((f - .4 - .1 * a) * 7, 2));
        ctx.lineWidth = i % 9 ? 9.2 : 3.8;
        ctx.strokeStyle = 'rgb(' + Math.round(intensity * (70 + 165 * core)) + ',' +
          Math.round(intensity * (3 + 40 * core ** 3)) + ',' + Math.round(intensity * (7 + 23 * core ** 4)) + ')';
        ctx.beginPath();
        ctx.moveTo(-8, start + width * (f - .5));
        ctx.bezierCurveTo(340 + 70 * a, y1 + twist * f, 640 + f * 160, y2 + f * spread, 968, end + (f - .5) * width);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };
  // Cada gabinete copia su parte de la señal y el que viaja se acerca con el scroll. Con la animación en
  // pausa la señal queda quieta, pero el acercamiento sigue al scroll.
  let shownZoom = -1;
  function show(closeUp: number, withDetail: boolean) {
    shownZoom = closeUp;
    if (!arrived) {
      for (const tile of tiles) {
        if (tile !== hero && closeUp === 1) continue;
        const zoom = tile === hero ? closeUp : 0;
        const x = mix((tile.x + 1) * 240, 120, zoom);
        const y = mix((tile.y + .5) * 240, 0, zoom);
        const size = 240 * (1 + zoom);
        tile.face.drawImage(surface, x, y, size, size, 0, 0, 240, 240);
      }
    }
    if (withDetail) detail.face.drawImage(surface, 120, 0, 480, 480, 0, 0, 240, 240);
  }

  const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let paused = motion.matches || saveData;
  let spread = false;
  // El aviso acompaña cada cambio, venga de la persona, del sistema o del presupuesto de cuadros.
  function setPaused(next: boolean) {
    paused = next;
    $('#view').textContent = paused ? 'Animación en pausa' : 'Animación en movimiento';
    wake();
  }
  // Quien pausa o reanuda a mano decide: el presupuesto de cuadros deja de intervenir.
  let budget = true;
  function toggleMotion() {
    budget = false;
    setPaused(!paused);
  }
  function separate() {
    spread = !spread;
    $('#join span').textContent = spread ? 'Unir paneles' : 'Separar';
    $('#view').textContent = spread ? 'Paneles separados' : 'Paneles unidos';
    wake();
  }
  join.onclick = separate;
  function rotation(control: HTMLElement, tap?: () => void): Rotation {
    const state: Rotation = { angle:0, target:0, dragging:false, turn:() => {} };
    let drag: Drag | null = null;
    function rotate(value: number) {
      state.target = value;
      if (motion.matches || state.dragging) state.angle = value;
      const angle = ((Math.round(value) % 360) + 360) % 360;
      control.setAttribute('aria-valuenow', String(angle));
      control.setAttribute('aria-valuetext', angle === 0 ? 'Frente' : angle === 180 ? 'Dorso' : angle + '°');
      wake();
    }
    state.turn = () => rotate(Math.round(state.target / 180) * 180 + 180);
    const activate = tap || state.turn;
    control.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      const next: Drag = { start:e.clientX, id:e.pointerId, angle:state.angle, width:control.clientWidth };
      // 800 ms: apoyar el dedo antes de deslizar no llega a pausar.
      next.timer = window.setTimeout(() => { next.held = true; toggleMotion(); }, 800);
      drag = next;
      control.setPointerCapture(e.pointerId);
    };
    control.onpointermove = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const delta = e.clientX - drag.start;
      if (!state.dragging && Math.abs(delta) < 5) return;
      clearTimeout(drag.timer);
      state.dragging = true;
      rotate(drag.angle + delta / drag.width * 310);
    };
    control.onpointerup = control.onlostpointercapture = control.onpointercancel = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      clearTimeout(drag.timer);
      if (state.dragging) {
        state.dragging = false;
        rotate(Math.round(state.target / 180) * 180);
      } else if (!drag.held && e.type === 'pointerup') activate();
      drag = null;
    };
    control.onkeydown = e => {
      // Cmd/Ctrl+P, Alt+← y Cmd+← son del navegador.
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const steps: Record<string, number> = { ArrowUp:15, ArrowRight:15, ArrowLeft:-15, ArrowDown:-15 };
      if (e.key in steps) rotate(state.target + steps[e.key]);
      else if (e.key === 'Home' || e.key === 'End') rotate(e.key === 'Home' ? 0 : 180);
      else if (e.key === 'Enter' || e.key === ' ') activate();
      else if (e.key.toLowerCase() === 'p') toggleMotion();
      else return;
      e.preventDefault();
    };
    return state;
  }

  const screen = rotation(stage, () => solo ? screen.turn() : separate());
  const model = rotation(sample);
  $<HTMLButtonElement>('#turn').onclick = screen.turn;
  const cabinet = detail.el.querySelector<HTMLElement>('.cabinet')!;
  const intro = $('.intro');
  let layout: Layout, time = saveData ? 2 : 0, lastFrame = 0, frame = 0;
  let inView = true, sampleVisible = false, arrived = false, ready = false, solo = false, toolsHidden = false;
  let progress = 0, gap = 0, mouseX = 0, mouseY = 0, pan = 0, tilt = 0, slow = 0;
  // Al girar el teléfono, la sección que estaba arriba vuelve arriba. Los motores mueven el scroll al girar
  // (Chrome lo ancla, WebKit a veces lo lleva a otra sección), así que vale el último scroll registrado con
  // el diseño anterior, o el actual si ese no llegó a registrarse. La portada no se realinea.
  const sections = [...document.querySelectorAll<HTMLElement>('main section:not(.intro)')];
  let tops: number[] = [], lastY = scrollY, realign: HTMLElement | undefined;
  // Con la foto ampliada abierta espera a que se cierre.
  function realignNow() {
    if (!realign || document.querySelector('dialog[open]')) return;
    realign.scrollIntoView({ behavior:'instant' });
    realign = undefined;
  }

  // Se leen las posiciones sólo cuando cambia el diseño. El scroll no recalcula geometría.
  function measure() {
    const previous = layout;
    const before = tops;
    tops = sections.map(section => section.getBoundingClientRect().top + scrollY);
    const start = stage.getBoundingClientRect();
    const end = sample.getBoundingClientRect();
    const catalog = chapter.getBoundingClientRect().top + scrollY;
    const mobile = end.width > 0;
    const zoom = mobile ? detail.el.offsetWidth / hero.el.offsetWidth : 1.92;
    layout = {
      mobile, width:innerWidth, height:innerHeight,
      lead:mobile ? Math.max(0, tools.getBoundingClientRect().bottom + scrollY - dock.getBoundingClientRect().top + 12) : 0,
      travel:Math.max(1, mobile ? Math.min(catalog * .82, catalog - end.height * .46) : catalog),
      x:mobile ? end.left + end.width / 2 - start.left - start.width / 2 : 0,
      y:mobile ? end.top + end.height / 2 - start.top - start.height / 2 : 0,
      zoom, perspective:mobile ? parseFloat(getComputedStyle(sample).perspective) / zoom : start.width,
      emphasis:innerWidth < 310 ? .14 : .5,
      depth:start.width * 1.74
    };
    if (previous && innerWidth !== previous.width &&
        (innerWidth > innerHeight) !== (previous.width > previous.height) && matchMedia('(pointer:coarse)').matches) {
      const near = (y: number) => sections.find((_, i) => Math.abs(y - before[i]) < 64);
      realign = near(lastY) ?? near(scrollY);
      realignNow();
    }
    wake();
  }

  function pose(p: number) {
    const { mobile, x, y, zoom } = layout;
    const lift = ease(.32, .6, p);
    const focus = ease(.39, .83, p);
    const flight = ease(.20, .9, p);
    const orbit = Math.sin(Math.PI * ease(0, .78, p));
    const drift = (1 - lift) * (motion.matches ? 0 : 1);
    const idle = Math.sin(time * .87 - .4);
    const opening = (1 - ease(0, 1.65, time)) * drift;
    const space = Math.max(gap, opening);
    const reveal = Math.sin(Math.PI * ease(.36, .79, p));
    // El módulo conserva la misma orientación al pasar de la pantalla a la lista de productos.
    const sway = motion.matches ? 0 : Math.sin(time * .92);
    const detailYaw = -5 + 22 * sway;
    const detailPitch = -5 + (motion.matches ? 0 : 3 * Math.cos(time * .78));
    const detailRoll = -2 + 2 * sway;
    const yaw = mix(-22 - 13 * opening + (idle * 23 + pan * 11) * drift + 57 * orbit, detailYaw, focus) - 32 * reveal;
    const pitch = mix(-8 + 12 * opening + (Math.sin(time * 1.16) * 7 - tilt * 7) * drift + 20 * orbit, detailPitch, focus);
    const roll = mix(-5 - 3 * opening + Math.sin(time * .9) * 3 * drift + 10 * orbit, detailRoll, focus);
    const scale = mix(1 - .105 * space - .2 * orbit, zoom, focus) + reveal * layout.emphasis;
    const dx = x * ease(.36, .73, p);
    const dy = y * flight;
    const perspective = mix(layout.depth, layout.perspective, focus);
    const bob = drift * Math.sin(time * 1.39) * 1.8;
    carrier.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) translateY(' + bob + 'cqw) scale(' + scale + ')';
    carrier.style.perspective = perspective + 'px';
    camera.style.transform = orientation(pitch, yaw, roll);
    if (mobile) detail.el.style.transform = orientation(detailPitch, detailYaw, detailRoll);
    shadow.style.transform = 'scale(' + (1 - .45 * orbit - .25 * focus - bob * .025) + ',.7)';
    shadow.style.opacity = String((mobile ? 1 - ease(.14, .37, p) : 1 - orbit * .7) * .23);
    // El dorso queda disponible al girar el panel manualmente.
    const delta = ((model.angle - screen.angle + 180) % 360 + 360) % 360 - 180;
    const swivel = screen.angle + (mobile ? delta * ease(.5, .82, p) : 0);
    wall.classList.toggle('flipped', Math.cos((swivel + yaw) * Math.PI / 180) < 0);
    sample.classList.toggle('flipped', Math.cos((model.angle + detailYaw) * Math.PI / 180) < 0);
    wall.style.transform = 'rotateY(' + swivel + 'deg)';
    for (const tile of tiles) {
      const { el, x, y } = tile;
      // Se repliegan por diagonales mientras el último módulo viaja al catálogo.
      const delay = (x + y + 1.5) * .044;
      const entry = (1 - ease(delay * 4, 1.05 + delay * 4, time)) * drift;
      const leave = tile === hero ? 0 : ease(.16 + delay, .42 + delay, p);
      const offset = mix(space * 16 + orbit * 22 - .36, -100, tile === hero ? lift : 0);
      const depth = (x - y) * (orbit * 3 + space * 2) * (1 - lift) - leave * 46 + entry * (y * 6 - x * 3);
      el.style.opacity = String(1 - ease(.15, .86, leave));
      el.style.transform = 'translate3d(' + (x * (offset + leave * 32)) + '%,' + (y * offset - leave * 55) +
        '%,' + depth + 'cqw) rotateY(' + (-65 * leave + entry * (x - y) * 11) + 'deg) rotateX(' + (24 * leave - entry * y * 19) + 'deg)';
    }
    // Cada estado se enciende en su umbral y se apaga .04 antes (unos 24 px en el teléfono): el vaivén de
    // pocos píxeles de un trackpad o del dedo no lo hace titilar.
    const past = (on: boolean, edge: number) => p > edge - (on ? .04 : 0);
    const nextSolo = past(solo, .5);
    if (solo !== nextSolo) {
      solo = nextSolo;
      stage.setAttribute('aria-label', solo ? sample.getAttribute('aria-label')! : wallLabel);
    }
    ready = mobile && (motion.matches || past(ready, .9));
    arrived = ready && !motion.matches;
    stage.classList.toggle('arrived', arrived);
    sample.classList.toggle('ready', ready);
    // Un control enfocado no se oculta con el scroll: el foco caería al body.
    const focused = document.activeElement;
    const keep = focused === stage || tools.contains(focused);
    toolsHidden = mobile && !keep && past(toolsHidden, .28);
    tools.style.opacity = String(mobile && !keep ? 1 - ease(.10, .28, p) : 1);
    tools.style.visibility = toolsHidden ? 'hidden' : '';
    if (stage.inert !== toolsHidden) stage.inert = toolsHidden;
    // En escritorio Separar se oculta sin dejar su lugar: Girar no se corre.
    join.style.visibility = !mobile && solo && focused !== join ? 'hidden' : '';
  }

  function orientation(pitch: number, yaw: number, roll: number) {
    return 'rotateX(' + pitch + 'deg) rotateY(' + yaw + 'deg) rotateZ(' + roll + 'deg)';
  }
  function wake() {
    if (frame || document.hidden || document.querySelector('dialog[open]')) return;
    frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = Math.min(50, Math.max(0, now - lastFrame));
    lastFrame = now;
    const damp = (a: number, b: number, ms: number) => motion.matches || Math.abs(a - b) < .001 ? b : mix(a, b, 1 - Math.exp(-dt / ms));
    const target = motion.matches ? 0 : clamp((scrollY - layout.lead) / Math.max(1, layout.travel - layout.lead));
    progress = Math.abs(target - progress) > .65 ? target : damp(progress, target, 72);
    gap = damp(gap, +spread, 125);
    pan = damp(pan, mouseX, 160);
    tilt = damp(tilt, mouseY, 160);
    for (const turn of [screen, model]) {
      turn.angle = damp(turn.angle, turn.target, 142);
      // Al asentarse, el ángulo vuelve a 0–360: Inicio después de varias vueltas no las desanda.
      if (!turn.dragging && turn.angle === turn.target) turn.angle = turn.target = (turn.target % 360 + 360) % 360;
    }
    if (!paused) time += dt / 1000;
    pose(progress);
    cabinet.style.transform = 'rotateY(' + model.angle + 'deg)';
    const active = !paused && ((inView && !arrived && (progress < 1 || !wall.classList.contains('flipped'))) ||
      (sampleVisible && !sample.classList.contains('flipped')));
    const closeUp = ease(.46, .78, progress);
    if (active) {
      const start = performance.now();
      paint(time * .9);
      show(closeUp, sampleVisible);
      // Sin GPU y con una CPU lenta, dibujar la señal tarda decenas de ms y traba la página. Tras 8
      // cuadros seguidos de más de 12 ms queda quieta en el último; el scroll, Girar y la tecla P siguen.
      slow = performance.now() - start > 12 ? slow + 1 : 0;
      if (budget && slow >= 8) {
        budget = false;
        setPaused(true);
      }
    } else if (closeUp !== shownZoom) show(closeUp, false);
    if (active || progress !== target || gap !== +spread || screen.angle !== screen.target || model.angle !== model.target) wake();
  }
  stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const box = stage.getBoundingClientRect();
    mouseX = 2 * (e.clientX - box.left) / box.width - 1;
    mouseY = 2 * (e.clientY - box.top) / box.height - 1;
  });
  stage.addEventListener('pointerleave', () => { mouseX = mouseY = 0; });
  motion.addEventListener('change', () => setPaused(motion.matches));
  // Al salir el foco, pose() vuelve a ocultar lo que el scroll ya pasó.
  $('.scene').addEventListener('focusout', wake);
  function syncMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    wake();
  }
  document.addEventListener('visibilitychange', syncMotion);
  document.querySelectorAll('dialog').forEach(dialog => {
    new MutationObserver(() => {
      if (!dialog.open) realignNow();
      syncMotion();
    }).observe(dialog, { attributes:true, attributeFilter:['open'] });
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    wake();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    sampleVisible = entry.isIntersecting;
    wake();
  }).observe(sample);
  paint(0);
  show(0, true);
  measure();
  const resize = new ResizeObserver(measure);
  for (const part of [intro, stage, sample, chapter, dock]) resize.observe(part);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', () => {
    // Un scroll con el diseño viejo todavía medido es el que mueve el motor al girar: no cuenta.
    if (innerWidth === layout.width) lastY = scrollY;
    wake();
  }, { passive:true });
}
