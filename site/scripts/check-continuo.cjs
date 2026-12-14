// Prueba de regresión de la home (prototipo Continuo v7) sobre el build de Astro.
// Ejecutar después de `npx astro build`, con Playwright, Google Chrome y WebKit disponibles:
//   node site/scripts/check-continuo.cjs [ruta de la página, por defecto /]
// Sirve site/dist (u otro build con DIST=<carpeta>) en un puerto local, corta toda solicitud externa e
// intercepta el endpoint del formulario: ninguna consulta sale del navegador. Al final corre las pruebas
// de los hallazgos del break-ui (check-home-ui.cjs); SOLO=hallazgos corre sólo esas.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { readFile, stat } = require('node:fs/promises');
const { extname, join, normalize, resolve } = require('node:path');
const { checkHallazgos } = require('./check-home-ui.cjs');

const root = process.env.DIST ? resolve(process.env.DIST) : resolve(__dirname, '..', 'dist');
const pagePath = process.argv[2] || '/';
// El mismo endpoint que usa el formulario real, leído del script publicado.
const formEndpoint = /API_ENDPOINT = '([^']+)'/.exec(readFileSync(join(root, 'js/contact-form.js'), 'utf8'))[1];
// Los textos aprobados de la home (estructura de seis bloques), tal cual.
const COPY = {
  h1:'Pantallas LED para que\ntu negocio se vea.',
  lead:'En RTM nos ocupamos de todo el proyecto. Elegimos la pantalla, la instalamos y le damos servicio técnico.',
  // [texto, href, data-conversion, data-context]
  actions:[['Cotizar mi proyecto', '#cotizar', 'form_hero', 'home'], ['Ver proyectos', '#proyectos', 'projects_hero', undefined]],
  whatsapp:'Hola, quiero cotizar una pantalla LED para mi negocio.',
  uses:[
    ['Para tu local o tu empresa', 'Se ve desde la vereda y cambiás el mensaje cuando quieras.', [
      ['Pantallas LED', 'Para frentes, vidrieras, recepciones y salones.'],
      ['Tótems LED', 'Pantallas verticales para la entrada o el salón de ventas.']]],
    ['Para eventos y shows', 'Equipos que se arman y desarman para cada fecha.', [
      ['Tour Series', 'Pantallas livianas para escenarios y giras.'],
      ['Pisos LED', 'Pisos que muestran video o efectos de luz.'],
      ['Iluminación profesional', 'Cabezales, barras y flashes para shows.']]],
    ['Para la calle y las rutas', 'Tu mensaje donde pasa la gente.', [
      ['LED Trucks', 'Camiones con pantalla, entregados funcionando.'],
      ['Pórticos LED', 'Carteles con mensajes que cambian, para rutas y accesos.']]],
    ['Para proyectos especiales', 'Cuando la medida no es estándar.', [
      ['Soluciones LED', 'Pantallas para colectivos y espacios con formas especiales.']]]
  ],
  // [archivo de la foto, leyenda]
  captions:[
    ['proyecto_2', 'Estación de servicio Shell. Pantalla sobre el surtidor.'],
    ['proyecto_18', 'Local nocturno. Una línea de pantallas a lo largo de la pared.'],
    ['proyecto_15', 'Salón de eventos. Tres pantallas detrás de la mesa principal.'],
    ['proyecto_6', 'Oficina. Dos pantallas a los lados de la entrada.'],
    ['proyecto_16', 'Local comercial. Pantalla de pared en el salón de ventas.'],
    ['proyecto_1', 'Campaña. Pantalla en el lateral de un camión.'],
    ['conjunto_6_1', 'Mostrador revestido con pantallas en dos caras.']
  ],
  headings:{ '#productos-title':'Según tu\nnegocio.', '#projects-title':'Proyectos.', '#clients-title':'Clientes.',
    '#about':'Cómo trabajamos.', '#contacto':'Cotizá tu\nproyecto.' },
  clients:'Empresas e instituciones que eligieron RTM.',
  steps:[
    ['01', 'Vemos el lugar', 'Medimos el espacio y la distancia desde donde se va a mirar. Así elegimos el tamaño justo.'],
    ['02', 'Te pasamos una propuesta', 'Con el modelo, la medida y el precio.'],
    ['03', 'La instalamos', 'Hacemos la estructura y el montaje, y la dejamos funcionando.']
  ],
  reasons:[
    'Un solo equipo. El mismo equipo vende, instala y atiende el servicio técnico.',
    'Repuestos en Argentina. Tenemos módulos, fuentes y placas para que tu pantalla no quede apagada.',
    'Todo el país. Instalamos en cualquier provincia.'
  ],
  contact:'Contanos el proyecto y te pasamos un modelo, una medida y un precio.',
  // [etiqueta, opciones] en el orden del formulario; null es un campo de texto.
  fields:[
    ['Nombre', null], ['Teléfono o WhatsApp', null],
    ['¿Para qué es?', ['Local o empresa', 'Eventos y shows', 'Calle y rutas', 'Otro proyecto']],
    ['Inversión estimada', ['Menos de USD 5.000', 'USD 5.000 a 15.000', 'USD 15.000 a 50.000', 'Más de USD 50.000', 'Todavía no lo sé']],
    ['¿Para cuándo? (opcional)', ['Este mes', 'En 1 a 3 meses', 'Estoy averiguando']],
    ['Contanos más (opcional)', null]
  ],
  placeholder:'Dónde va, qué medida imaginás o lo que ya tengas definido.',
  submit:'Pedir propuesta',
  faq:[
    ['¿Cuánto cuesta una pantalla?', 'Depende de la medida, de si va adentro o afuera y de la distancia desde donde se mira. Con esos datos te pasamos un precio.'],
    ['¿Alquilan pantallas?', 'No. Vendemos, instalamos y damos servicio técnico.'],
    ['¿Instalan fuera de Buenos Aires?', 'Sí. Instalamos en todo el país.']
  ]
};
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.json':'application/json',
  '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon',
  '.woff2':'font/woff2', '.mp4':'video/mp4'
};

