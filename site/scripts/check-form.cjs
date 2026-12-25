// Prueba del formulario de contacto (js/contact-form.js) sobre el build de Astro, en la home y en las
// landings de producto. Ejecutar después de `npx astro build`, con Playwright, Google
// Chrome y WebKit disponibles:
//   node site/scripts/check-form.cjs [carpeta del build, por defecto site/dist]
// Variable opcional CHECK=F1,F3 para correr sólo esos casos.
// Ninguna consulta sale del navegador: el endpoint lo contesta la validación real de la Lambda
// (backend/lambda/send-email/validation.js) con la forma de respuesta de send-email.js, y wa.me
// queda interceptado.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { readFile, stat } = require('node:fs/promises');
const { extname, join, normalize, resolve } = require('node:path');
const { QUOTE_OPTIONS, hasValidationErrors, validateSubmission } = require('../../backend/lambda/send-email/validation.js');
const { buildEmail } = require('../../backend/lambda/send-email/email-template.js');

const root = resolve(process.argv[2] || join(__dirname, '..', 'dist'));
const formEndpoint = /API_ENDPOINT = '([^']+)'/.exec(readFileSync(join(root, 'js/contact-form.js'), 'utf8'))[1];
const only = process.env.CHECK ? process.env.CHECK.split(',') : null;
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.json':'application/json',
  '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon',
  '.woff2':'font/woff2', '.mp4':'video/mp4'
};
const CORS = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'content-type' };
const VALID = { '#nombre':'Laura Gómez', '#telefono':'11 4555-1234', '#mensaje':'Necesito una pantalla para la vidriera del local.' };
// La home pide para qué es y la inversión, y deja opcional el mensaje ("Contanos más").
const PAGES = [
  { path:'/', home:true, submit:'Pedir cotización', required:['nombre', 'telefono', 'tipoProyecto', 'inversion'],
    valid:{ ...VALID, '#tipo-proyecto':'Local o empresa', '#inversion':'USD 5.000 a 15.000' } },
  { path:'/productos/pantallas-led.html', submit:'Pedir cotización', required:['nombre', 'telefono', 'consulta'], valid:VALID },
  // Las demás landings usan el mismo bloque (components/landings/Contact.astro): se prueba lo que depende de la página.
  ...['totems', 'pisos-led', 'iluminacion-profesional', 'led-trucks', 'porticos', 'tour-series', 'soluciones'].map(slug => (
    { path:`/productos/${slug}.html`, submit:'Pedir cotización', required:['nombre', 'telefono', 'consulta'], valid:VALID, checks:['F1', 'F10', 'F17', 'F18', 'F21', 'F22'] }))
];
const VIEWPORTS = [
  { name:'393x852', viewport:{ width:393, height:852 }, touch:true },
  { name:'1440x900', viewport:{ width:1440, height:900 }, touch:false }
];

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

// Lo que contesta la Lambda a un cuerpo dado, sin SES: la validación real y la forma de send-email.js.
function lambda(body) {
  const { errors } = validateSubmission(body);
  return hasValidationErrors(errors)
    ? { status:400, body:{ success:false, error:'Revisá los campos indicados.', fields:errors } }
    : { status:200, body:{ success:true } };
}

// Errores reales de la Lambda para valores que el frontend nunca mandaría.
const serverFields = values => validateSubmission({ nombre:'Ana', telefono:'1145551234', consulta:'Consulta de prueba.', ...values }).errors;

// Los valores válidos de la página (page.config, que pone el opener); los selectores se eligen.
async function fill(page, overrides = {}) {
  for (const [selector, value] of Object.entries({ ...page.config.valid, ...overrides })) {
    if (await page.locator(selector).evaluate(el => el.tagName === 'SELECT')) await page.selectOption(selector, value);
    else await page.fill(selector, value);
  }
}

// Espera a que el envío termine: un mensaje de estado o un campo marcado.
async function submit(page) {
  await page.locator('#submit-btn').click();
  await settle(page);
}

async function settle(page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('#submit-btn');
    return !button.disabled && (document.querySelector('[data-form-status]').textContent.trim() ||
      document.querySelector('[data-contact-form] [aria-invalid="true"]'));
  });
}

