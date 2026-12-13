/**
 * Pantalla de seis paneles que gira: una máquina de estados con un solo dueño del ángulo.
 *
 *   rest ──pointerdown──▶ drag ──pointerup/cancel──▶ settle ──llega──▶ rest
 *     └──── Girar / teclado ────────────────────────▶ settle
 *   settle ──pointerdown──▶ drag   (el giro se interrumpe donde se ve, sin saltos)
 *   rest ──toque sin arrastre──▶ une o separa los paneles
 *
 * El ángulo no tiene límites: 0 es el frente y cada múltiplo de 180 es una cara. Arrastrar a la
 * derecha lo aumenta. Al soltar, la velocidad proyectada elige la cara (nunca queda de canto) y un
 * resorte con esa velocidad la lleva hasta ahí. El culling lo hace backface-visibility en CSS.
 *
 * Encima del ángulo va un vaivén suave (`hint`) que avisa que la pantalla gira, sin cambiar de cara.
 * Corre en reposo y a la vista. Al arrastrar, girar o usar las flechas se suma al ángulo (lo que se
 * ve no salta) y vuelve a arrancar unos segundos después de quedar quieta.
 */
type Mode = 'rest' | 'drag' | 'settle';

const OFFSET = 31;                         // en reposo la pantalla se ve girada 31° a la izquierda
const DEG_PER_STAGE = 270;                 // arrastrar todo el ancho del escenario gira 270°
const SLOP = 4;                            // px antes de empezar a girar
const SAMPLE_MS = 80;                      // ventana para medir la velocidad al soltar
const PROJECTION = 0.99 / (1 - 0.99) / 1000; // desaceleración de Apple (0.99 por ms): v · 0.099 s
const RESPONSE = 0.5, DAMPING = 0.86;      // resorte: respuesta en segundos y amortiguamiento
const K = (2 * Math.PI / RESPONSE) ** 2, C = 4 * Math.PI * DAMPING / RESPONSE;
const SWAY_AMP = 12, SWAY_PERIOD = 7, SWAY_RAMP = 1.5; // vaivén: grados, segundos por ida y vuelta, segundos hasta la amplitud plena
const SWAY_IDLE = 3000;                    // ms quieta antes de volver al vaivén

const KEY_STEP: Record<string, number> = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 45, PageDown: -45 };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const nearest = (a: number, period: number, phase = 0) => Math.round((a - phase) / period) * period + phase;
const normal = (a: number) => ((Math.round(a) % 360) + 360) % 360;
const label = (n: number) => (n === 0 ? 'Frente' : n === 180 ? 'Parte posterior' : `${n} grados`);