function serve() {
  const server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://local').pathname)).replace(/^(\.\.[/\\])+/, '');
    try {
      let file = join(root, path);
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      response.writeHead(200, { 'content-type':types[extname(file)] || 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  return new Promise(ready => server.listen(0, '127.0.0.1', () => ready(server)));
}

async function inspectScroll() {
  await document.fonts.ready;
  const selectors = [
    'h1', '.intro p', '.actions a', '.tools button', '#productos-title', '.line', '.heading h2',
    '.arrows', '.contact-link', '#menu'
  ];
  const dock = document.querySelector('.dock');
  const first = dock.getBoundingClientRect();
  const pageColor = getComputedStyle(document.documentElement).backgroundColor;
  const panels = [...document.querySelectorAll('.wall .panel, .sample .panel')];
  const camera = document.querySelector('.camera');
  const poses = new Set();
  const controls = [...document.querySelectorAll(selectors.join(','))];
  const besideDock = [...document.querySelectorAll([
    '.rail', '.clients', '.services li', '.faq summary',
    '.contact input', '.contact textarea', '.contact select', '.contact summary',
    '#submit-btn', '.privacy-notice a', 'footer a'
  ].join(','))];
  const failures = new Map();
  const label = node => typeof node === 'string' ? node : node.id || node.getAttribute('class') || node.tagName;
  function fail(reason) {
    if (!failures.has(reason)) failures.set(reason, Math.round(scrollY));
  }
  if (first.width > 48 || first.left < innerWidth * .65 || getComputedStyle(dock).backgroundColor !== pageColor) fail('WhatsApp perdió su formato compacto a la derecha');
  if (getComputedStyle(dock.querySelector('svg')).color === getComputedStyle(dock).color) fail('Falta el acento del ícono de WhatsApp');
  // Una franja con pointer-events:none puede ocultar la ficha aunque el toque llegue al botón.
  for (const el of [document.documentElement, document.body, dock]) {
    for (const pseudo of ['::before', '::after']) {
      const style = getComputedStyle(el, pseudo);
      if (style.content !== 'none' && style.position === 'fixed' && parseFloat(style.width) > first.width)
        fail('Franja fija sobre el contenido en ' + label(el) + pseudo);
    }
  }

  // Franjas vacías: el tramo vertical más alto de la pantalla sin texto, imagen, canvas, ícono,
  // campo ni borde visible. No cuenta lo fijo ni lo sticky (WhatsApp, la pantalla 3D de escritorio):
  // se queda quieto mientras la columna de texto pasa vacía al lado. El límite es un tercio de la
  // altura de la pantalla, el que fijó el pedido. Se exige en el diseño de escritorio, el de la pantalla
  // sticky, donde estaba el problema; en el teléfono el panel viaja por el flujo de la página y el
  // espacio que deja es su recorrido, así que ahí la franja sólo se informa.
  const desktop = getComputedStyle(document.querySelector('.demo')).position === 'sticky';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const texts = [];
  for (let node; (node = walker.nextNode());) if (node.textContent.trim()) texts.push(node);
  const media = [...document.body.querySelectorAll('img, canvas, svg, video, input, textarea, select')];
  const borders = [...document.body.querySelectorAll('*')].flatMap(el => {
    const style = getComputedStyle(el);
    return ['Top', 'Bottom'].filter(side => parseFloat(style['border' + side + 'Width']) >= 1 &&
      style['border' + side + 'Style'] !== 'none' && !/rgba\(.*, 0\)|transparent/.test(style['border' + side + 'Color']))
      .map(side => [el, side]);
  });
  const range = document.createRange();
  let worstBand = { size:0 };
  function emptyBand() {
    const memo = new Map();
    // Visible = sin ancestro fijo, sticky o recortado (.sr), y con opacidad efectiva de al menos .1.
    function shown(el) {
      if (!el || el === document.documentElement) return 1;
      if (memo.has(el)) return memo.get(el);
      const style = getComputedStyle(el);
      const value = ['fixed', 'sticky'].includes(style.position) || style.clipPath !== 'none' ? 0 :
        +style.opacity * shown(el.parentElement);
      memo.set(el, value);
      return value;
    }
    const visible = el => shown(el) >= .1 && el.checkVisibility({ visibilityProperty:true });
    const spans = [];
    const add = (rect, node) => {
      if (rect.width > 2 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth)
        spans.push([Math.max(0, rect.top), Math.min(innerHeight, rect.bottom), node]);
    };
    for (const text of texts) {
      if (!visible(text.parentElement)) continue;
      range.selectNodeContents(text);
      for (const rect of range.getClientRects()) add(rect, text.parentElement);
    }
    for (const el of media) if (visible(el)) add(el.getBoundingClientRect(), el);
    for (const [el, side] of borders) {
      if (!visible(el)) continue;
      const rect = el.getBoundingClientRect();
      const y = side === 'Top' ? rect.top : rect.bottom - 1;
      add(new DOMRect(rect.left, y, rect.width, 1), el);
    }
    spans.sort((a, b) => a[0] - b[0]);
    let reach = 0, above = 'el borde superior', band = { size:0 };
    for (const [top, bottom, node] of [...spans, [innerHeight, innerHeight, 'el borde inferior']]) {
      if (top - reach > band.size) band = { size:Math.round(top - reach), above, below:label(node) };
      if (bottom > reach) { reach = bottom; above = label(node); }
    }
    if (band.size > worstBand.size) worstBand = { ...band, y:Math.round(scrollY) };
  }

  function inspect() {
    emptyBand();
    if (document.documentElement.scrollWidth > innerWidth + 1) fail('Desborde horizontal');
    const pill = dock.getBoundingClientRect();
    const hit = document.elementFromPoint(pill.x + pill.width / 2, pill.y + pill.height / 2);
    if (!dock.contains(hit) || pill.width < 40 || pill.height < 44 || pill.bottom > innerHeight ||
        Math.abs(pill.top - first.top) > 1 || getComputedStyle(dock).position !== 'fixed') fail('WhatsApp perdió su posición o su área táctil');
    for (const node of besideDock) {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom <= pill.top || rect.top >= pill.bottom) continue;
      if (rect.right > pill.left && rect.left < pill.right && getComputedStyle(node).visibility === 'visible')
        fail('WhatsApp tapa ' + label(node));
    }
    const visible = [[dock, pill]];
    // Un control que se está desvaneciendo (Separar y Girar al bajar) no tapa nada: cuenta su opacidad
    // efectiva, no sólo visibility, o el resultado depende de cuántos cuadros tardó la animación.
    const opacity = node => node === document.documentElement ? 1 : +getComputedStyle(node).opacity * opacity(node.parentElement);
    for (const node of controls) {
      if (getComputedStyle(node).visibility === 'hidden' || opacity(node) < .1) continue;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) continue;
      for (const [other, box] of visible) {
        const width = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
        const height = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top);
        if (width > 1 && height > 1) fail(label(other) + ' se cruza con ' + label(node));
      }
      visible.push([node, rect]);
    }
    if (scrollY > end) return;
    poses.add(getComputedStyle(camera).transform);
    for (const panel of panels) {
      const style = getComputedStyle(panel);
      if (style.visibility === 'hidden' || +style.opacity < .25) continue;
      if (getComputedStyle(panel.querySelector('.front')).visibility !== 'visible') fail('El giro automático muestra el dorso');
      const rect = panel.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight) continue;
      for (const [node, box] of visible) {
        const width = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
        const height = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top);
        if (width > 3 && height > 3) fail('El panel se cruza con ' + label(node));
      }
    }
  }
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const end = Math.ceil(document.querySelector('#productos').getBoundingClientRect().top + scrollY);
  const positions = [0, Math.round(.465 * innerHeight)];
  for (let y = 0; y <= end; y += 16) positions.push(y);
  for (let y = end; y >= 0; y -= 41) positions.push(y);
  const bottom = document.documentElement.scrollHeight - innerHeight;
  for (const node of [...controls, ...besideDock]) {
    const rect = node.getBoundingClientRect();
    if (rect.height) positions.push(Math.round(scrollY + rect.top + rect.height / 2 - first.top - first.height / 2));
  }
  for (let y = end; y < bottom; y += 100) positions.push(y);
  positions.push(bottom, 0);
  for (const top of positions) {
    scrollTo({ top, behavior:'instant' });
    await frame();
    await frame();
    inspect();
  }
  if (poses.size < 10) fail('No hay recorrido continuo de la cámara');
  if (desktop && worstBand.size > innerHeight / 3)
    fail('Franja vacía de ' + worstBand.size + ' px (límite ' + Math.round(innerHeight / 3) + ') a ' + worstBand.y +
      ' px de scroll, entre ' + worstBand.above + ' y ' + worstBand.below);
  return { frames:positions.length, band:worstBand.size, failures:Object.fromEntries(failures) };
}

