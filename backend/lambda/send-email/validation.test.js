'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { buildEmail } = require('./email-template');
const {
    QUOTE_OPTIONS,
    hasValidationErrors,
    parseEmailList,
    sanitizeCommercialContext,
    validateSubmission
} = require('./validation');
const frontendValidation = require('../../../js/contact-form');

const validPayload = Object.freeze({
    nombre: 'Nicolás',
    apellido: 'Méndez',
    empresa: 'RTM',
    tipoCliente: 'Industria o empresa corporativa',
    otroTipoCliente: '',
    telefono: '+54 9 11 5153-1530',
    tipoSolucion: 'Pantallas LED Outdoor',
    consulta: 'Necesito cotizar una pantalla para exterior.'
});

// La consulta de la home: dice para qué es y la inversión, y puede no traer mensaje.
const homePayload = Object.freeze({
    nombre: 'Laura Gómez',
    telefono: '11 4555-1234',
    tipoProyecto: 'Local o empresa',
    inversion: 'USD 15.000 a 50.000',
    plazo: '',
    consulta: ''
});
// Los campos que el formulario de la home exige; check-form.cjs comprueba que el marcado sea este.
const HOME_REQUIRED = new Set(['nombre', 'telefono', 'tipoProyecto', 'inversion']);

test('acepta y normaliza una consulta válida', () => {
    const result = validateSubmission(validPayload);

    assert.equal(hasValidationErrors(result.errors), false);
    assert.deepEqual(result.value, { ...validPayload, tipoProyecto: '', inversion: '', plazo: '' });
});

test('acepta la consulta de la home sin mensaje porque dice para qué es', () => {
    const result = validateSubmission(homePayload);

    assert.equal(hasValidationErrors(result.errors), false);
    assert.equal(result.value.inversion, 'USD 15.000 a 50.000');
    assert.equal(result.value.consulta, '');
});

test('sin para qué es, el mensaje sigue siendo obligatorio', () => {
    for (const body of [{ ...validPayload, consulta: '' }, { ...homePayload, tipoProyecto: '' }]) {
        assert.equal(validateSubmission(body).errors.consulta, 'La consulta es obligatoria.');
    }
    assert.match(validateSubmission({ ...homePayload, consulta: 'corta' }).errors.consulta, /entre 10 y 2000/);
});

test('acepta sólo las opciones de la lista para qué es, inversión y plazo', () => {
    for (const [field, options] of Object.entries(QUOTE_OPTIONS)) {
        for (const option of options) {
            assert.equal(validateSubmission({ ...homePayload, [field]: option }).errors[field], undefined, `${field} ${option}`);
        }
        for (const other of ['x', options[0].toLowerCase(), `${options[0]} `.repeat(2), 'USD 1.000.000']) {
            assert.equal(validateSubmission({ ...homePayload, [field]: other }).errors[field], 'Elegí una opción de la lista.', `${field} ${other}`);
        }
        assert.equal(validateSubmission({ ...homePayload, [field]: ['x'] }).errors[field], 'El valor ingresado no es válido.');
    }
});

test('rechaza letras y cantidades inválidas de dígitos en el teléfono', () => {
    const withLetters = validateSubmission({ ...validPayload, telefono: 'once 5153 1530' });
    const tooShort = validateSubmission({ ...validPayload, telefono: '1234567' });

    assert.match(withLetters.errors.telefono, /entre 8 y 15 números/);
    assert.match(tooShort.errors.telefono, /entre 8 y 15 números/);
});

test('acepta teléfonos con el código de área entre paréntesis', () => {
    for (const telefono of ['(011) 4555-1234', '(11) 4555-1234', '+54 (11) 4555-1234']) {
        assert.equal(validateSubmission({ ...validPayload, telefono }).errors.telefono, undefined, telefono);
    }
    for (const telefono of [')011 4555-1234', '-11 4555-1234', '(011) 455']) {
        assert.match(validateSubmission({ ...validPayload, telefono }).errors.telefono, /entre 8 y 15 números/, telefono);
    }
});

