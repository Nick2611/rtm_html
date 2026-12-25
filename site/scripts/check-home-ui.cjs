// Una prueba por cada hallazgo del break-ui de la home que se corrigió (coreografía, teclado, entorno).
// La corre check-continuo.cjs en cada motor; también sola, contra cualquier build:
//   DIST=<dist> SOLO=hallazgos node site/scripts/check-continuo.cjs
// Cada prueba abre su propia página, corta toda solicitud externa y devuelve la lista de fallos.
const { chromium } = require('playwright');

const frames = (page, n = 2) => page.evaluate(n => new Promise(done => {
  let i = 0;
  const tick = () => ++i >= n ? done() : requestAnimationFrame(tick);
  requestAnimationFrame(tick);
}), n);
const go = (page, selector) => page.locator(selector).evaluate(el => el.scrollIntoView({ behavior:'instant' }));
const scrollToY = (page, y) => page.evaluate(y => scrollTo({ top:y, behavior:'instant' }), y);
const catalogTop = page => page.evaluate(() => Math.round(document.querySelector('#productos').getBoundingClientRect().top + scrollY));

async function open(browser, origin, path, options = {}) {
  const { width = 393, height = 852, touch = width < 1000, scheme = 'light', reduced = false, js = true,
    init, before, hash = '', block } = options;
  const context = await browser.newContext({
    viewport:{ width, height }, isMobile:touch && browser.browserType().name() !== 'firefox', hasTouch:touch,
    colorScheme:scheme, reducedMotion:reduced ? 'reduce' : 'no-preference', javaScriptEnabled:js
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on('pageerror', error => page.errors.push('Error en la página: ' + error.message));
  await page.route(url => url.origin !== origin || (block && block.test(url.pathname)), route => route.abort());
  if (init) await page.addInitScript(init);
  if (before) await before(page);
  await page.goto(origin + path + hash);
  if (js) await page.waitForSelector('.wall canvas, .wall .fallback', { state:'attached' }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  return page;
}

// Tamaño de letra por defecto del navegador en 24 px (sólo Chrome: Page.setFontSizes).
const bigFont = async page => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes:{ standard:24, fixed:20 } });
};

// Busca el scroll donde cambia un estado, sube y baja 3 px alrededor 20 veces y cuenta los cambios.
async function hysteresis(page, read) {
  // La pantalla sigue al scroll con velocidad limitada: se lee cuando ya llegó.
  const at = async y => { await scrollToY(page, y); await page.waitForTimeout(900); return read(); };
  let lo = 0, hi = await catalogTop(page);
  const first = await at(lo);
  if (await at(hi) === first) return { flips:0, lo, hi, same:true };
  while (hi - lo > 1) {
    const middle = Math.round((lo + hi) / 2);
    await at(lo);
    if (await at(middle) === first) lo = middle; else hi = middle;
  }
  await at(lo - 40);
  let flips = 0, previous = await read();
  for (let i = 0; i < 20; i++) {
    await scrollToY(page, i % 2 ? lo - 3 : hi + 3);
    await frames(page, 12);
    const value = await read();
    if (value !== previous) flips++;
    previous = value;
  }
  return { flips, lo, hi };
}

