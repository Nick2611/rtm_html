// Las fotos ampliadas de todo el sitio y la vuelta con Atrás.
//   DIST=<dist> node scripts/check-visores.cjs
// Corre en Chrome y WebKit, en escritorio y en teléfono. Corta toda solicitud externa: no envía nada.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium, webkit } = require('playwright');

const DIST = path.resolve(process.env.DIST || path.join(__dirname, '../dist'));
const TIPOS = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.mp4':'video/mp4', '.woff2':'font/woff2', '.ico':'image/x-icon', '.json':'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(DIST) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type':TIPOS[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const espera = ms => new Promise(r => setTimeout(r, ms));

// Cada visor: dónde está, qué se toca para abrirlo y cuál es su tira de fotos.
const landings = ['pantallas-led', 'totems', 'tour-series', 'led-trucks', 'pisos-led', 'porticos', 'iluminacion-profesional', 'soluciones'];
const VISORES = [
  { url:'/', abrir:'.rail a', tira:'.visor__strip' },
  ...landings.map(n => ({ url:`/productos/${n}.html`, abrir:'.rail a', tira:'.visor__strip' })),
  { url:'/productos/pantallas-led.html', abrir:'#zoom-work', tira:'.v-track' },
  { url:'/proyectos.html', abrir:'a[data-obra] >> nth=2', tira:'.visor__tira' },
];
// La foto que ocupa el centro de la pantalla, y cuántas hay.
const enPantalla = (page, tira) => page.locator(`dialog[open] ${tira}`).evaluate(el => ({
  i:[...el.children].findIndex(li => { const r = li.getBoundingClientRect(); return r.left < innerWidth / 2 && r.right > innerWidth / 2 && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; }),
  total:el.children.length,
}));
async function deslizar(page, cdp, desde, hasta, y) {
  const t = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:type === 'touchEnd' ? [] : [{ x, y, id:1 }] });
  await t('touchStart', desde);
  for (let i = 1; i <= 10; i++) { await t('touchMove', desde + (hasta - desde) * i / 10); await espera(14); }
  await t('touchEnd');
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const O = `http://127.0.0.1:${server.address().port}`;
  let bien = 0; const fallas = [];
  const ver = (ok, texto) => { if (ok) bien++; else { fallas.push(texto); console.log('✗', texto); } };

  for (const [motor, tipo, extra] of [['Chrome', chromium, { channel:'chrome' }], ['WebKit', webkit, {}]]) {
    const browser = await tipo.launch(extra);
    for (const [width, height, tel] of [[1440, 900, false], [390, 844, true]]) {
      const contexto = await browser.newContext({ viewport:{ width, height }, isMobile:tel, hasTouch:tel });
      await contexto.route(u => u.origin !== O, r => r.abort());
      const page = await contexto.newPage();
      // Navegar antes de que termine la transición entre páginas la corta: es de la prueba, no del sitio.
      page.on('pageerror', e => { if (!/Transition was skipped/.test(e.message)) ver(false, `${motor} ${width} ${page.url()}: ${e.message}`); });
      const cdp = tel && motor === 'Chrome' ? await contexto.newCDPSession(page) : null;

      for (const { url, abrir, tira } of VISORES) {
        const T = `${motor} ${width} ${url} ${tira}: `;
        await page.goto(O + '/privacidad.html');
        await page.goto(O + url);
        const boton = page.locator(abrir).first();
        if (!await boton.count()) continue;
        await boton.evaluate(el => el.scrollIntoView({ block:'center', behavior:'instant' }));
        await espera(400);
        const lugar = () => boton.evaluate(el => el.getBoundingClientRect().top / innerHeight);
        const antes = await lugar();
        if (tel) await boton.tap(); else await boton.click();
        await espera(700);
        const inicio = await enPantalla(page, tira);
        ver(inicio.i >= 0, T + 'no se ve ninguna foto al abrir');

        // Todas las fotos se alcanzan, de a una.
        const vistas = [];
        for (let n = inicio.i + 1; n < inicio.total && n <= inicio.i + 6; n++) {
          if (cdp) await deslizar(page, cdp, width * .8, width * .15, height * .5);
          else if (tel) await page.locator(`dialog[open] ${tira}`).evaluate((el, n) => el.scrollTo({ left:n * el.clientWidth, behavior:'instant' }), n);
          else await page.locator('dialog[open] button[aria-label*="iguiente"]').first().click();
          await espera(650);
          vistas.push((await enPantalla(page, tira)).i === n);
        }
        ver(vistas.every(Boolean), T + `al pasar las fotos se ven ${vistas.filter(Boolean).length} de ${vistas.length}`);

        // Girar conserva la foto, y al cerrar la página sigue en el mismo lugar.
        if (tel) {
          const foto = (await enPantalla(page, tira)).i;
          await page.setViewportSize({ width:height, height:width }); await espera(600);
          ver((await enPantalla(page, tira)).i === foto, T + 'al pasar a apaisado cambia la foto');
          await page.setViewportSize({ width, height }); await espera(600);
          ver((await enPantalla(page, tira)).i === foto, T + 'al volver a vertical cambia la foto');
        }
        await page.goBack(); await espera(700);
        ver(new URL(page.url()).pathname === url, T + 'Atrás saca de la página');
        ver(!await page.locator('dialog[open]').count(), T + 'Atrás no cierra la foto');
        if (new URL(page.url()).pathname !== url) continue;
        const ahora = await lugar();
        // Proyectos lleva a la obra que se estaba mirando, que puede ser otra: alcanza con que se vea.
        const cerca = tira === '.visor__tira' ? await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }) : Math.abs(ahora - antes) < .03;
        ver(cerca, T + `al cerrar, la fila pasó del ${Math.round(antes * 100)} % al ${Math.round(ahora * 100)} % de la pantalla`);
      }

      // De la ficha al formulario: el WhatsApp fijo no queda sobre un campo al terminar la transición.
      await page.goto(O + '/productos.html'); await espera(500);
      await page.locator('a[data-ficha]:visible').first().click(); await espera(700);
      await page.locator('dialog[open] [data-formulario]').click();
      await page.waitForURL('**/index.html?*'); await espera(1500);
      ver(await page.evaluate(() => {
        const dock = document.querySelector('.dock'), r = dock.getBoundingClientRect();
        return dock.hasAttribute('data-off') || ![0, .5, 1].some(x => [0, .5, 1].some(y => document.elementsFromPoint(r.left + r.width * x, r.top + r.height * y).some(e => e.closest('form :is(input, select, textarea, button)'))));
      }), `${motor} ${width}: el WhatsApp fijo tapa un campo al llegar al formulario`);

      // Un doble clic abre y deja abierto; un doble clic en la cruz cierra y no abre lo que está detrás.
      if (!tel) for (const [url, abrir] of [...VISORES.map(v => [v.url, v.abrir]), ['/productos.html', 'a[data-ficha]:visible'], ['/productos/totems.html', 'a[data-ficha]:visible']]) for (const pausa of [80, 250]) {
        const T = `${motor} ${width} ${url} ${abrir}, doble clic a ${pausa} ms: `;
        await page.goto(O + url);
        const boton = page.locator(abrir).first();
        if (!await boton.count()) continue;
        await boton.evaluate(el => el.scrollIntoView({ block:'center', behavior:'instant' }));
        await espera(400);
        const doble = async caja => {
          const x = Math.max(8, Math.min(width - 20, caja.x + caja.width / 2)), y = caja.y + caja.height * .35;
          await page.mouse.click(x, y); await espera(pausa); await page.mouse.click(x, y, { clickCount:2 }); await espera(800);
        };
        await doble(await boton.boundingBox());
        const abiertos = await page.locator('dialog[open]').count();
        ver(abiertos === 1 && new URL(page.url()).pathname === url, T + 'la foto o la ficha no queda abierta');
        if (!abiertos) continue;
        await doble(await page.locator('dialog[open] button[aria-label^="Cerrar"]').boundingBox());
        ver(!await page.locator('dialog[open]').count() && new URL(page.url()).pathname === url, T + 'la cruz no deja todo cerrado');
      }

      // Volver con Atrás deja donde se estaba, sin recorrer la página a la vista.
      for (const url of ['/proyectos.html', '/productos/soluciones.html', '/productos/totems.html']) for (const menu of tel ? [false, true] : [false]) {
        const T = `${motor} ${width} ${url}${menu ? ' desde el menú' : ''}: `;
        await page.goto(O + '/');
        if (menu) {
          await page.locator('.hdr__burger').tap(); await espera(300);
          await page.locator(`.hdr__nav a[href="${url}"]`).first().tap();
          await page.waitForURL(O + url);
        } else await page.goto(O + url);
        await espera(400);
        await page.evaluate(() => scrollTo({ top:(document.documentElement.scrollHeight - innerHeight) * .6, behavior:'instant' }));
        await espera(400);
        const y = await page.evaluate(() => scrollY);
        await page.evaluate(() => { location.href = '/privacidad.html'; });
        await page.waitForURL('**/privacidad.html'); await espera(400);
        await page.goBack({ waitUntil:'commit' });
        const camino = await page.evaluate(() => new Promise(r => { const v = []; const t0 = performance.now(); const f = () => { v.push(Math.round(scrollY)); if (performance.now() - t0 < 1400) requestAnimationFrame(f); else r(v); }; f(); }));
        ver(Math.abs(camino.at(-1) - y) < 40, T + `Atrás deja en ${camino.at(-1)} y estaba en ${Math.round(y)}`);
        ver(new Set(camino).size < 6, T + `al volver la página se desplaza sola (${new Set(camino).size} posiciones)`);
      }
      // El menú cerrado no se ve en ningún cuadro de la carga, y al cerrarlo se desvanece.
      if (tel) for (const url of ['/', '/productos.html', '/proyectos.html', ...landings.map(n => `/productos/${n}.html`)]) {
        const carga = await contexto.newPage();
        await carga.addInitScript(() => {
          window.menuVisto = 0; const t0 = performance.now();
          (function cuadro() {
            const nav = document.querySelector('.hdr__nav'), s = nav && getComputedStyle(nav);
            if (s && s.position === 'fixed' && s.visibility === 'visible' && +s.opacity > .01) window.menuVisto++;
            if (performance.now() - t0 < 700) requestAnimationFrame(cuadro);
          })();
        });
        await carga.goto(O + url); await espera(750);
        const cuadros = await carga.evaluate(() => window.menuVisto);
        ver(cuadros === 0, `${motor} ${width} ${url} · el menú cerrado se ve ${cuadros} cuadros al cargar`);
        if (url === '/') {
          await carga.locator('.hdr__burger').tap(); await espera(300); await carga.locator('.hdr__burger').tap();
          const salida = await carga.evaluate(() => document.querySelector('.hdr__nav').getAnimations().length);
          ver(salida > 0, `${motor} ${width} · el menú se cierra sin desvanecerse`);
        }
        await carga.close();
      }
      await contexto.close();
    }
    await browser.close();
  }
  server.close();
  console.log(`${bien} bien, ${fallas.length} fallas`);
  process.exit(fallas.length ? 1 : 0);
})();