test('acepta nombres y apellidos abreviados con punto', () => {
    for (const nombre of ['Ma. Laura', 'Juan C. Pérez', 'Pérez Jr.']) {
        const { errors } = validateSubmission({ ...validPayload, nombre, apellido: nombre });
        assert.equal(errors.nombre, undefined, nombre);
        assert.equal(errors.apellido, undefined, nombre);
    }
    assert.match(validateSubmission({ ...validPayload, nombre: '.Laura' }).errors.nombre, /solo letras/);
});

test('trata el espacio duro de un nombre como un espacio', () => {
    const { value, errors } = validateSubmission({ ...validPayload, nombre: 'María\u00A0José' });

    assert.equal(errors.nombre, undefined);
    assert.equal(value.nombre, 'María José');
});

test('convierte en saltos de línea los U+000B y U+000C que pega PowerPoint', () => {
    const { value, errors } = validateSubmission({
        ...validPayload,
        consulta: 'Pantalla para vidriera\u000BMedida: 3 x 2 m\u000CPara marzo\r\nGracias'
    });

    assert.equal(errors.consulta, undefined);
    assert.equal(value.consulta, 'Pantalla para vidriera\nMedida: 3 x 2 m\nPara marzo\nGracias');
    assert.match(
        validateSubmission({ ...validPayload, consulta: 'Pantalla para\u0001 vidriera' }).errors.consulta,
        /entre 10 y 2000/
    );
});

test('el frontend elimina letras del teléfono y conserva formatos permitidos', () => {
    assert.equal(
        frontendValidation.sanitizePhoneInput('+54 nueve 11 5153-1530'),
        '+54 11 5153-1530'
    );
    assert.equal(frontendValidation.validatePhone('+54 9 11 5153-1530'), '');
    assert.match(frontendValidation.validatePhone('11 teléfono'), /8 y 15 números/);
});

/**
 * El formulario y la Lambda tienen que coincidir: un valor que el formulario deja pasar y la Lambda
 * rechaza es una consulta perdida. Se valida lo que el formulario manda, ya normalizado.
 */
test('el formulario y la Lambda aceptan los mismos valores reales', () => {
    const accepted = {
        nombre: ['Ma. Laura', 'Juan C. Pérez', 'Pérez Jr.', 'María\u00A0José', '  Ana  ', 'O’Brien', 'Ana-Lía'],
        telefono: ['(011) 4555-1234', '+54 (11) 4555-1234', '11\u00A04555\u00A01234', '+54 9 11 5153-1530'],
        consulta: [
            'Pantalla para vidriera\u000BMedida: 3 x 2 m\u000CPara marzo',
            'Línea uno\r\nLínea dos',
            '\u00A0 Necesito una pantalla \u000B'
        ]
    };
    const rejected = {
        nombre: ['.Laura', 'A', 'Ana2', 'x'.repeat(81)],
        telefono: [')011 4555-1234', '1234567', '+5411455512345678', 'once 4555 1234'],
        consulta: ['corta', '\u000B\u000C corta \u000B', 'x'.repeat(2001)]
    };

    for (const [verdict, cases] of [['acepta', accepted], ['rechaza', rejected]]) {
        for (const [field, values] of Object.entries(cases)) {
            for (const raw of values) {
                const label = `${field} ${JSON.stringify(raw)}`;
                const frontError = frontendValidation.validateFieldValue(field, raw, true);
                const sent = frontendValidation.normalizeFieldValue(field, raw);
                const backError = validateSubmission({ ...validPayload, [field]: sent }).errors[field];
                assert.equal(frontError === '', verdict === 'acepta', `el formulario no ${verdict} ${label}`);
                assert.equal(backError === undefined, verdict === 'acepta', `la Lambda no ${verdict} ${label}`);
            }
        }
    }
});

/**
 * El formulario de la home exige para qué es y la inversión, y deja opcional el mensaje. Lo que deja
 * pasar, la Lambda lo acepta, y lo que frena por un campo vacío la Lambda también lo rechaza. Un valor
 * fuera de la lista no sale de un selector: sólo llega en una solicitud armada a mano, y la Lambda lo
 * rechaza (prueba de arriba).
 */