const checks = [
  ['C2 Tab por el carrusel muestra la foto enfocada entera', { width:1440, height:900 }, async (page, engine) => {
    const failures = [];
    await go(page, '#proyectos');
    await page.locator('.rail').focus();
    const links = await page.locator('.rail a').count();
    for (let i = 0; i < links; i++) {
      // WebKit sólo recorre enlaces con Alt+Tab, como Safari con su ajuste por defecto.
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
      const index = await page.evaluate(() => [...document.querySelectorAll('.rail a')].indexOf(document.activeElement));
      if (index !== i) { failures.push('El Tab no llegó a la foto ' + (i + 1)); break; }
      await page.waitForTimeout(900);
      const shown = await page.evaluate(i => {
        const rail = document.querySelector('.rail').getBoundingClientRect();
        const card = document.querySelectorAll('.rail li')[i].getBoundingClientRect();
        return (Math.min(rail.right, card.right) - Math.max(rail.left, card.left)) / card.width;
      }, i);
      if (shown < .98) failures.push('La foto ' + (i + 1) + ' enfocada queda visible al ' + Math.round(shown * 100) + ' %');
    }
    return failures;
  }],

  ['C3 Las anclas no quedan cortadas por la animación de entrada', { variants:[{ width:393, height:852 }, { width:1440, height:900 }] }, async page => {
    const failures = [];
    for (const hash of ['#productos', '#productos-title', '#proyectos', '#clientes', '#servicios', '#about', '#cotizar', '#contacto']) {
      await scrollToY(page, 0);
      await page.waitForTimeout(200);
      await page.evaluate(hash => { location.hash = hash; }, hash);
      await page.waitForFunction(() => new Promise(done => {
        const y = scrollY;
        setTimeout(() => done(Math.abs(scrollY - y) < 1), 250);
      }), null, { polling:300, timeout:6000 });
      await frames(page, 4);
      const offset = await page.evaluate(hash => {
        const el = document.querySelector(hash);
        if (getComputedStyle(el).position === 'sticky') return null;
        if (scrollY >= document.documentElement.scrollHeight - innerHeight - 1) return null;
        return Math.round(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop));
      }, hash);
      if (offset !== null && offset < -1) failures.push(hash + ' queda cortada ' + -offset + ' px arriba');
      await page.evaluate(() => history.replaceState(null, '', location.pathname));
    }
    return failures;
  }],

  ['C4 Los umbrales del recorrido no titilan y Girar no salta', { variants:[{ width:1440, height:900 }, { width:393, height:852 }] }, async page => {
    const failures = [];
    const desktop = await page.evaluate(() => innerWidth >= 1000);
    const reads = desktop
      ? { 'Separar': () => page.evaluate(() => document.querySelector('#join').checkVisibility({ visibilityProperty:true })) }
      : {
        'el panel de Productos': () => page.evaluate(() => getComputedStyle(document.querySelector('.sample .panel')).visibility),
        'la pantalla inerte': () => page.evaluate(() => document.querySelector('.stage').inert),
      };
    for (const [name, read] of Object.entries(reads)) {
      const { flips, lo, hi, same } = await hysteresis(page, read);
      if (same) { failures.push(name + ': no cambia en todo el recorrido'); continue; }
      if (flips > 1) failures.push(name + ' cambia ' + flips + ' veces en 20 vaivenes de 3 px alrededor de ' + lo + '/' + hi + ' px');
      if (desktop) {
        // Girar acompaña al panel cuando se corre a la derecha de la lista (transform en .tools). Lo que no
        // puede pasar es que se reacomode al ocultarse Separar: se compara su lugar dentro de .tools.
        const place = () => page.evaluate(() => document.querySelector('#turn').offsetLeft);
        await scrollToY(page, lo - 80); await page.waitForTimeout(900);
        const before = await place();
        await scrollToY(page, hi + 80); await page.waitForTimeout(900);
        const after = await place();
        if (Math.abs(before - after) > 1) failures.push('Girar salta ' + Math.round(after - before) + ' px al ocultarse Separar');
      }
    }
    return failures;
  }],

  ['C5 Con la animación en pausa el panel sigue el acercamiento del scroll', { width:393, height:852,
    init:() => Object.defineProperty(navigator, 'connection', { value:{ saveData:true } }) }, async page => {
    const failures = [];
    const face = () => page.evaluate(() => {
      const canvas = [...document.querySelectorAll('.wall .panel canvas')].at(-1);
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 97) sum = (sum * 31 + data[i]) % 1e9;
      return sum;
    });
    await page.waitForTimeout(400);
    const top = await face();
    await scrollToY(page, Math.round(.6 * await catalogTop(page)));
    await page.waitForTimeout(600);
    const near = await face();
    await page.waitForTimeout(400);
    if (near === top) failures.push('El panel en pausa viaja con su recorte de la pantalla, sin acercarse');
    if (await face() !== near) failures.push('La onda se mueve con la animación en pausa');
    return failures;
  }],

  ['C6 Al girar el teléfono vuelve a la sección que se estaba viendo', { variants:[
    { width:844, height:390, section:'#productos' }, { width:844, height:390, section:'#proyectos' },
    { width:844, height:390, section:'#clientes' }, { width:844, height:390, section:'#servicios' },
    { width:844, height:390, section:'#cotizar' }, { width:844, height:390, section:'#proyectos', lightbox:true },
    { width:390, height:844, section:'#proyectos', lightbox:true, vuelta:true }] },
  async (page, engine, options) => {
    await go(page, options.section);
    await page.waitForTimeout(400);
    const rail = () => page.locator('.rail').evaluate(el => el.getBoundingClientRect().top / innerHeight);
    const before = await rail();
    if (options.lightbox) {
      await page.locator('.rail a').first().evaluate(a => a.click());
      await page.waitForTimeout(300);
    }
    await page.setViewportSize({ width:options.height, height:options.width });
    await page.waitForTimeout(900);
    if (options.vuelta) {
      await page.setViewportSize({ width:options.width, height:options.height });
      await page.waitForTimeout(900);
    }
    if (options.lightbox) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);
      const now = await rail();
      return Math.abs(now - before) > .02 ? ['La fila de fotos estaba al ' + Math.round(before * 100) + ' % de la pantalla y tras girar y cerrar queda al ' + Math.round(now * 100) + ' %'] : [];
    }
    const top = await page.locator(options.section).evaluate(el => Math.round(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)));
    return Math.abs(top) > 2 ? [options.section + ' queda a ' + top + ' px del borde tras girar'] : [];
  }],

  ['C7 Los anillos de foco no quedan recortados', { variants:[{ width:393, height:852 }, { width:1440, height:900 }] }, async page => {
    const failures = [];
    await page.keyboard.press('Tab');
    for (const selector of ['.stage', '.sample', '.rail', '.rail a', '.clients', '#turn', '.line']) {
      const count = await page.locator(selector).count();
      for (let i = 0; i < Math.min(count, 2); i++) {
        const target = page.locator(selector).nth(i);
        if (!await target.isVisible()) continue;
        await target.evaluate(el => el.scrollIntoView({ block:'center', behavior:'instant' }));
        await target.focus();
        await frames(page, 3);
        const cut = await target.evaluate(link => {
          // En el carrusel el anillo va en la foto, no en el enlace que incluye la leyenda.
          const el = link.querySelector(':scope > .frame') ?? link;
          const style = getComputedStyle(el);
          if (!link.matches(':focus-visible') || style.outlineStyle === 'none') return 'sin anillo';
          const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
          const box = el.getBoundingClientRect();
          const outer = { left:box.left - ring, right:box.right + ring, top:box.top - ring, bottom:box.bottom + ring };
          for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
            const s = getComputedStyle(a);
            const clipX = s.overflowX !== 'visible', clipY = s.overflowY !== 'visible';
            if (!clipX && !clipY) continue;
            const r = a.getBoundingClientRect();
            const sides = [clipX && outer.left < r.left - .5 && 'izq.', clipX && outer.right > r.right + .5 && 'der.',
              clipY && outer.top < r.top - .5 && 'arriba', clipY && outer.bottom > r.bottom + .5 && 'abajo'].filter(Boolean);
            if (sides.length) return 'recortado por ' + (a.id || a.className || a.tagName) + ' (' + sides.join(', ') + ')';
          }
          return '';
        });
        if (cut) failures.push(selector + ' ' + cut);
      }
    }
    return failures;
  }],

  ['C8 Un control enfocado no desaparece con el scroll', { variants:[
    { width:393, height:852, control:'#turn', y:.5 }, { width:393, height:852, control:'.stage', y:.5 },
    { width:1440, height:900, control:'#join', y:.9 }] }, async (page, engine, options) => {
    const failures = [];
    await page.keyboard.press('Tab');
    await page.locator(options.control).focus();
    await scrollToY(page, Math.round(options.y * await catalogTop(page)));
    await page.waitForTimeout(500);
    const state = await page.locator(options.control).evaluate(el => ({
      focused:document.activeElement === el, active:document.activeElement.tagName,
      shown:el.checkVisibility({ visibilityProperty:true, opacityProperty:true }) && !el.closest('[inert]'),
    }));
    if (!state.focused) failures.push(options.control + ' pierde el foco al bajar (queda en ' + state.active + ')');
    else if (!state.shown) failures.push(options.control + ' enfocado queda invisible al bajar');
    // Al salir el foco, el control vuelve a ocultarse como antes.
    await page.locator('.line').first().focus();
    await scrollToY(page, Math.round(options.y * await catalogTop(page)));
    await page.waitForTimeout(500);
    if (await page.locator(options.control).evaluate(el => el.checkVisibility({ visibilityProperty:true, opacityProperty:true }) && !el.closest('[inert]')))
      failures.push(options.control + ' sigue visible sin foco');
    return failures;
  }],

  ['C9 El teclado llega al panel de Productos', { width:393, height:852 }, async page => {
    await page.keyboard.press('Tab');
    await page.locator('#turn').focus();
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => document.activeElement.className || document.activeElement.tagName);
    return active.includes('sample') ? [] : ['Tab desde Girar saltea el panel y va a ' + active];
  }],

  ['C10 Los atajos del navegador no quedan bloqueados', { width:393, height:852 }, async page => {
    const failures = [];
    await go(page, '#productos');
    await page.waitForTimeout(600);
    for (const selector of ['.stage', '.sample', '.rail']) {
      for (const combo of [{ key:'p', metaKey:true }, { key:'p', ctrlKey:true }, { key:'ArrowLeft', altKey:true }, { key:'ArrowLeft', metaKey:true }]) {
        const result = await page.locator(selector).evaluate((el, combo) => {
          const value = el.getAttribute('aria-valuenow');
          const status = document.querySelector('#view').textContent;
          const event = new KeyboardEvent('keydown', { ...combo, bubbles:true, cancelable:true });
          el.dispatchEvent(event);
          return { blocked:event.defaultPrevented, changed:el.getAttribute('aria-valuenow') !== value || document.querySelector('#view').textContent !== status };
        }, combo);
        const name = Object.keys(combo).filter(k => k !== 'key').map(k => k.replace('Key', '')).join('+') + '+' + combo.key;
        if (result.blocked || result.changed) failures.push(selector + ' se queda con ' + name);
      }
    }
    return failures;
  }],

  ['C11 Apoyar el dedo menos de 800 ms no pausa la animación', { width:393, height:852 }, async page => {
    const failures = [];
    const camera = () => page.locator('.camera').evaluate(el => getComputedStyle(el).transform);
    const box = await page.locator('.stage').boundingBox();
    for (const [hold, pause] of [[650, false], [950, true]]) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(hold);
      await page.mouse.up();
      const a = await camera();
      await page.waitForTimeout(200);
      const moving = await camera() !== a;
      if (moving === pause) failures.push('Apoyar ' + hold + ' ms ' + (pause ? 'no pausa' : 'pausa') + ' la animación');
      if (!moving) await page.locator('.stage').press('p');
    }
    return failures;
  }],

  ['C12 El aviso de pausa sigue al movimiento reducido del sistema', { width:393, height:852 }, async page => {
    const camera = () => page.locator('.camera').evaluate(el => getComputedStyle(el).transform);
    await page.locator('.stage').press('p');
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.waitForTimeout(150);
    await page.emulateMedia({ reducedMotion:'no-preference' });
    await page.waitForTimeout(150);
    const a = await camera();
    await page.waitForTimeout(220);
    const moving = await camera() !== a;
    const status = await page.locator('#view').textContent();
    return moving === /pausa/.test(status) ? ['El estado dice "' + status + '" y la pantalla ' + (moving ? 'se mueve' : 'está quieta')] : [];
  }],

  ['C13 Las vueltas de Girar no se acumulan', { width:1440, height:900 }, async page => {
    for (let i = 0; i < 8; i++) { await page.locator('#turn').click(); await page.waitForTimeout(60); }
    await page.waitForTimeout(2600);
    await page.locator('.stage').focus();
    await page.locator('.stage').press('Home');
    const flips = await page.evaluate(() => new Promise(done => {
      const wall = document.querySelector('.wall');
      let count = 0, last = wall.classList.contains('flipped'), n = 0;
      const tick = () => {
        const now = wall.classList.contains('flipped');
        if (now !== last) count++;
        last = now;
        if (++n < 90) requestAnimationFrame(tick); else done(count);
      };
      requestAnimationFrame(tick);
    }));
    return flips > 1 ? ['Inicio después de 8 giros da ' + flips + ' medias vueltas'] : [];
  }],

  ['C14 Abrir la foto no corre la página con barras de desplazamiento clásicas', { width:1440, height:900, engines:['chromium'],
    launch:{ ignoreDefaultArgs:['--hide-scrollbars'] } }, async page => {
    await go(page, '#proyectos');
    // Chrome informa clientWidth sin el canal reservado: se mide el diseño, el ancho del body y la flecha
    // de la derecha.
    const layout = () => page.evaluate(() => [document.body.getBoundingClientRect().width, document.querySelector('.next').getBoundingClientRect().x].map(Math.round));
    const before = await layout();
    await page.locator('.rail a').first().click();
    await page.waitForTimeout(400);
    const after = await layout();
    return before.join() !== after.join() ? ['El body pasa de ' + before[0] + ' a ' + after[0] + ' px y la flecha se corre ' + (after[1] - before[1]) + ' px al abrir la foto'] : [];
  }],

  ['C15 La cinta de clientes no se frena con el puntero, un clic ni un toque', { variants:[{ width:1440, height:900 }, { width:393, height:852 }] }, async page => {
    const failures = [];
    const x = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.clients ul')).transform).m41);
    const stops = async () => { const a = await x(); await page.waitForTimeout(500); return Math.abs(await x() - a) < 2; };
    await go(page, '#clientes');
    await page.waitForTimeout(300);
    const box = await page.locator('.clients').boundingBox(), at = [box.x + box.width / 2, box.y + box.height / 2];
    if (await stops()) failures.push('No se mueve al llegar');
    await page.mouse.move(...at);
    if (await stops()) failures.push('Se frena con el puntero encima');
    await page.mouse.click(...at);
    if (await stops()) failures.push('Se frena con un clic');
    if (await page.evaluate(() => navigator.maxTouchPoints > 0)) {
      await page.touchscreen.tap(...at);
      if (await stops()) failures.push('Se frena con un toque');
    }
    return failures;
  }],

  ['C18 La pantalla da la vuelta a la misma velocidad al bajar que al subir de un salto', { width:1440, height:900 }, async page => {
    await page.waitForTimeout(2200);
    const spin = async key => {
      await page.evaluate(() => {
        window.spin = [];
        const camera = document.querySelector('.camera');
        const read = now => { spin.push([now, +camera.style.transform.match(/rotateY\((-?[\d.e-]+)/)[1]]); window.spinFrame = requestAnimationFrame(read); };
        window.spinFrame = requestAnimationFrame(read);
      });
      await page.keyboard.press(key);
      await page.waitForTimeout(3200);
      // Grados por segundo sobre 100 ms: un cuadro suelto que llega tarde no cuenta.
      return page.evaluate(() => {
        cancelAnimationFrame(spinFrame);
        let top = 0;
        for (let i = 0, j = 0; j < spin.length; j++) {
          while (spin[j][0] - spin[i][0] > 100) i++;
          let turned = 0;
          for (let k = i + 1; k <= j; k++) { const d = Math.abs(spin[k][1] - spin[k - 1][1]) % 360; turned += Math.min(d, 360 - d); }
          if (spin[j][0] - spin[i][0] > 60) top = Math.max(top, turned / (spin[j][0] - spin[i][0]) * 1000);
        }
        return Math.round(top);
      });
    };
    const failures = [];
    for (const key of ['End', 'Home', 'End', 'Home']) {
      const top = await spin(key);
      if (top > 420) failures.push(key + ': la pantalla llega a ' + top + '° por segundo');
    }
    return failures;
  }],

  ['C17 Nada queda recuadrado en rojo, y el contorno del foco es sólo para el teclado', { width:1440, height:900, touch:false }, async page => {
    const failures = [];
    const framed = () => page.evaluate(() => {
      const red = color => { const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number); return a > 0 && r > 150 && g < 130 && b < 130; };
      return [...document.querySelectorAll('body *')].filter(el => {
        const s = getComputedStyle(el);
        return el.getClientRects().length && ((s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) && red(s.outlineColor)) ||
          (parseFloat(s.borderTopWidth) && s.borderTopStyle !== 'none' && red(s.borderTopColor)) || red(s.boxShadow.split(')')[0]));
      }).map(el => el.id || el.className || el.tagName);
    });
    const ring = selector => page.locator(selector).first().evaluate(el => {
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth);
    });
    for (const selector of ['#turn', '#nombre', '#submit-btn']) {
      await page.locator(selector).click();
      const list = await framed();
      if (list.length) failures.push('Rojo después de tocar ' + selector + ': ' + list);
    }
    await page.locator('.rail a').first().click();
    await page.keyboard.press('Escape');
    if (await ring('.rail a .frame')) failures.push('Al cerrar la foto abierta con el mouse, queda recuadrada');
    // Safari recorre los enlaces con Option+Tab.
    await page.keyboard.press(page.context().browser().browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab');
    const seen = await page.evaluate(() => {
      const el = document.activeElement;
      return [el, el.querySelector('.frame')].some(x => x && getComputedStyle(x).outlineStyle !== 'none' && parseFloat(getComputedStyle(x).outlineWidth) >= 2);
    });
    if (!seen) failures.push('Con el teclado no se ve dónde está el foco');
    return failures;
  }],

  ['C16 Consultar conserva el foco al cruzar 850 px', { width:900, height:700, touch:false }, async page => {
    await page.keyboard.press('Tab');
    await page.locator('.contact-link').focus();
    await page.setViewportSize({ width:800, height:700 });
    await page.waitForTimeout(300);
    const active = await page.evaluate(() => document.activeElement.className || document.activeElement.tagName);
    return active.split(' ').includes('contact-link') ? [] : ['El foco pasa de Consultar a ' + active];
  }],

  ['E1 Sin GPU y con CPU lenta la pantalla se congela y Girar sigue andando', { width:393, height:852, engines:['chromium'],
    launch:{ args:['--disable-gpu', '--disable-accelerated-2d-canvas'] }, before:async page => {
      page.cdp = await page.context().newCDPSession(page);
    } }, async page => {
    const failures = [];
    await page.cdp.send('Emulation.setCPUThrottlingRate', { rate:6 });
    await page.cdp.send('Performance.enable');
    await page.waitForTimeout(2500);
    const metrics = async () => Object.fromEntries((await page.cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const a = await metrics();
    await page.waitForTimeout(2000);
    const b = await metrics();
    const busy = Math.round(100 * (b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp));
    if (busy > 50) failures.push('El hilo principal sigue ocupado al ' + busy + ' % en la portada');
    await page.locator('#turn').click();
    await page.waitForFunction(() => document.querySelector('.wall').classList.contains('flipped'), null, { timeout:8000 })
      .catch(() => failures.push('Girar no da vuelta la pantalla congelada'));
    await page.cdp.send('Emulation.setCPUThrottlingRate', { rate:1 });
    return failures;
  }],

  ['E2 Con el iPhone apaisado el contenido respeta el notch', { engines:['chromium'], variants:[
    { width:852, height:393, insets:{ top:0, bottom:21, left:59, right:59 } },
    { width:844, height:390, insets:{ top:0, bottom:21, left:47, right:47 } },
    { width:568, height:320, insets:{ top:0, bottom:21, left:44, right:44 } }],
  before:async (page, options) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:options.insets });
  } }, async (page, engine, options) => {
    const unsafe = await page.evaluate(async insets => {
      const found = new Map();
      const frame = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      const bottom = document.documentElement.scrollHeight - innerHeight;
      const selector = 'header a, header button, h1, h2, h3, p, .actions a, .tools button, .line, .arrows button, .rail span, .pasos li, label, input, textarea, select, summary, #submit-btn, footer a, footer span';
      for (let y = 0; y <= bottom; y += Math.round(innerHeight / 3)) {
        scrollTo({ top:y, behavior:'instant' });
        await frame();
        for (const el of document.querySelectorAll(selector)) {
          if (!el.checkVisibility({ visibilityProperty:true }) || el.closest('dialog, .sr')) continue;
          // Lo que queda fuera del carrusel no se ve: cuenta sólo la parte dentro de él.
          const box = el.getBoundingClientRect(), rail = el.closest('.rail')?.getBoundingClientRect();
          const r = rail ? { left:Math.max(box.left, rail.left), right:Math.min(box.right, rail.right), top:box.top, bottom:box.bottom } : box;
          if (r.right - r.left <= 0 || !box.height || r.bottom <= 0 || r.top >= innerHeight) continue;
          // 4 px de tolerancia: el margen óptico negativo de los títulos.
          if (r.left < insets.left - 4 || r.right > innerWidth - insets.right + 4)
            found.set((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' "' + el.textContent.trim().slice(0, 16) + '"', Math.round(Math.min(r.left, innerWidth - r.right)));
        }
      }
      return [...found].slice(0, 6).map(([k, v]) => k + ' a ' + v + ' px del borde');
    }, options.insets);
    return unsafe.map(line => options.width + 'x' + options.height + ': ' + line);
  }],

  ['E4 Sin JavaScript se navega y se consulta por WhatsApp sin formulario', { js:false, variants:[{ width:393, height:852 }, { width:1440, height:900 }] }, async page => {
    const failures = [];
    // Las líneas de producto quedan a un paso, en el catálogo.
    for (const link of await page.locator('#nav a:not(.hdr__groups a)').all()) if (!await link.isVisible()) failures.push('El menú no muestra ' + await link.textContent());
    if (await page.locator('#contact-form').isVisible()) failures.push('Se ve el formulario, que sin JavaScript manda nombre y teléfono en la URL');
    const chat = page.locator('#cotizar a[href^="https://wa.me/"]');
    if (!await chat.count() || !await chat.first().isVisible()) failures.push('Falta el enlace a WhatsApp en Cotizar');
    else if (!/cotizar/i.test(new URL(await chat.first().getAttribute('href')).searchParams.get('text'))) failures.push('El enlace a WhatsApp no tiene un mensaje de cotización');
    return failures;
  }],

  ['E6 E7 Con letra de 24 px no se desbordan el pie ni los botones de la portada', { engines:['chromium'], before:bigFont,
    variants:[{ width:320, height:568 }, { width:1024, height:768, touch:false }] }, async page => page.evaluate(() => {
    const failures = [];
    // El pie deja libre la columna del acceso a WhatsApp (padding-inline-end).
    const footer = document.querySelector('footer');
    const edge = footer.getBoundingClientRect().right - parseFloat(getComputedStyle(footer).paddingRight);
    for (const a of document.querySelectorAll('footer address a')) {
      const right = a.getBoundingClientRect().right;
      if (right > edge + 1) failures.push('"' + a.textContent + '" se pasa ' + Math.round(right - edge) + ' px del pie');
    }
    // Renglones del texto visible (sin el ícono ni el texto para lectores de pantalla).
    const range = document.createRange();
    for (const a of document.querySelectorAll('.actions a')) {
      if (!a.checkVisibility()) continue;
      const tops = [];
      for (const node of a.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width > 1 && !tops.some(top => Math.abs(top - r.top) < 4)) tops.push(r.top);
      }
      if (tops.length > 1) failures.push('"' + a.textContent.trim() + '" ocupa ' + tops.length + ' renglones');
    }
    return failures;
  })],

  ['E8 E11 Sin JavaScript o sin canvas la imagen de reemplazo queda centrada', { variants:[
    { width:393, height:852, js:false }, { width:1440, height:900, js:false },
    { width:393, height:852, init:() => { HTMLCanvasElement.prototype.getContext = () => null; } }] }, async page => {
    const result = await page.evaluate(() => {
      const image = document.querySelector('.wall img.fallback');
      if (!image || !image.checkVisibility()) return 'No se ve la imagen de reemplazo del panel';
      const stage = document.querySelector('.stage').getBoundingClientRect();
      const box = image.getBoundingClientRect();
      const dx = Math.abs(box.left + box.width / 2 - stage.left - stage.width / 2);
      const dy = Math.abs(box.top + box.height / 2 - stage.top - stage.height / 2);
      return dx > stage.width * .03 || dy > stage.height * .05 ? 'La imagen de reemplazo queda corrida ' + Math.round(dx) + ' x ' + Math.round(dy) + ' px' : '';
    });
    return result ? [result] : [];
  }],

  ['E9 Una foto que no carga no muestra el ícono roto', { width:393, height:852, block:/\.(webp|png|jpe?g|avif)$/ }, async page => {
    for (const section of ['#productos', '#proyectos', '#clientes']) { await go(page, section); await page.waitForTimeout(500); }
    const broken = await page.evaluate(() => [...document.querySelectorAll('header img, main img, footer img')]
      .filter(img => img.complete && !img.naturalWidth && img.checkVisibility({ visibilityProperty:true }))
      .map(img => (img.closest('[class]').className || img.closest('[id]').id)));
    return broken.length ? ['Fotos rotas a la vista: ' + [...new Set(broken)].join(', ')] : [];
  }],

  ['E10 La impresión no lleva la pantalla 3D, el menú ni WhatsApp', { width:794, height:1123, touch:false,
    before:page => page.emulateMedia({ media:'print' }) }, async page => page.evaluate(() => {
    const failures = [];
    for (const selector of ['.dock', '#menu', '.demo', '.tools', '.arrows'])
      if ([...document.querySelectorAll(selector)].some(el => el.checkVisibility())) failures.push('Se imprime ' + selector);
    const h1 = document.querySelector('h1');
    const range = document.createRange();
    range.selectNodeContents(h1);
    const right = Math.max(...[...range.getClientRects()].map(r => r.right));
    if (right > document.querySelector('main').getBoundingClientRect().right + 1) failures.push('El título se corta ' + Math.round(right - innerWidth) + ' px');
    return failures;
  })],

  ['E12 F6 Texto de lectura de 17 px, etiquetas de 15 px y selects con borde y flecha', { variants:[
    { width:393, height:852 }, { width:320, height:568 }, { width:1440, height:900 }] }, async page => {
    await go(page, '#cotizar');
    await page.waitForTimeout(400);
    await page.locator('.form-optional summary').click();
    return page.evaluate(() => {
      const failures = [];
      const size = (el, pseudo) => parseFloat(getComputedStyle(el, pseudo).fontSize);
      const rules = [
        [17, '.intro p', '.line small', '.pasos p', '.faq summary', '#cotizar .error-message', '#cotizar .privacy-notice', '#cotizar .form-status', 'footer address > *'],
        [15, '.tools button', '#cotizar .optional-label', '#cotizar .form-optional summary span'],
      ];
      for (const [min, ...selectors] of rules) {
        for (const selector of selectors) {
          const el = [...document.querySelectorAll(selector)].find(e => getComputedStyle(e).display !== 'none') || document.querySelector(selector);
          if (el && size(el) < min - .05) failures.push(selector + ' mide ' + size(el).toFixed(1) + ' px (mín. ' + min + ')');
        }
      }
      const counter = document.querySelector('.pasos li');
      if (size(counter, '::before') < 14.95) failures.push('El número de paso mide ' + size(counter, '::before').toFixed(1) + ' px (mín. 15)');
      for (const select of document.querySelectorAll('#cotizar select')) {
        const style = getComputedStyle(select);
        const box = select.getBoundingClientRect();
        if (box.height < 50) failures.push('#' + select.id + ' mide ' + Math.round(box.height) + ' px de alto');
        // WebKit móvil informa 0 px en los selects obligatorios aunque dibuja el borde.
        if (/Chrome/.test(navigator.userAgent) && (parseFloat(style.borderTopWidth) < 1 || style.borderTopStyle === 'none')) failures.push('#' + select.id + ' no tiene borde');
        if ((style.appearance || style.webkitAppearance) !== 'none') failures.push('#' + select.id + ' conserva el aspecto nativo');
        // El texto elegido entra completo entre el relleno y la flecha.
        const probe = document.createElement('span');
        probe.textContent = select.selectedOptions[0].textContent;
        probe.style.cssText = 'position:absolute;white-space:nowrap;font:' + style.font + ';letter-spacing:' + style.letterSpacing;
        document.body.append(probe);
        const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        if (probe.getBoundingClientRect().width > room + .5) failures.push('#' + select.id + ' corta "' + probe.textContent + '" (' + Math.round(probe.getBoundingClientRect().width) + ' de ' + Math.round(room) + ' px)');
        probe.remove();
      }
      return failures;
    });
  }],

  ['E13 Los bordes de los campos contrastan 3:1', { engines:['chromium'], variants:[{ width:393, height:852 }, { width:393, height:852, scheme:'dark' }] }, async page => { await go(page, '#cotizar'); await page.waitForTimeout(400); return page.evaluate(() => {
    const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
    const luminance = color => {
      const [r, g, b] = rgb(color).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
      return .2126 * r + .7152 * g + .0722 * b;
    };
    const page = getComputedStyle(document.documentElement).backgroundColor;
    const failures = [];
    for (const field of document.querySelectorAll('#nombre, #telefono, #tipo-proyecto, #inversion, #plazo, #mensaje, #tipo-cliente')) {
      const [a, b] = [luminance(getComputedStyle(field).borderTopColor), luminance(page)].sort((x, y) => y - x);
      const ratio = (a + .05) / (b + .05);
      if (ratio < 3) failures.push('#' + field.id + ' tiene un borde de ' + ratio.toFixed(2) + ':1');
    }
    return failures;
  }); }],

  ['E14 Sin la fuente web el título no se desborda', { block:/\.woff2?$/, variants:[{ width:393, height:852 }, { width:1440, height:900 }, { width:2000, height:1160 }] }, async page => page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const range = document.createRange();
    range.selectNodeContents(h1);
    const right = Math.max(...[...range.getClientRects()].map(r => r.right));
    const column = h1.parentElement.getBoundingClientRect();
    const limit = innerWidth >= 1000 ? column.right : innerWidth - parseFloat(getComputedStyle(document.querySelector('.story')).paddingRight);
    return right > limit + 1 ? ['El título sin Inter Tight se pasa ' + Math.round(right - limit) + ' px de su columna'] : [];
  })],

  ['Zoom de 150 a 200 % en una laptop conserva Cotizar mi proyecto', { width:911, height:512, touch:false }, async page => {
    const shown = await page.locator('.actions .button').isVisible();
    return shown ? [] : ['La portada pierde Cotizar mi proyecto a 911 x 512 con mouse'];
  }],

  ['D E5 Filas de Productos y panel con el nombre más largo, letra de 24 px y una foto caída', { engines:['chromium'],
    block:/\/_astro\/cbm7r-1\./, before:bigFont, variants:[{ width:280, height:653 }, { width:320, height:568 }] }, async page => {
    await go(page, '#productos');
    await page.waitForTimeout(500);
    return page.evaluate(() => {
      const failures = [];
      const list = document.querySelector('.lines').getBoundingClientRect();
      for (const line of document.querySelectorAll('.line')) {
        for (const part of line.children) {
          const r = part.getBoundingClientRect();
          if (r.right > list.right + 1 || part.scrollWidth > part.clientWidth + 1)
            failures.push(line.querySelector('strong').textContent + ': se desborda ' + (part.tagName === 'IMG' ? 'la foto' : '"' + part.textContent.trim().slice(0, 18) + '"'));
        }
        const image = line.querySelector('img').getBoundingClientRect();
        if (image.width < 30 || image.height < 30) failures.push(line.querySelector('strong').textContent + ': la foto se achica a ' + Math.round(image.width) + ' x ' + Math.round(image.height));
        if (image.left < list.left - 1) failures.push(line.querySelector('strong').textContent + ': la foto sale ' + Math.round(list.left - image.left) + ' px de la lista');
      }
      // E5: el panel en reposo no tapa el título ni la primera fila.
      const sample = document.querySelector('.sample').getBoundingClientRect();
      for (const other of [document.querySelector('#productos-title'), document.querySelector('.line')]) {
        const r = other.getBoundingClientRect();
        if (Math.min(r.right, sample.right) - Math.max(r.left, sample.left) > 1 && Math.min(r.bottom, sample.bottom) - Math.max(r.top, sample.top) > 1)
          failures.push('El panel tapa ' + (other.id || 'la primera fila'));
      }
      return failures;
    });
  }],
];