const status = page => page.locator('[data-form-status]').innerText();
const invalid = (page, selector) => page.locator(selector).evaluate(el => el.getAttribute('aria-invalid') === 'true');
const active = page => page.evaluate(() => {
  const el = document.activeElement;
  return el?.matches('[data-form-status]') ? 'status' : el?.id || el?.tagName;
});

async function accepted(page, state, label) {
  const text = await status(page);
  const marked = await page.locator('[data-contact-form] [aria-invalid="true"]').evaluateAll(fields =>
    fields.map(field => field.name + ': ' + field.closest('.form-field').querySelector('.error-message').textContent));
  assert.deepEqual(marked, [], label + ': quedó marcado ' + marked.join(' | '));
  assert.match(text, /enviada/i, label + ': no se envió (' + state.posts.length + ' POST, estado "' + text + '")');
}

// El enlace a WhatsApp del estado de error: contextual, medido y con el mensaje de la página.
async function whatsappFallback(page, label) {
  const link = page.locator('[data-form-status] a');
  assert.equal(await link.count(), 1, label + ': el error no ofrece WhatsApp (estado "' + await status(page) + '")');
  const attributes = await link.evaluate(a => ({
    href:a.getAttribute('href'), conversion:a.dataset.conversion, placement:a.dataset.conversionPlacement, target:a.target
  }));
  const url = new URL(attributes.href);
  assert.equal(url.origin + url.pathname, 'https://wa.me/5491151531530', label + ': número de WhatsApp');
  const message = new URL(await page.locator('#cotizar .wa-contact').getAttribute('href')).searchParams.get('text');
  assert.ok(message, label + ': la página no tiene mensaje de WhatsApp');
  assert.equal(url.searchParams.get('text'), message, label + ': WhatsApp sin el mensaje de la página');
  assert.deepEqual([attributes.conversion, attributes.placement, attributes.target], ['whatsapp_click', 'form_error', '_blank'],
    label + ': medición del enlace a WhatsApp');
  return link;
}