async function checkRotation(page) {
  for (const [section, target] of [['#inicio', '.tools'], ['#productos', '.sample']]) {
    await page.locator(section).evaluate(el => el.scrollIntoView({ behavior:'instant' }));
    for (const [width,height] of [[844,390],[390,844]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.waitForFunction(({selector, width, height}) => {
        if (innerWidth !== width || innerHeight !== height) return false;
        const box = document.querySelector(selector).getBoundingClientRect();
        return box.height && box.top >= 0 && box.bottom <= document.querySelector('.dock').getBoundingClientRect().top;
      }, {selector:target, width, height}, {timeout:2500}).catch(async () => {
        const box = await page.locator(target).boundingBox();
        throw new Error(target + ' fuera de ' + width + 'x' + height + ' ' + JSON.stringify(box));
      });
    }
  }
}

async function checkInteraction(page, posts) {
  const go = selector => page.locator(selector).evaluate(el => el.scrollIntoView({ behavior:'instant' }));
  assert.equal(await page.locator('.stepper, #medidas, .dimensions, #total').count(), 0);
  assert.equal(await page.locator('.dock').count(), 1);
  const chat = new URL(await page.locator('.dock').getAttribute('href'));
  assert.equal(chat.origin + chat.pathname, 'https://wa.me/5491151531530');
  assert.equal(chat.searchParams.get('text'), COPY.whatsapp);
  assert.equal(new URL(await page.locator('.contact-link').getAttribute('href')).searchParams.get('text'), COPY.whatsapp);
  await checkCopy(page);
  await go('#inicio');
  const angle = () => page.locator('.camera').evaluate(el => getComputedStyle(el).transform);
  const initial = await angle();
  await page.waitForTimeout(180);
  assert.notEqual(await angle(), initial, 'La cámara queda congelada en la portada');
  await page.locator('.stage').press('p');
  const frozen = await angle();
  await page.waitForTimeout(180);
  assert.equal(await angle(), frozen, 'No se detuvo la cámara');
  await page.locator('.stage').press('p');
  // Sin tooltip nativo sobre la pantalla: la pausa se describe con aria-describedby.
  assert.equal(await page.locator('.stage[title], .sample[title]').count(), 0, 'Quedó un title sobre la pantalla');
  assert.match(await page.locator('#' + await page.locator('.stage').getAttribute('aria-describedby')).textContent(), /Mantené presionado/);
  await go('#productos');
  await page.waitForSelector('.sample .panel', { state:'visible' });
  assert.equal(await page.locator('.wall .panel:visible').count(), 0);
  assert.equal(await page.locator('.sample').getAttribute('aria-valuetext'), 'Frente');
  const sampleAngle = () => page.locator('.sample .panel').evaluate(el => getComputedStyle(el).transform);
  const start = await sampleAngle();
  await page.waitForTimeout(240);
  assert.notEqual(await sampleAngle(), start, 'Se detuvo el giro del panel individual');
  await page.locator('.sample').tap();
  assert.equal(await page.locator('.sample').getAttribute('aria-valuetext'), 'Dorso');
  await page.waitForSelector('.sample.flipped', { state:'visible' });
  await page.locator('.sample').tap();
  assert.equal(await page.locator('.sample').getAttribute('aria-valuetext'), 'Frente');
  await page.waitForSelector('.sample:not(.flipped) .front', { state:'visible' });
  assert.equal(await page.locator('#sheet, .switch, .pitch').count(), 0, 'Quedan restos de Modelos');
  // Cada línea lleva a su página, que existe en el build, con la medición de las tarjetas de producción.
  const uses = await page.locator('.use').evaluateAll(groups => groups.map(g => [g.querySelector('h3').textContent,
    g.querySelector(':scope > p').textContent, [...g.querySelectorAll('.line')].map(a => [a.querySelector('strong').textContent, a.querySelector('small').textContent])]));
  assert.deepEqual(uses, COPY.uses, 'Según tu negocio no tiene los grupos y frases aprobados');
  const lines = await page.locator('.line').evaluateAll(links => links.map(a => ({
    href:a.getAttribute('href'), conversion:a.dataset.conversion, placement:a.dataset.conversionPlacement,
    category:a.dataset.conversionCategory, name:a.querySelector('strong')?.textContent, line:a.querySelector('small')?.textContent,
    action:a.lastElementChild.textContent.trim(), image:a.querySelector('img')?.currentSrc
  })));
  assert.equal(lines.length, 8, 'Faltan líneas de producto');
  for (const line of lines) {
    const slug = /^\/productos\/([a-z-]+)\.html$/.exec(line.href)?.[1];
    assert(slug, 'Enlace de producto inválido: ' + line.href);
    assert.deepEqual([line.conversion, line.placement, line.category], ['servicios_category_click', 'servicios_home', slug]);
    assert(line.name && line.line && line.image, 'Fila incompleta: ' + slug);
    assert.equal(line.action, 'Ver producto');
    assert.equal((await page.request.get(new URL(line.href, page.url()).href)).status(), 200, 'No existe ' + line.href);
  }
  assert.doesNotMatch(await page.locator('body').innerText(), /fabrica/i, 'La home dice que RTM fabrica');
  assert.equal(await page.locator('#clientes h2').textContent(), 'Clientes.');
  for (const id of ['productos', 'proyectos', 'clientes', 'servicios', 'about', 'cotizar', 'contacto']) assert.equal(await page.locator('#' + id).count(), 1, 'Falta el ancla #' + id);
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.waitForSelector('.clients:not([aria-describedby])', {state:'attached', timeout:2500});
  await go('#inicio');
  await page.waitForTimeout(80);
  const reduced = await angle();
  await page.waitForTimeout(160);
  assert.equal(await angle(), reduced);
  await page.locator('#join').click();
  assert.match(await page.locator('#join').textContent(), /Unir/);
  await page.locator('#turn').click();
  assert.equal(await page.locator('.stage').getAttribute('aria-valuetext'), 'Dorso');
  await go('#cotizar');
  await page.locator('#nombre').click();
  await page.locator('.form-optional summary').click();
  assert(await page.locator('.form-optional').evaluate(d => d.open), 'El primer clic se perdió');
  // El formulario real valida antes de enviar: vacío no sale ninguna solicitud. Para qué es y la
  // inversión son obligatorios; "Contanos más" no.
  await page.locator('#submit-btn').click();
  for (const field of ['#telefono', '#tipo-proyecto', '#inversion'])
    assert.equal(await page.locator(field).getAttribute('aria-invalid'), 'true', 'No marcó vacío ' + field);
  assert.notEqual(await page.locator('#mensaje').getAttribute('aria-invalid'), 'true', 'Marcó "Contanos más", que es opcional');
  assert.equal(posts.length, 0, 'Envió un formulario inválido');
  await page.fill('#nombre', 'Prueba local');
  await page.fill('#telefono', '1100000000');
  await page.selectOption('#tipo-proyecto', 'Eventos y shows');
  await page.selectOption('#inversion', 'Todavía no lo sé');
  await page.locator('#submit-btn').click();
  await page.waitForFunction(() => /enviada/.test(document.querySelector('[data-form-status]').textContent));
  assert.equal(posts.length, 1, 'El formulario no hizo un único POST');
  assert.deepEqual([posts[0].nombre, posts[0].telefono, posts[0].tipoProyecto, posts[0].inversion, posts[0].consulta],
    ['Prueba local', '1100000000', 'Eventos y shows', 'Todavía no lo sé', '']);
  // Cotizar mi proyecto lleva al formulario.
  await go('#inicio');
  await page.locator('.actions .button').click();
  await page.waitForFunction(() => Math.abs(document.querySelector('#cotizar').getBoundingClientRect().top) < 2);

  await page.setViewportSize({width:844, height:390});
  await go('#proyectos');
  const photo = page.locator('.rail img').first();
  const preview = await photo.boundingBox();
  await photo.click();
  const full = page.locator('#lightbox img');
  await full.evaluate(img => img.decode());
  const enlarged = await full.boundingBox();
  const close = await page.locator('#lightbox .close').boundingBox();
  assert(enlarged.width * enlarged.height > preview.width * preview.height, 'La ampliación achica la foto');
  assert(close.y + close.height <= enlarged.y, 'El cierre tapa la foto ampliada');
  await page.keyboard.press('Escape');

  // La fila se toca a la altura del acceso a WhatsApp y abre la página del producto.
  await page.setViewportSize({width:393, height:852});
  await go('#productos');
  const action = page.locator('.line').first().locator('span:last-child');
  await action.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const dock = document.querySelector('.dock').getBoundingClientRect();
    scrollBy({top:rect.top + rect.height / 2 - dock.top - dock.height / 2, behavior:'instant'});
  });
  await action.tap();
  await page.waitForURL('**/productos/pantallas-led.html');
}