// Corre todas las pruebas en un motor. ONLY=<prefijo> limita a las que empiezan así (por ejemplo ONLY=C4).
async function checkHallazgos(engine, origin, path) {
  const name = engine.name();
  const results = [];
  const browsers = new Map();
  const launch = async options => {
    const key = JSON.stringify(options || {});
    if (!browsers.has(key)) browsers.set(key, await engine.launch({ ...(engine === chromium ? { channel:'chrome' } : {}), ...options }));
    return browsers.get(key);
  };
  try {
    for (const [title, options, test] of checks) {
      if (process.env.ONLY && !process.env.ONLY.split(',').some(prefix => title.startsWith(prefix))) continue;
      if (options.engines && !options.engines.includes(name)) continue;
      const failures = [];
      for (const variant of options.variants || [{}]) {
        const merged = { ...options, ...variant };
        const browser = await launch(merged.launch);
        let page;
        try {
          page = await open(browser, origin, path, { ...merged, before:merged.before && (p => merged.before(p, merged)) });
          failures.push(...await test(page, name, merged), ...page.errors);
        } catch (error) {
          failures.push('Excepción: ' + error.message.split('\n')[0]);
        } finally {
          await page?.context().close();
        }
      }
      results.push([title, failures]);
      console.log(name, failures.length ? 'FALLA' : 'ok', title, failures.length ? JSON.stringify(failures) : '');
    }
  } finally {
    for (const browser of browsers.values()) await browser.close();
  }
  return results.filter(([, failures]) => failures.length);
}

module.exports = { checkHallazgos };