test('el formulario de la home y la Lambda coinciden en los campos obligatorios', () => {
    const verdicts = body => {
        const front = Object.keys(body).filter(field =>
            frontendValidation.validateFieldValue(field, body[field], HOME_REQUIRED.has(field)) !== '');
        return { front, back: Object.keys(validateSubmission(body).errors) };
    };
    for (const [field, options] of Object.entries(QUOTE_OPTIONS)) {
        for (const option of options) {
            const body = { ...homePayload, [field]: frontendValidation.normalizeFieldValue(field, option) };
            assert.deepEqual(verdicts(body), { front: [], back: [] }, `${field} ${option}`);
        }
    }
    assert.deepEqual(verdicts({ ...homePayload, consulta: 'Va en la vidriera, unos 3 x 2 m.' }), { front: [], back: [] });
    assert.deepEqual(verdicts({ ...homePayload, consulta: 'corta' }), { front: ['consulta'], back: ['consulta'] });
    // Sin para qué es el formulario no envía; la Lambda tampoco lo acepta, porque falta el mensaje.
    const empty = verdicts({ ...homePayload, tipoProyecto: '' });
    assert.deepEqual(empty.front, ['tipoProyecto']);
    assert.notDeepEqual(empty.back, []);
});

test('el formulario manda la consulta con saltos de línea en vez de U+000B y U+000C', () => {
    assert.equal(
        frontendValidation.normalizeFieldValue('consulta', ' Pantalla\u000BMedida\u000CMarzo\r\nGracias '),
        'Pantalla\nMedida\nMarzo\nGracias'
    );
    assert.equal(frontendValidation.normalizeFieldValue('nombre', 'María\u00A0\u00A0José '), 'María José');
});

test('el frontend conserva el + de un teléfono pegado con un espacio delante', () => {
    assert.equal(frontendValidation.sanitizePhoneInput(' +54 9 11 5153-1530'), '+54 9 11 5153-1530');
    assert.equal(frontendValidation.sanitizePhoneInput('Tel: +54 11 4555-1234'), '+54 11 4555-1234');
    assert.equal(frontendValidation.sanitizePhoneInput('11 +54'), '11 54');
});

test('rechaza tipos no string sin producir una excepción', () => {
    const result = validateSubmission({
        ...validPayload,
        nombre: { valor: 'Nicolás' },
        consulta: ['contenido inválido']
    });

    assert.equal(result.errors.nombre, 'El valor ingresado no es válido.');
    assert.equal(result.errors.consulta, 'El valor ingresado no es válido.');
});

test('acepta una nueva solución segura sin depender de otra lista de opciones', () => {
    const result = validateSubmission({
        ...validPayload,
        tipoSolucion: 'Proyecto LED especial para una vidriera'
    });

    assert.equal(hasValidationErrors(result.errors), false);
    assert.equal(result.value.tipoSolucion, 'Proyecto LED especial para una vidriera');
});

test('acepta apellido, empresa, tipo de cliente y solución vacíos', () => {
    const minimalSubmission = validateSubmission({
        nombre: validPayload.nombre,
        telefono: validPayload.telefono,
        consulta: validPayload.consulta
    });

    assert.equal(hasValidationErrors(minimalSubmission.errors), false);
    assert.equal(minimalSubmission.value.apellido, '');
    assert.equal(minimalSubmission.value.empresa, '');
    assert.equal(minimalSubmission.value.tipoCliente, '');
    assert.equal(minimalSubmission.value.tipoSolucion, '');

    const email = buildEmail(minimalSubmission.value, new Date('2026-08-01T15:00:00Z'));
    assert.doesNotMatch(email.html, /undefined|null/);
    assert.match(email.html, /No especificad[ao]/);
    assert.equal(email.subject, '[RTM] Nueva consulta - Nicolás');
});