const CHECKS = {
  async F1(open) {
    const { page, state } = await open();
    await fill(page, { '#telefono':'(011) 4555-1234' });
    await submit(page);
    await accepted(page, state, 'F1 teléfono (011) 4555-1234');
    assert.equal(state.posts[0].telefono, '(011) 4555-1234');
  },

  async F2(open) {
    const { page, state } = await open();
    for (const name of ['Ma. Laura', 'Juan C. Pérez', 'Pérez Jr.']) {
      await fill(page, { '#nombre':name });
      await submit(page);
      await accepted(page, state, 'F2 nombre "' + name + '"');
    }
  },

  async F3(open) {
    for (const [label, options, expected] of [
      ['sin conexión', { reply:() => ({ abort:'internetdisconnected' }) }, /Revisá tu conexión/],
      // Un 502 de API Gateway llega sin CORS y la página lo ve como esta conexión rechazada: fetch falla
      // con TypeError. Playwright no reproduce el bloqueo por CORS (contesta el preflight y entrega lo
      // que se le da), así que se corta la conexión.
      ['conexión rechazada', { reply:() => ({ abort:'failed' }) }, /Revisá tu conexión/],
      ['500 de la Lambda', { reply:() => ({ status:500, body:{ success:false, error:'No pudimos enviar la consulta. Intentá nuevamente en unos minutos.' } }) },
        /Intentá nuevamente en unos minutos/]
    ]) {
      const { page, context } = await open(options);
      await fill(page);
      await submit(page);
      const text = await status(page);
      assert.doesNotMatch(text, /fetch|load failed|network|error/i, 'F3 ' + label + ': mensaje técnico "' + text + '"');
      assert.match(text, expected, 'F3 ' + label + ': falta el mensaje en español, estado "' + text + '"');
      const link = await whatsappFallback(page, 'F3 ' + label);
      const [chat] = await Promise.all([context.waitForEvent('page'), link.click()]);
      await chat.waitForURL(/^https:\/\/wa\.me\//);
      const sent = new URL(chat.url()).searchParams.get('text');
      assert.match(sent, /\(rtm: .*form-error/, 'F3 ' + label + ': el mensaje de WhatsApp no marca el origen: ' + sent);
    }
  },

  async F4(open) {
    const { page, state } = await open();
    await fill(page);
    // Saltos de línea de PowerPoint: U+000B (vertical) y U+000C (de página).
    await page.locator('#mensaje').evaluate(el => {
      el.value = 'Pantalla para vidriera\u000BMedida: 3 x 2 m\u000CPara marzo';
      el.dispatchEvent(new Event('input', { bubbles:true }));
    });
    await submit(page);
    await accepted(page, state, 'F4 consulta con U+000B/U+000C');
    assert.equal(state.posts[0].consulta, 'Pantalla para vidriera\nMedida: 3 x 2 m\nPara marzo');
  },

  async F7(open) {
    for (const [label, reply] of [
      ['éxito', undefined],
      ['error 500', () => ({ status:500, body:{ success:false, error:'No pudimos enviar la consulta. Intentá nuevamente en unos minutos.' } })]
    ]) {
      const { page } = await open({ reply });
      await fill(page);
      await page.locator('#submit-btn').focus();
      await page.keyboard.press('Enter');
      await settle(page);
      assert.equal(await active(page), 'status', 'F7 ' + label + ': el foco quedó en ' + await active(page));
    }
  },

  async F8(open) {
    const { page } = await open();
    await page.locator('#nombre').focus();
    await page.locator('#telefono').focus();
    assert.equal(await invalid(page, '#nombre'), false, 'F8: marcó obligatorio un campo que sólo se recorrió');
    assert.equal(await page.locator('#nombre').evaluate(el => el.closest('.form-field').classList.contains('error')), false,
      'F8: mostró el error de un campo que sólo se recorrió');
    await page.fill('#nombre', 'J');
    await page.locator('#telefono').focus();
    assert.equal(await invalid(page, '#nombre'), true, 'F8: no valida al salir de un campo editado');
  },

  async F9(open) {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    const { page } = await open({ reply:async body => { await held; return lambda(body); } });
    const button = page.locator('#submit-btn');
    assert.equal(await page.getByRole('button', { name:page.config.submit }).count(), 1,
      'F9: el nombre accesible del botón no contiene el texto visible (aria-label="' + await button.getAttribute('aria-label') + '")');
    await fill(page);
    await button.click();
    await page.waitForFunction(() => document.querySelector('#submit-btn').disabled);
    assert.equal(await button.getAttribute('aria-busy'), 'true', 'F9: sin aria-busy mientras envía');
    assert.equal(await page.getByRole('button', { name:'Enviando...' }).count(), 1, 'F9: no muestra ni anuncia "Enviando..."');
    release();
    await settle(page);
    assert.notEqual(await button.getAttribute('aria-busy'), 'true', 'F9: aria-busy quedó puesto');
  },

  async F10(open) {
    const { page } = await open({ clock:true, reply:() => new Promise(() => {}) });
    await fill(page);
    await page.locator('#submit-btn').click();
    await page.waitForFunction(() => document.querySelector('#submit-btn').disabled);
    await page.clock.fastForward(24_000);
    assert.equal(await page.locator('#submit-btn').isDisabled(), true,
      'F10: cortó antes de 24 s, estado "' + await status(page) + '"');
    await page.clock.fastForward(2_000);
    await settle(page);
    assert.match(await status(page), /confirmación/, 'F10: el corte no lo explica: "' + await status(page) + '"');
    await whatsappFallback(page, 'F10');
  },

  async F11(open) {
    const { page, state } = await open();
    await fill(page, { '#nombre':'María José' });
    await submit(page);
    await accepted(page, state, 'F11 nombre con espacio duro');
  },

  async F12(open) {
    const { page } = await open();
    await page.fill('#telefono', ' +54 9 11 5153-1530');
    assert.equal(await page.inputValue('#telefono'), '+54 9 11 5153-1530', 'F12: el teléfono pegado perdió el +');
  },

  async F14(open) {
    // La Lambda ordena los errores como valida: el teléfono antes que la solución, que va en el panel.
    const fields = serverFields({ telefono:'12', tipoSolucion:'x'.repeat(121) });
    const { page } = await open({ reply:() => ({ status:400, body:{ success:false, error:'Revisá los campos indicados.', fields } }) });
    await fill(page);
    await submit(page);
    assert.equal(await page.locator('.form-optional').evaluate(d => d.open), true, 'F14: el error de la solución quedó oculto en el panel cerrado');
    assert.equal(await page.locator('#tipo-solucion').isVisible(), true, 'F14: la solución no se ve');
    assert.equal(await page.locator('#tipo-solucion').evaluate(el => el.closest('.form-field').querySelector('.error-message').textContent), fields.tipoSolucion);
  },

  async F15(open) {
    const { page } = await open();
    await fill(page, { '#telefono':'123' });
    await submit(page);
    const described = await page.locator('#telefono').evaluate(el => (el.getAttribute('aria-describedby') || '')
      .split(/\s+/).filter(Boolean).map(id => document.getElementById(id)?.textContent.trim() || '').join(' | '));
    assert.match(described, /números/, 'F15: el error no está vinculado al teléfono: "' + described + '"');
  },

  async F16(open) {
    const { page, state } = await open({ query:'?producto=RI640&categoria=pantallas-led&subcategoria=indoor' });
    const context = page.locator('[data-form-product-context]');
    assert.match(await context.innerText(), /RI640/);
    assert.equal(await page.inputValue('#tipo-solucion'), 'Pantallas LED Indoor');
    await fill(page);
    await submit(page);
    await accepted(page, state, 'F16');
    if (await context.isVisible()) {
      assert.equal(await page.inputValue('#tipo-solucion'), 'Pantallas LED Indoor',
        'F16: "' + await context.innerText() + '" sigue a la vista con la solución vacía');
    }
  },

  async F17(open) {
    const { page } = await open();
    assert.equal(await page.locator('[data-contact-form]').getAttribute('data-clarity-mask'), 'true', 'F17: el formulario no está enmascarado para Clarity');
  },

  // Los campos obligatorios del marcado son los que la página promete, y el formulario los exige antes
  // de enviar. En la home: para qué es y la inversión sí, el mensaje y el plazo no.
  async F18(open) {
    const { page, state } = await open();
    const required = await page.locator('[data-contact-form] [required]').evaluateAll(fields => fields.map(field => field.name));
    assert.deepEqual(required, page.config.required, 'F18: campos obligatorios del marcado');
    if (!page.config.home) return;
    await fill(page, { '#tipo-proyecto':'', '#inversion':'', '#mensaje':'' });
    await submit(page);
    assert.equal(state.posts.length, 0, 'F18: envió sin para qué es ni inversión');
    for (const selector of ['#tipo-proyecto', '#inversion']) assert.equal(await invalid(page, selector), true, 'F18: no marcó ' + selector);
    for (const selector of ['#plazo', '#mensaje']) assert.equal(await invalid(page, selector), false, 'F18: marcó el opcional ' + selector);
    await fill(page, { '#mensaje':'' });
    await submit(page);
    await accepted(page, state, 'F18 sin mensaje');
    assert.deepEqual([state.posts[0].tipoProyecto, state.posts[0].inversion, state.posts[0].plazo, state.posts[0].consulta],
      ['Local o empresa', 'USD 5.000 a 15.000', '', '']);
  },

  // La inversión elegida llega al cuerpo del POST y al correo de ventas. Las opciones de la página
  // son las de la lista única que valida la Lambda.
  async F19(open) {
    const { page, state } = await open();
    if (!page.config.home) return;
    for (const [field, options] of Object.entries(QUOTE_OPTIONS)) {
      const shown = await page.locator(`[data-contact-form] select[name="${field}"] option:not([value=""])`).evaluateAll(list => list.map(o => o.value));
      assert.deepEqual(shown, options, 'F19: las opciones de ' + field + ' no son las de opciones-cotizacion.json');
    }
    await fill(page, { '#inversion':'Más de USD 50.000', '#plazo':'Este mes' });
    await submit(page);
    await accepted(page, state, 'F19');
    const body = state.posts[0];
    assert.deepEqual([body.tipoProyecto, body.inversion, body.plazo], ['Local o empresa', 'Más de USD 50.000', 'Este mes']);
    const { value, errors } = validateSubmission(body);
    assert.equal(hasValidationErrors(errors), false);
    const email = buildEmail(value);
    assert.match(email.text, /Inversión estimada: Más de USD 50\.000\nPara cuándo: Este mes/, 'F19: el correo no muestra la inversión');
    assert.match(email.html, />Más de USD 50\.000</, 'F19: el correo HTML no muestra la inversión');
  },

  // contact-form.js llega tarde o no llega: los datos no van a la URL y la consulta no se pierde.
  async F21(open) {
    const { page, state } = await open();
    const script = '**/js/contact-form.js*';
    let arrives;
    const late = new Promise(done => { arrives = done; });
    await page.route(script, async route => { await late; await route.continue(); });
    await page.goto(page.url(), { waitUntil:'commit' });
    await page.waitForSelector('#submit-btn');
    await fill(page);
    await page.locator('#submit-btn').click();
    assert.match(await status(page), /cargando el formulario/, 'F21: no avisa que el formulario todavía carga');
    assert.equal(state.posts.length, 0);
    arrives();
    await page.waitForFunction(() => /enviada/.test(document.querySelector('[data-form-status]').textContent), null, { timeout:8000 });
    await accepted(page, state, 'F21 script lento');
    await page.unroute(script);
    await page.route(script, route => route.abort());
    await page.goto(page.url());
    await fill(page);
    await page.locator('#submit-btn').click();
    await whatsappFallback(page, 'F21 sin script');
    assert.equal(new URL(page.url()).search, '', 'F21: los datos quedaron en la URL');
    assert.equal(state.posts.length, 1);
  },

  // El correo dice de qué página salió la consulta, y WhatsApp sigue a mano una sola vez con su marca.
  async F22(open) {
    const { page, state } = await open();
    await fill(page);
    await submit(page);
    await accepted(page, state, 'F22');
    assert.equal(state.posts[0].context.page, page.config.path, 'F22: página de origen');
    assert.ok(buildEmail(validateSubmission(state.posts[0]).value).text.includes(page.config.path), 'F22: el correo no dice la página');
    if (page.config.home) return;
    const link = page.locator('#cotizar [data-conversion="whatsapp_click"][data-conversion-placement="landing_final"]');
    assert.equal(await link.count(), 1, 'F22: WhatsApp junto al formulario');
    assert.equal(await link.getAttribute('data-context'), page.config.path.slice(11, -5));
    assert.match(await link.getAttribute('href'), /^https:\/\/wa\.me\//);
  },

  // Ni Clarity ni gtag reciben lo que se eligió en los selectores, ni el nombre o el teléfono.
  async F20(open) {
    const { page, state } = await open({ init:() => {
      window.__analytics = [];
      window.clarity = (...args) => window.__analytics.push(['clarity', ...args]);
      window.gtag = (...args) => window.__analytics.push(['gtag', ...args]);
    } });
    const chosen = page.config.home ? { '#inversion':'USD 15.000 a 50.000', '#plazo':'En 1 a 3 meses' } : {};
    await fill(page, { ...chosen, '#telefono':'123' });
    await submit(page);
    await fill(page, chosen);
    await submit(page);
    await accepted(page, state, 'F20');
    const calls = await page.evaluate(() => JSON.stringify(window.__analytics));
    assert.match(calls, /form_start/, 'F20: no se registró ningún evento, la prueba no mide nada');
    assert.match(calls, /form_success/, 'F20: falta form_success');
    const values = [...Object.values(QUOTE_OPTIONS).flat(), 'Laura', '4555'];
    const leaked = values.filter(value => calls.includes(value));
    assert.deepEqual(leaked, [], 'F20: la analítica recibió ' + leaked.join(', '));
  }
};

// F5: cada mensaje de error de un campo entra en una línea en la home a 320 px, los del frontend y
// los que puede devolver la Lambda.
async function checkErrorLines(open) {
  const lines = page => page.locator('[data-contact-form] .error .error-message').evaluateAll(nodes => nodes.map(node => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const tops = new Set([...range.getClientRects()].map(rect => Math.round(rect.top)));
    return { text:node.textContent, lines:tops.size };
  }));
  const shown = [];
  const assertOneLine = async (page, label, expected) => {
    const errors = await lines(page);
    assert(errors.length >= expected, 'F5 ' + label + ': se esperaban ' + expected + ' errores y hay ' + errors.length);
    for (const error of errors) {
      shown.push(error.text);
      assert.equal(error.lines, 1, 'F5 ' + label + ': "' + error.text + '" ocupa ' + error.lines + ' líneas a 320 px');
    }
  };
  let { page } = await open();
  await page.locator('#submit-btn').click();
  await assertOneLine(page, 'vacío', page.config.required.length);
  ({ page } = await open());
  await fill(page, { '#nombre':'1', '#telefono':'123', '#mensaje':'corto' });
  await page.locator('.form-optional summary').click();
  await page.fill('#apellido', '1');
  await page.fill('#empresa', 'x');
  await page.selectOption('#tipo-cliente', 'Otro');
  await page.fill('#otro-tipo-cliente', 'x');
  await page.locator('#submit-btn').click();
  await assertOneLine(page, 'inválidos', 6);
  for (const [label, fields] of [
    ['Lambda, inválidos', serverFields({ nombre:'1', apellido:'1', telefono:'12', consulta:'corto', empresa:'x',
      tipoCliente:'x'.repeat(121), tipoSolucion:'x'.repeat(121), tipoProyecto:'x', inversion:'x', plazo:'x' })],
    ['Lambda, vacíos', serverFields({ nombre:'', telefono:'', consulta:'' })]
  ]) {
    ({ page } = await open({ reply:() => ({ status:400, body:{ success:false, error:'Revisá los campos indicados.', fields } }) }));
    await fill(page);
    await submit(page);
    await assertOneLine(page, label, Object.keys(fields).length);
  }
  return [...new Set(shown)];
}

async function run(engine, origin) {
  const browser = await engine.launch(engine === chromium ? { channel:'chrome' } : {});
  const results = [];
  const contexts = [];
  // Cada caso abre páginas nuevas: ningún estado pasa de un caso a otro.
  const opener = (config, { viewport, touch }, errors) => async ({ reply, query = '', clock = false, init } = {}) => {
    const context = await browser.newContext({ viewport, isMobile:touch, hasTouch:touch, locale:'es-AR' });
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    const state = { posts:[] };
    await context.route(url => url.origin !== origin, async route => {
      const request = route.request();
      if (request.url() === formEndpoint) {
        if (request.method() === 'OPTIONS') {
          return route.fulfill({ status:204, headers:{ ...CORS, 'access-control-allow-methods':'POST,OPTIONS' } });
        }
        const body = request.postDataJSON();
        state.posts.push(body);
        const answer = await (reply || lambda)(body);
        if (answer.abort) return route.abort(answer.abort).catch(() => {});
        return route.fulfill({
          status:answer.status, contentType:'application/json', body:JSON.stringify(answer.body),
          headers:answer.cors === false ? {} : CORS
        }).catch(() => {});
      }
      if (/^https:\/\/wa\.me\//.test(request.url())) return route.fulfill({ status:200, contentType:'text/html', body:'<title>WhatsApp</title>' });
      return route.abort();
    });
    if (clock) await page.clock.install();
    if (init) await page.addInitScript(init);
    page.config = config;
    await page.goto(origin + config.path + query);
    await page.waitForFunction(() => document.querySelector('[data-contact-form]')?.dataset.contactFormReady === 'true');
    return { page, context, state };
  };
  const record = async (label, check) => {
    const errors = [];
    const close = contexts.length;
    try {
      const detail = await check(errors);
      if (errors.length) throw new Error('Error de JavaScript en la página: ' + errors.join(' | '));
      results.push([label, 'PASS', detail || '']);
    } catch (error) {
      results.push([label, 'FAIL', error.message.split('\n')[0]]);
    } finally {
      await Promise.all(contexts.splice(close).map(context => context.close()));
    }
  };
  try {
    for (const config of PAGES) {
      for (const size of VIEWPORTS) {
        for (const [id, check] of Object.entries(CHECKS)) {
          if ((only && !only.includes(id)) || (config.checks && !config.checks.includes(id))) continue;
          await record([engine.name(), config.path, size.name, id].join(' '), errors => check(opener(config, size, errors)));
        }
      }
    }
    if (!only || only.includes('F5')) {
      await record([engine.name(), '/', '320x568', 'F5'].join(' '),
        async errors => 'mensajes: ' + (await checkErrorLines(opener(PAGES[0], { viewport:{ width:320, height:568 }, touch:true }, errors))).join(' / '));
    }
  } finally {
    await browser.close();
  }
  return results;
}

serve().then(async server => {
  const origin = 'http://127.0.0.1:' + server.address().port;
  try {
    const results = (await Promise.all([run(webkit, origin), run(chromium, origin)])).flat();
    for (const [label, verdict, detail] of results) console.log(verdict, label, detail);
    const failed = results.filter(([, verdict]) => verdict === 'FAIL').length;
    console.log(results.length - failed + ' PASS, ' + failed + ' FAIL');
    if (failed) process.exitCode = 1;
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
