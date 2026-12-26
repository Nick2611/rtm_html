// El acceso fijo de WhatsApp se ve en todo el recorrido, desde que se deja atrás la portada, y nunca queda sobre un
// control que se tocaría por error.
//   DIST=<dist> node scripts/check-dock.cjs
// Corre en WebKit, en teléfono, tableta y escritorio. Corta toda solicitud externa: no envía nada.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { webkit } = require('playwright');

const DIST = path.resolve(process.env.DIST || path.join(__dirname, '../dist'));
const TIPOS = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.mp4':'video/mp4', '.woff2':'font/woff2', '.ico':'image/x-icon', '.json':'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(DIST) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type':TIPOS[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const PAGINAS = ['/', '/productos.html', '/proyectos.html', '/servicios.html', '/guia.html',
  ...['pantallas-led', 'totems', 'tour-series', 'led-trucks', 'pisos-led', 'porticos', 'iluminacion-profesional', 'soluciones'].map(n => `/productos/${n}.html`)];
const PANTALLAS = [[390, 844, true], [320, 568, true], [430, 932, true], [844, 390, true], [768, 1024, true], [1024, 768, false], [1440, 900, false]];

// Baja de a 40 px, menos que el alto del círculo: ningún control pasa sin que se lo mire.
async function recorrer() {
  const CONTROLES = 'form :is(input, select, textarea, button), .button, summary, .arrows button, body > footer a';
  const dock = document.querySelector('.dock'), titulo = document.querySelector('main h1');
  const portada = titulo.closest('section, header')?.querySelector('.actions') ?? titulo;
  const cuadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  await document.fonts.ready;
  for (const d of document.querySelectorAll('main details')) d.open = true;
  const oculto = new Map(), tapa = new Map();
  let posiciones = 0;
  for (let y = 0; y < document.documentElement.scrollHeight - innerHeight + 40; y += 40) {
    scrollTo({ top:y, behavior:'instant' });
    await cuadro();
    if (portada.getBoundingClientRect().bottom > 0) continue;
    posiciones++;
    const r = dock.getBoundingClientRect();
    const debajo = [0, .5, 1].flatMap(x => [0, .5, 1].flatMap(k => document.elementsFromPoint(r.left + r.width * x, r.top + r.height * k)))
      .map(el => el.closest(CONTROLES)).find(Boolean);
    const nombre = debajo && (debajo.id || debajo.getAttribute('aria-label') || debajo.textContent.trim().slice(0, 30) || debajo.tagName);
    if (getComputedStyle(dock).visibility !== 'visible') oculto.set(nombre || 'nada debajo', Math.round(scrollY));
    if (debajo) tapa.set(nombre, Math.round(scrollY));
  }
  return { posiciones, oculto:[...oculto], tapa:[...tapa], desborde:document.documentElement.scrollWidth > innerWidth + 1 };
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const O = `http://127.0.0.1:${server.address().port}`;
  const browser = await webkit.launch();
  let bien = 0, fallas = 0;
  const ver = (ok, texto) => { if (ok) bien++; else { fallas++; console.log('✗', texto); } };
  const lista = pares => pares.map(([que, y]) => `${que} (${y})`).join(', ');
  for (const [width, height, tel] of PANTALLAS) {
    const contexto = await browser.newContext({ viewport:{ width, height }, isMobile:tel, hasTouch:tel });
    await contexto.route(u => u.origin !== O, r => r.abort());
    for (const url of PAGINAS) {
      const page = await contexto.newPage();
      await page.goto(O + url);
      const r = await page.evaluate(recorrer), T = `${width}x${height} ${url}: `;
      ver(r.posiciones > 10, T + `sólo ${r.posiciones} posiciones después de la portada`);
      ver(!r.oculto.length, T + 'WhatsApp desaparece en ' + lista(r.oculto));
      ver(!r.tapa.length, T + 'WhatsApp queda sobre ' + lista(r.tapa));
      ver(!r.desborde, T + 'la página se desborda a lo ancho');
      await page.close();
    }
    await contexto.close();
  }
  await browser.close();
  server.close();
  console.log(`${bien} bien, ${fallas} fallas`);
  process.exit(fallas ? 1 : 0);
})();