test('mantiene opcional el detalle cuando se elige Otro como tipo de cliente', () => {
    const submission = validateSubmission({
        ...validPayload,
        tipoCliente: 'Otro',
        otroTipoCliente: ''
    });

    assert.equal(hasValidationErrors(submission.errors), false);
    const email = buildEmail(submission.value, new Date('2026-08-01T15:00:00Z'));
    assert.match(email.html, />Otro</);
});

test('valida la solución y los límites del mensaje', () => {
    const result = validateSubmission({
        ...validPayload,
        tipoSolucion: 'x'.repeat(121),
        consulta: 'Corta'
    });

    assert.match(result.errors.tipoSolucion, /solución válida/i);
    assert.match(result.errors.consulta, /entre 10 y 2000/i);
});

test('el correo muestra para qué es, la inversión y el plazo junto al nombre', () => {
    const { value, errors } = validateSubmission({ ...homePayload, plazo: 'Este mes' });
    assert.equal(hasValidationErrors(errors), false);
    const email = buildEmail(value, new Date('2026-08-01T15:00:00Z'));

    assert.match(email.text, /Nombre: Laura Gómez\nPara qué es: Local o empresa\nInversión estimada: USD 15\.000 a 50\.000\nPara cuándo: Este mes\n/);
    assert.match(email.html, />Inversión estimada<\/td>[\s\S]*?>USD 15\.000 a 50\.000</);
    // Sin mensaje no queda un recuadro de consulta vacío.
    assert.doesNotMatch(email.html, />Consulta</);
    assert.doesNotMatch(email.text, /Consulta:/);
    assert.doesNotMatch(email.html, /undefined|null/);
});

test('el correo de las demás páginas no suma filas vacías', () => {
    const email = buildEmail(validateSubmission(validPayload).value, new Date('2026-08-01T15:00:00Z'));

    assert.doesNotMatch(email.html, /Para qué es|Inversión estimada|Para cuándo/);
    assert.match(email.text, /Teléfono: \+54 9 11 5153-1530\n\nConsulta:\nNecesito cotizar/);
});