export function iniciarPared(stage: HTMLElement) {
  const rotor = stage.querySelector<HTMLElement>('.rotor')!;
  const viewState = document.getElementById('view-state')!;
  const separate = document.getElementById('separate')!;
  const turn = document.getElementById('turn-btn')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let angle = 0, velocity = 0, mode: Mode = 'rest';
  let target = 0, speak = false, frame = 0, last = 0;
  let hint = 0, swayT = 0, swayFrame = 0, swayLast = 0, swayTimer = 0, visible = false;
  let grab: { id: number; x0: number; angle0: number; width: number; moved: boolean; fromRest: boolean; samples: [number, number][] } | null = null;

  function render() {
    rotor.style.setProperty('--ry', `${angle + hint - OFFSET}deg`);
    const n = normal(angle);
    if (stage.getAttribute('aria-valuenow') !== String(n)) {
      stage.setAttribute('aria-valuenow', String(n));
      stage.setAttribute('aria-valuetext', label(n));
    }
  }
  function announce() {
    const n = normal(angle);
    const scene = n === 0 ? ' Se ve una montaña.' : n === 180 ? ' Se ven las conexiones y los gabinetes.' : '';
    viewState.textContent = `${label(n)}. Seis paneles ${stage.classList.contains('expanded') ? 'separados.' : 'unidos.'}${scene}`;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function arrive() {
    stop();
    mode = 'rest';
    velocity = 0;
    angle = target = ((target % 360) + 360) % 360; // misma vista, números chicos
    render();
    if (speak) announce();
    speak = false;
    clearTimeout(swayTimer);
    swayTimer = window.setTimeout(playSway, SWAY_IDLE);
  }
  function step(now: number) {
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) {
      velocity += (-K * (angle - target) - C * velocity) * h;
      angle += velocity * h;
    }
    if (Math.abs(angle - target) < 0.05 && Math.abs(velocity) < 1) return arrive();
    render();
    frame = requestAnimationFrame(step);
  }
  /** Lleva el ángulo a `to` con el resorte, desde el ángulo y la velocidad actuales. */
  function settle(to: number, { announce: say = false } = {}) {
    target = to;
    speak = say;
    if (reduce.matches) return arrive();
    mode = 'settle';
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  function sway(now: number) {
    swayT += Math.min(1 / 30, (now - swayLast) / 1000);
    swayLast = now;
    hint = SWAY_AMP * Math.min(1, swayT / SWAY_RAMP) * Math.sin(2 * Math.PI * swayT / SWAY_PERIOD);
    render();
    swayFrame = requestAnimationFrame(sway);
  }
  function playSway() {
    if (swayFrame || !visible || mode !== 'rest' || reduce.matches) return;
    swayLast = performance.now();
    swayFrame = requestAnimationFrame(sway);
  }
  function pauseSway() {
    cancelAnimationFrame(swayFrame);
    swayFrame = 0;
  }
  /** El usuario toma el control: el vaivén queda sumado al ángulo (lo que se ve no salta) y se reinicia. */
  function absorbSway() {
    clearTimeout(swayTimer);
    pauseSway();
    angle += hint;
    hint = swayT = 0;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) playSway(); else pauseSway();
  }).observe(stage);

  function toggleJoin() {
    const expanded = stage.classList.toggle('expanded');
    separate.querySelector('span')!.textContent = expanded ? 'Unir paneles' : 'Separar';
    announce();
  }

  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    const fromRest = mode === 'rest';
    stop();
    mode = 'drag';
    velocity = 0;
    speak = false;
    grab = { id: e.pointerId, x0: e.clientX, angle0: angle, width: stage.clientWidth, moved: false, fromRest, samples: [[e.timeStamp, angle]] };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.x0;
    if (!grab.moved) {
      if (Math.abs(dx) < SLOP) return;
      grab.moved = true;
      stage.classList.add('dragging');
      absorbSway();
      grab.angle0 = angle;
    }
    angle = grab.angle0 + dx * DEG_PER_STAGE / grab.width;
    grab.samples.push([e.timeStamp, angle]);
    while (grab.samples.length > 2 && e.timeStamp - grab.samples[0][0] > SAMPLE_MS) grab.samples.shift();
    render();
  });
  function release(e: PointerEvent) {
    if (!grab || e.pointerId !== grab.id) return;
    const { samples, moved, fromRest } = grab;
    grab = null;
    stage.classList.remove('dragging');
    // Un toque sobre la pantalla quieta une o separa los paneles. Un toque durante un giro solo lo frena.
    if (!moved && fromRest && e.type === 'pointerup') {
      mode = 'rest';
      playSway();
      return toggleJoin();
    }
    const recent = samples.filter(([t]) => e.timeStamp - t <= SAMPLE_MS);
    const [t0, a0] = recent[0] ?? [0, angle], [t1, a1] = recent.at(-1) ?? [0, angle];
    velocity = t1 > t0 ? (a1 - a0) / ((t1 - t0) / 1000) : 0;
    const home = nearest(angle, 180);
    settle(clamp(nearest(angle + velocity * PROJECTION, 180), home - 180, home + 180));
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);

  // Girar sigue siempre para el mismo lado: la cara siguiente a la más cercana.
  turn.addEventListener('click', () => {
    absorbSway();
    settle(nearest(angle, 180) + 180, { announce: true });
  });

  stage.addEventListener('keydown', e => {
    if (e.key in KEY_STEP || e.key === 'Home' || e.key === 'End') absorbSway();
    const from = mode === 'settle' ? target : angle;
    const to = e.key in KEY_STEP ? from + KEY_STEP[e.key]
      : e.key === 'Home' ? nearest(from, 360)
      : e.key === 'End' ? nearest(from, 360, 180)
      : null;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      return toggleJoin();
    }
    if (to === null) return;
    e.preventDefault();
    settle(to, { announce: true });
  });

  separate.addEventListener('click', toggleJoin);

  render();
}