// Los textos de los seis bloques, las acciones de la portada y el formulario, contra COPY.
async function checkCopy(page) {
  const text = selector => page.locator(selector).evaluate(el => el.innerText.trim());
  // Los renglones van separados por <br>; el punto rojo del h1 lo pone el CSS.
  const lines = selector => page.locator(selector).evaluate(el => [...el.childNodes].map(n => n.nodeName === 'BR' ? '\n' : n.textContent).join('') +
    (el.matches('h1') ? getComputedStyle(el, '::after').content.replace(/"/g, '') : ''));
  assert.equal(await lines('h1'), COPY.h1);
  assert.equal(await text('.intro p'), COPY.lead);
  const actions = await page.locator('.actions a').evaluateAll(links => links.map(a => [a.textContent.trim(), a.getAttribute('href'), a.dataset.conversion, a.dataset.context]));
  assert.deepEqual(actions, COPY.actions, 'Acciones de la portada');
  assert.equal(await page.locator('[data-conversion="whatsapp_hero"], [data-conversion="catalog_hero"]').count(), 0, 'Quedó whatsapp_hero o catalog_hero');
  for (const [selector, expected] of Object.entries(COPY.headings))
    assert.equal(await lines(selector), expected, selector);
  const captions = await page.locator('.rail li').evaluateAll(items => items.map(li =>
    [li.querySelector('img').getAttribute('src').split('/').pop().split('.')[0], li.querySelector('span').textContent.trim()]));
  assert.deepEqual(captions, COPY.captions, 'Leyendas del carrusel');
  assert.equal(await text('#clientes .heading p'), COPY.clients);
  // El número de cada paso (01, 02, 03) es un contador del CSS sobre la lista ordenada.
  const steps = await page.locator('.services ol li').evaluateAll(items => items.map((li, i) =>
    [String(i + 1).padStart(2, '0'), li.querySelector('h3').textContent, li.querySelector('p').textContent]));
  assert.deepEqual(steps, COPY.steps, 'Pasos de Cómo trabajamos');
  assert.deepEqual(await page.locator('.reasons li').evaluateAll(items => items.map(li => li.textContent.trim())), COPY.reasons, 'Razones');
  assert.equal(await page.locator('.reasons svg, .reasons img').count(), 0, 'Las razones llevan íconos');
  assert.equal(await text('.contact > div > p'), COPY.contact);
  const fields = await page.locator('#contact-form > .form-field').evaluateAll(list => list.map(field => {
    const select = field.querySelector('select');
    return [field.querySelector('label').textContent.replace(/\s+/g, ' ').trim(),
      select ? [...select.options].filter(o => o.value).map(o => o.value) : null];
  }));
  assert.deepEqual(fields, COPY.fields, 'Campos del formulario y su orden');
  assert.equal(await page.locator('#mensaje').getAttribute('placeholder'), COPY.placeholder);
  assert.equal(await text('#submit-btn .btn-text'), COPY.submit);
  assert.equal(await page.locator('#contact-form .form-optional #apellido').count(), 1, 'Falta el grupo opcional');
  const faq = await page.locator('.faq details').evaluateAll(list => list.map(d => [d.querySelector('summary').textContent, d.querySelector('p').textContent]));
  assert.deepEqual(faq, COPY.faq, 'Preguntas frecuentes');
}

async function run(engine, origin) {
  const browser = await engine.launch(engine === chromium ? { channel:'chrome' } : {});
  try {
    // 911 x 512 con mouse es una laptop con zoom de 150 a 200 %: conserva el diseño de escritorio.
    for (const [width, height, touch = width < 1000] of process.env.SOLO ? [] : [[393,852], [320,568], [844,390], [768,1024],
      [260,563], [223,482], [667,320], [932,430], [911,512,false], [1280,720], [1366,768], [1440,900], [1920,1080], [2000,1160], [2560,1440]]) {
      const page = await browser.newPage({
        viewport:{width, height}, colorScheme:'dark', isMobile:touch, hasTouch:touch
      });
      page.setDefaultTimeout(4000);
      const errors = [];
      const posts = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route(url => url.origin !== origin, route => {
        const request = route.request();
        if (request.url() !== formEndpoint) {
          errors.push('Solicitud externa inesperada: ' + request.url());
          return route.abort();
        }
        if (request.method() === 'POST') posts.push(request.postDataJSON());
        return route.fulfill({
          status:200, contentType:'application/json', body:JSON.stringify({ success:true }),
          headers:{ 'access-control-allow-origin':'*', 'access-control-allow-headers':'content-type' }
        });
      });
      await page.goto(origin + pagePath);
      await page.waitForSelector('.wall canvas');
      const {frames, band, failures} = await page.evaluate(inspectScroll);
      if (width === 393) {
        await checkRotation(page).catch(error => errors.push(error.message));
        await checkInteraction(page, posts).catch(error => errors.push(error.message));
      }
      console.log(engine.name(), width, height, frames, 'posiciones, franja máx.', band, 'px', failures, errors);
      if (errors.length || Object.keys(failures).length) process.exitCode = 1;
      await page.close();
    }
  } finally {
    await browser.close();
  }
  if ((await checkHallazgos(engine, origin, pagePath)).length) process.exitCode = 1;
}

serve().then(async server => {
  const origin = 'http://127.0.0.1:' + server.address().port;
  try {
    await Promise.all([run(webkit, origin), run(chromium, origin)]);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