test('escapa los valores antes de incorporarlos al correo HTML', () => {
    const submission = {
        ...validPayload,
        empresa: '<script>alert("x")</script>',
        consulta: 'Consulta válida\n<img src=x onerror=alert(1)>',
        context: {
            page: '/productos.html',
            product: '<img src=x onerror=alert(2)>',
            category: 'pantallas-led',
            referrer: 'https://buscador.example/?q=<script>alert(3)</script>',
            utm: {
                source: 'google',
                campaign: '<b>pantallas</b>'
            }
        }
    };
    const email = buildEmail(submission, new Date('2026-08-01T15:00:00Z'));

    assert.doesNotMatch(email.html, /<script>|<img src=x/);
    assert.match(email.html, /&lt;script&gt;/);
    assert.match(email.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(email.html, /&lt;img src=x onerror=alert\(2\)&gt;/);
    assert.match(email.html, /Contexto comercial/);
    assert.match(email.html, /UTM campaign/);
    assert.match(email.html, /Industria o empresa corporativa/);
    assert.match(email.text, /<script>alert/);
    assert.match(email.text, /Producto: <img src=x onerror=alert\(2\)>/);
    assert.equal(email.subject, '[RTM] Nueva consulta - Nicolás Méndez');
});

test('sanitiza y limita el contexto comercial sin bloquear la consulta', () => {
    const result = validateSubmission({
        ...validPayload,
        context: {
            page: '  /productos.html\n ',
            product: 'RI640\u0000<script>alert(1)</script>',
            category: '  pantallas-led  ',
            referrer: 'https://google.example/busqueda?q=pantallas\tled',
            utm: {
                source: ' google\nads ',
                medium: ' cpc ',
                campaign: 'x'.repeat(220)
            }
        }
    });

    assert.equal(hasValidationErrors(result.errors), false);
    assert.equal(result.value.context.page, '/productos.html');
    assert.equal(result.value.context.product, 'RI640 <script>alert(1)</script>');
    assert.equal(result.value.context.category, 'pantallas-led');
    assert.equal(result.value.context.referrer, 'https://google.example/busqueda?q=pantallas led');
    assert.equal(result.value.context.utm.source, 'google ads');
    assert.equal(result.value.context.utm.medium, 'cpc');
    assert.equal(result.value.context.utm.campaign.length, 160);
});

test('ignora valores de contexto no textuales y acepta aliases UTM planos', () => {
    const context = sanitizeCommercialContext({
        context: {
            product: ['RI640'],
            category: { slug: 'pantallas-led' }
        },
        page: '/index.html',
        producto: 'RE960',
        utm_source: 'newsletter'
    });

    assert.deepEqual(context, {
        page: '/index.html',
        product: 'RE960',
        utm: {
            source: 'newsletter',
            medium: '',
            campaign: '',
            term: '',
            content: ''
        }
    });
});

test('parsea una lista de correos separados por coma, sin espacios ni duplicados', () => {
    assert.deepEqual(
        parseEmailList(' ventas@rtm.com, contacto@rtm.com ,ventas@rtm.com,,'),
        ['ventas@rtm.com', 'contacto@rtm.com']
    );
    assert.deepEqual(parseEmailList('unico@rtm.com'), ['unico@rtm.com']);
    assert.deepEqual(parseEmailList(''), []);
    assert.deepEqual(parseEmailList(undefined), []);
});

test('el frontend deriva producto, categoría, referrer y UTM de la URL', () => {
    const locationLike = {
        href: 'https://pantallasledrtm.com/index.html?producto=RI640&categoria=Pantallas+LED&subcategoria=Indoor#contacto'
    };
    const documentLike = {
        referrer: 'https://pantallasledrtm.com/productos.html?cat=pantallas-led&utm_source=google&utm_medium=cpc&utm_campaign=agosto'
    };

    assert.deepEqual(
        frontendValidation.deriveCommercialContext(locationLike, documentLike),
        {
            page: '/index.html',
            product: 'RI640',
            category: 'Pantallas LED',
            referrer: 'https://pantallasledrtm.com/productos.html?cat=pantallas-led&utm_source=google&utm_medium=cpc&utm_campaign=agosto',
            utm: {
                source: 'google',
                medium: 'cpc',
                campaign: 'agosto',
                term: '',
                content: ''
            }
        }
    );
    assert.equal(frontendValidation.requestedSolution(locationLike), 'Pantallas LED Indoor');
});

/**
 * Identificadores de clic publicitario.
 *
 * Este es el dato que hace posible unir una consulta recibida con el clic que la originó. Hasta
 * ahora no se guardaba en ningún lado, y por eso ningún lead podía atribuirse a un anuncio.
 */
test('acepta gclid, wbraid y gbraid desde context.clickIds', () => {
    const { value, errors } = validateSubmission({
        ...validPayload,
        context: {
            page: '/contacto',
            clickIds: { gclid: 'Cj0KCQjw_abc-123', wbraid: 'Aa1bB2cC3', gbraid: '0AAAAA_bc' }
        }
    });

    assert.equal(hasValidationErrors(errors), false);
    assert.deepEqual(value.context.clickIds, {
        gclid: 'Cj0KCQjw_abc-123',
        wbraid: 'Aa1bB2cC3',
        gbraid: '0AAAAA_bc'
    });
});

test('acepta un gclid enviado en el nivel superior del cuerpo', () => {
    // La Lambda no controla qué versión del sitio tiene cacheada el navegador que le escribe.
    const { value } = validateSubmission({ ...validPayload, gclid: 'Cj0KCQjw_abc-123' });
    assert.equal(value.context.clickIds.gclid, 'Cj0KCQjw_abc-123');
});

test('descarta un identificador de clic con forma inválida en vez de guardarlo', () => {
    // Un valor con la forma equivocada no une con nada en Google Ads. Es mejor no tenerlo que
    // tenerlo y descubrirlo meses después como una fila que no cruza.
    for (const invalido of ['<script>', 'abc def', "x'; drop table", 'a'.repeat(300), '']) {
        const { value, errors } = validateSubmission({
            ...validPayload,
            context: { page: '/contacto', clickIds: { gclid: invalido } }
        });
        assert.equal(hasValidationErrors(errors), false, 'un click id inválido no debe rechazar la consulta');
        assert.equal(value.context.clickIds, undefined);
    }
});

test('una consulta sin identificador de clic sigue siendo válida', () => {
    // La mayoría del tráfico no es pago. La ausencia de gclid nunca puede bloquear un lead.
    const { value, errors } = validateSubmission(validPayload);
    assert.equal(hasValidationErrors(errors), false);
    assert.equal(value.context?.clickIds, undefined);
});

test('sanitizeCommercialContext tolera un contexto que no es objeto', () => {
    assert.deepEqual(sanitizeCommercialContext({ ...validPayload, context: 'gclid=abc' }), {});
});

/**
 * Persistencia de leads.
 *
 * La propiedad que se protege acá es una sola y manda sobre todo lo demás: **guardar un lead nunca
 * puede impedir que se envíe la consulta.** El mail es el negocio; el almacén es instrumentación.
 */
const { leadKey, buildLeadRecord } = require('./lead-store');

test('la clave del lead particiona por fecha UTC', () => {
    // El worker del ETL lee por prefijo: sin partición, listar "lo de ayer" recorre el bucket
    // entero y empeora con cada lead que entra.
    const key = leadKey(new Date('2026-08-11T15:30:00Z'), 'abc-123');
    assert.equal(key, 'leads/2026/08/11/abc-123.json');
});

test('la clave usa UTC y no la hora local', () => {
    // 02:00 UTC del 12 es todavía el 11 en Buenos Aires. La partición es UTC a propósito y de forma
    // declarada, para que el worker no tenga que adivinar en qué huso está el prefijo.
    assert.match(leadKey(new Date('2026-08-12T02:00:00Z'), 'x'), /^leads\/2026\/08\/12\//);
});

test('dos leads del mismo instante no colisionan', () => {
    // Dos consultas idénticas de la misma persona en el mismo minuto son dos leads reales.
    const instante = new Date('2026-08-11T15:30:00Z');
    assert.notEqual(leadKey(instante), leadKey(instante));
});

test('el registro guarda la consulta validada y el resultado del envío', () => {
    const { value } = validateSubmission(validPayload);
    const record = buildLeadRecord(value, {
        leadId: 'lead-1',
        receivedAt: '2026-08-11T15:30:00.000Z',
        sendStatus: 'sent',
        sesMessageId: 'ses-1',
        requestId: 'req-1'
    });

    assert.equal(record.schemaVersion, 1);
    assert.equal(record.delivery.status, 'sent');
    assert.equal(record.delivery.sesMessageId, 'ses-1');
    assert.equal(record.submission.nombre, 'Nicolás');
});

test('un envío fallido igual se guarda, con el estado en failed', () => {
    // Una consulta que llegó pero cuyo mail falló es justamente la que hay que poder encontrar
    // después. Perderla convertiría un problema de entrega en un lead que nadie vuelve a ver.
    const record = buildLeadRecord({}, {
        leadId: 'lead-2',
        receivedAt: '2026-08-11T15:30:00.000Z',
        sendStatus: 'failed',
        errorName: 'MessageRejected'
    });

    assert.equal(record.delivery.status, 'failed');
    assert.equal(record.delivery.errorName, 'MessageRejected');
    assert.equal(record.delivery.sesMessageId, null);
});

test('el gclid capturado llega al registro que se guarda', () => {
    // El recorrido completo: URL de aterrizaje -> formulario -> validación -> objeto en S3.
    // Es lo que hace posible unir un lead con el clic que lo pagó.
    const { value } = validateSubmission({
        ...validPayload,
        context: { page: '/contacto', clickIds: { gclid: 'Cj0KCQjw_abc-123' } }
    });
    const record = buildLeadRecord(value, {
        leadId: 'lead-3',
        receivedAt: '2026-08-11T15:30:00.000Z',
        sendStatus: 'sent'
    });

    assert.equal(record.submission.context.clickIds.gclid, 'Cj0KCQjw_abc-123');
});
