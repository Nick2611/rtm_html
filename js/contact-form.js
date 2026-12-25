/**
 * RTM Pantallas LED - formularios de contacto
 * Validación de experiencia de usuario. La Lambda vuelve a validar todos los datos.
 */
(function initContactFormModule(globalScope) {
  'use strict';

  const API_ENDPOINT = 'https://2j77uv25gk.execute-api.us-east-1.amazonaws.com/Prod/send-email';
  // Los mismos patrones que backend/lambda/send-email/validation.js.
  const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}'’. -]*$/u;
  const PHONE_PATTERN = /^\+?[0-9(][0-9 ()-]*$/;
  const LINE_BREAK_PATTERN = /\r\n?|[\u000B\u000C]/g;
  // Holgado para una Lambda lenta: cortar mientras sigue enviando deja la consulta enviada y lleva a
  // repetirla.
  const REQUEST_TIMEOUT_MS = 25000;
  const WHATSAPP_URL = 'https://wa.me/5491151531530';
  const WHATSAPP_LINK_SELECTOR = 'a[href*="wa.me/"]';
  const WHATSAPP_DEFAULT_TEXT = 'Hola, quiero asesoramiento para una pantalla LED.';
  const FAILURE_MESSAGES = Object.freeze({
    network: 'No pudimos enviar la consulta. Revisá tu conexión.',
    timeout: 'No recibimos confirmación del envío.',
    http: 'No pudimos enviar la consulta.'
  });
  const editedFields = new WeakSet();
  const SOLUTION_OPTIONS = Object.freeze([
    'Pantallas LED Indoor',
    'Pantallas LED Outdoor',
    'Tour Series Indoor',
    'Tour Series Outdoor',
    'Tótems LED Indoor',
    'Tótems LED Outdoor',
    'Pisos LED',
    'Cartelería LED para colectivos',
    'Unidades LED para comercios',
    'Pórticos y señalización vial',
    'Diseños especiales y proyectos a medida',
    'LED Trucks / publicidad móvil',
    'Iluminación: cabezales móviles Beam',
    'Iluminación: cabezales móviles 3 en 1',
    'Iluminación: barras móviles',
    'Iluminación: flashes',
    'No estoy seguro / necesito asesoramiento'
  ]);

  const CLIENT_TYPE_OPTIONS = Object.freeze([
    'Productora, rental, eventos o espectáculos',
    'Comercio, retail o centro comercial',
    'Agencia, publicidad o activación de marca',
    'Medios, televisión o streaming',
    'Transporte, logística o terminal',
    'Gobierno, municipio u organismo público',
    'Industria o empresa corporativa',
    'Gastronomía, hotelería o locales nocturnos',
    'Deportes, clubes o estadios',
    'Arquitectura, construcción o integración',
    'Educación, cultura o institución',
    'Usuario particular / uso personal',
    'Otro'
  ]);
  const OPTIONAL_FIELD_NAMES = new Set([
    'apellido',
    'empresa',
    'tipoCliente',
    'tipoSolucion'
  ]);
  const QUERY_PARAM_NAMES = Object.freeze({
    product: ['producto', 'product', 'modelo', 'model'],
    category: ['categoria', 'category', 'cat'],
    subcategory: ['subcategoria', 'subcategory', 'sub'],
    solution: ['tipoSolucion', 'tipo_solucion', 'solucion', 'solution']
  });
  const CATEGORY_SOLUTION_OPTIONS = Object.freeze({
    'pantallas-led:indoor': 'Pantallas LED Indoor',
    'pantallas-led:outdoor': 'Pantallas LED Outdoor',
    'tour-series:indoor': 'Tour Series Indoor',
    'tour-series:outdoor': 'Tour Series Outdoor',
    'totems:indoor': 'Tótems LED Indoor',
    'totems:outdoor': 'Tótems LED Outdoor',
    'pisos-led': 'Pisos LED',
    'led-trucks': 'LED Trucks / publicidad móvil',
    'soluciones:unidades-colectivos': 'Cartelería LED para colectivos',
    'soluciones:unidades-de-colectivos': 'Cartelería LED para colectivos',
    'soluciones:unidades-comercios': 'Unidades LED para comercios',
    'soluciones:porticos': 'Pórticos y señalización vial',
    porticos: 'Pórticos y señalización vial',
    'soluciones:disenos-especiales': 'Diseños especiales y proyectos a medida',
    'iluminacion-profesional:beam': 'Iluminación: cabezales móviles Beam',
    'iluminacion-profesional:3en1': 'Iluminación: cabezales móviles 3 en 1',
    'iluminacion-profesional:3-en-1': 'Iluminación: cabezales móviles 3 en 1',
    'iluminacion-profesional:barras-moviles': 'Iluminación: barras móviles',
    'iluminacion-profesional:flashes': 'Iluminación: flashes'
  });

  /**
   * Identificadores de clic publicitario que hay que conservar para poder atribuir un lead.
   *
   * `gclid` es el de siempre. `wbraid` y `gbraid` son los que Google usa cuando el usuario viene de
   * iOS con seguimiento limitado: si sólo se busca `gclid`, se pierde entera la atribución del
   * tráfico de iPhone, que en esta cuenta es tráfico pago igual de caro que el resto.
   */
  const CLICK_ID_PARAM_NAMES = Object.freeze(['gclid', 'wbraid', 'gbraid']);
  const MARKETING_PARAM_NAMES = Object.freeze([
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content'
  ]);
  /**
   * Clave propia, distinta de la de `conversion-tracking.js`.
   *
   * Los dos módulos guardan contexto de marketing y podría parecer duplicación, pero lo que guardan
   * NO es lo mismo y mezclarlo sería un error: lo de `conversion-tracking.js` pasa por
   * `looksSensitive()`, que descarta cualquier valor con ocho o más dígitos — exactamente lo que es
   * un `gclid`. Ese filtro es correcto ahí, porque ese contexto va a Clarity y a Clarity no puede
   * llegar nada que identifique a una persona. El `gclid` viaja por otro camino: va sólo en el
   * cuerpo del formulario hacia la Lambda, nunca a la analítica.
   */
  const MARKETING_STORAGE_KEY = 'rtm_lead_attribution';
  const MAX_CLICK_ID_LENGTH = 200;

  function sanitizeContextValue(value, maxLength = 500) {
    if (typeof value !== 'string') return '';
    return value
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLength);
  }

  function normalizeLookupValue(value) {
    return sanitizeContextValue(value, 160)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function locationUrl(locationLike) {
    const href = typeof locationLike?.href === 'string' ? locationLike.href : '';
    if (!href) return null;

    try {
      return new URL(href, 'https://pantallasledrtm.com');
    } catch (_error) {
      return null;
    }
  }

  function queryValue(searchParams, names) {
    for (const name of names) {
      const value = sanitizeContextValue(searchParams.get(name), 160);
      if (value) return value;
    }
    return '';
  }

  /**
   * Un identificador de clic: alfanumérico, guiones bajos y guiones.
   *
   * Deliberadamente estricto. Este valor termina en una base de datos y en un join contra Google
   * Ads, así que se acepta la forma que Google emite y nada más — un parámetro de URL manipulado no
   * debe poder inyectar nada por esta vía.
   */
  function sanitizeClickId(value) {
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    // Se rechaza lo que excede el límite en vez de recortarlo, igual que en la Lambda: un
    // identificador recortado tiene forma válida y no es el identificador real, así que no uniría
    // con nada y encima parece un dato bueno.
    if (!trimmed || trimmed.length > MAX_CLICK_ID_LENGTH) return '';
    return /^[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : '';
  }

  function readStoredAttribution() {
    try {
      const stored = globalScope.sessionStorage?.getItem(MARKETING_STORAGE_KEY);
      if (!stored) return {};
      const parsed = JSON.parse(stored);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_error) {
      return {};
    }
  }

  function storeAttribution(attribution) {
    try {
      globalScope.sessionStorage?.setItem(MARKETING_STORAGE_KEY, JSON.stringify(attribution));
    } catch (_error) {
      // Con sessionStorage bloqueado se pierde la atribución entre páginas, no el formulario.
    }
  }

  /**
   * La atribución de la sesión: identificadores de clic y UTMs, persistidos.
   *
   * LA PERSISTENCIA ES EL PUNTO ENTERO. El `gclid` llega en la URL de aterrizaje, y casi nadie
   * completa el formulario en esa misma vista: entra por `/?gclid=...`, mira productos, y recién
   * después va a contacto. Para entonces la URL ya no tiene el `gclid` y el referrer es una página
   * propia. Leerlo sólo de la URL actual, como hacía este módulo con los UTMs, significa capturarlo
   * únicamente para quienes convierten sin navegar — es decir, casi nadie.
   *
   * El primer valor visto gana: si alguien vuelve a entrar por otro anuncio dentro de la misma
   * sesión, el clic que originó la visita sigue siendo el primero.
   */
  function sessionAttribution(url, referrerUrl) {
    const stored = readStoredAttribution();
    const attribution = { ...stored };
    let changed = false;

    const readParam = name => sanitizeContextValue(
      url?.searchParams.get(name) || referrerUrl?.searchParams.get(name) || '',
      160
    );

    for (const name of CLICK_ID_PARAM_NAMES) {
      if (attribution[name]) continue;
      const value = sanitizeClickId(
        url?.searchParams.get(name) || referrerUrl?.searchParams.get(name) || ''
      );
      if (value) {
        attribution[name] = value;
        changed = true;
      }
    }

    for (const name of MARKETING_PARAM_NAMES) {
      if (attribution[name]) continue;
      const value = readParam(name);
      if (value) {
        attribution[name] = value;
        changed = true;
      }
    }

    if (changed) storeAttribution(attribution);
    return attribution;
  }

  function deriveCommercialContext(locationLike = globalScope.location, documentLike = globalScope.document) {
    const url = locationUrl(locationLike);
    if (!url) return {};

    const referrer = sanitizeContextValue(documentLike?.referrer, 1000);
    const referrerUrl = referrer ? locationUrl({ href: referrer }) : null;
    // El modelo sale sólo de esta URL: el de la página anterior puede ser una ficha que ya se cerró.
    const product = queryValue(url.searchParams, QUERY_PARAM_NAMES.product);
    const category = queryValue(url.searchParams, QUERY_PARAM_NAMES.category)
      || (referrerUrl ? queryValue(referrerUrl.searchParams, QUERY_PARAM_NAMES.category) : '');
    const page = sanitizeContextValue(url.pathname || '/', 500);
    // Los UTMs y los identificadores de clic salen ahora de la atribución PERSISTIDA de la sesión,
    // no sólo de la URL actual, por la razón explicada en `sessionAttribution`.
    const attribution = sessionAttribution(url, referrerUrl);
    const utm = {
      source: attribution.utm_source || '',
      medium: attribution.utm_medium || '',
      campaign: attribution.utm_campaign || '',
      term: attribution.utm_term || '',
      content: attribution.utm_content || ''
    };
    const clickIds = {};
    for (const name of CLICK_ID_PARAM_NAMES) {
      if (attribution[name]) clickIds[name] = attribution[name];
    }

    const context = { page };

    if (product) context.product = product;
    if (category) context.category = category;
    if (referrer) context.referrer = referrer;
    if (Object.values(utm).some(Boolean)) context.utm = utm;
    // Van en su propio objeto y NO dentro de `utm`: un identificador de clic no es una etiqueta de
    // campaña, se une contra Google Ads de otra forma, y mezclarlos haría que un `gclid` heredara
    // los límites y el tratamiento de un UTM.
    if (Object.keys(clickIds).length > 0) context.clickIds = clickIds;

    return context;
  }

  function requestedSolution(locationLike = globalScope.location) {
    const url = locationUrl(locationLike);
    if (!url) return '';

    const requestedValues = [
      queryValue(url.searchParams, QUERY_PARAM_NAMES.solution),
      queryValue(url.searchParams, QUERY_PARAM_NAMES.product)
    ].filter(Boolean);

    for (const requestedValue of requestedValues) {
      const normalizedRequest = normalizeLookupValue(requestedValue);
      const matchingOption = SOLUTION_OPTIONS.find(option => (
        normalizeLookupValue(option) === normalizedRequest
      ));
      if (matchingOption) return matchingOption;
    }

    const category = normalizeLookupValue(queryValue(url.searchParams, QUERY_PARAM_NAMES.category));
    const subcategory = normalizeLookupValue(queryValue(url.searchParams, QUERY_PARAM_NAMES.subcategory));
    return CATEGORY_SOLUTION_OPTIONS[`${category}:${subcategory}`]
      || CATEGORY_SOLUTION_OPTIONS[category]
      || '';
  }

  function configureOptionalFields(form) {
    OPTIONAL_FIELD_NAMES.forEach(fieldName => {
      const field = form.elements.namedItem(fieldName);
      if (!field || typeof field.removeAttribute !== 'function') return;

      field.required = false;
      field.removeAttribute('required');
      const label = field.id
        ? form.querySelector(`label[for="${field.id}"]`)
        : null;
      label?.classList.remove('req');
    });
  }

  function applyQueryPrefill(form) {
    const context = deriveCommercialContext();
    const productContext = form.querySelector('[data-form-product-context]')
      || globalScope.document?.querySelector('[data-form-product-context]');

    if (productContext && context.product) {
      productContext.textContent = `Estás consultando por: ${context.product}`;
      productContext.hidden = false;
    }

    const solution = requestedSolution();
    const solutionSelect = form.querySelector('[data-solution-select]');
    if (solution && solutionSelect) solutionSelect.value = solution;
  }

  function trackingContext(form) {
    const context = deriveCommercialContext();
    return {
      form: form.id || '',
      page: context.page || '',
      product: context.product || '',
      category: context.category || ''
    };
  }

  function trackConversion(eventName, details = {}) {
    try {
      globalScope.RTMConversion?.track?.(eventName, details);
    } catch (_error) {
      // La analítica nunca debe impedir que se envíe una consulta.
    }
  }

  function markFormStarted(form) {
    if (form.dataset.formStartTracked === 'true') return;
    form.dataset.formStartTracked = 'true';
    trackConversion('form_start', trackingContext(form));
  }

  function sanitizePhoneInput(value) {
    // Sin el espacio inicial de un número pegado, que si no deja al + fuera de la primera posición.
    const allowedCharacters = String(value).replace(/[^0-9+()\s-]/g, '').trimStart();
    const withoutExtraPlusSigns = allowedCharacters
      .split('')
      .filter((character, index) => character !== '+' || index === 0)
      .join('');

    return withoutExtraPlusSigns.replace(/\s+/g, ' ').slice(0, 25);
  }

  // El mismo recorte que hace la Lambda antes de validar (readText en validation.js): la consulta
  // conserva los saltos de línea y el resto colapsa cualquier espacio, incluido el duro.
  function normalizeFieldValue(fieldName, value) {
    const trimmed = String(value).trim();
    return fieldName === 'consulta'
      ? trimmed.replace(LINE_BREAK_PATTERN, '\n')
      : trimmed.replace(/\s+/g, ' ');
  }

  function validateName(value) {
    if (value.length < 2 || value.length > 80 || !NAME_PATTERN.test(value)) {
      return 'Usá solo letras (mínimo 2).';
    }
    return '';
  }

  function validatePhone(value) {
    const digitCount = value.replace(/\D/g, '').length;
    if (value.length > 25 || !PHONE_PATTERN.test(value) || digitCount < 8 || digitCount > 15) {
      return 'Ingresá entre 8 y 15 números.';
    }
    return '';
  }

  function validateMessage(value) {
    if (value.length < 10 || value.length > 2000) {
      return 'Usá entre 10 y 2000 caracteres.';
    }
    return '';
  }

  function validateFieldValue(fieldName, rawValue, required = false) {
    const value = normalizeFieldValue(fieldName, rawValue);

    if (required && !value) return 'Este campo es obligatorio.';
    if (!value) return '';

    if (fieldName === 'nombre' || fieldName === 'apellido') return validateName(value);
    if (fieldName === 'telefono') return validatePhone(value);

    if (fieldName === 'empresa') {
      if (value.length < 2 || value.length > 120) {
        return 'Ingresá entre 2 y 120 caracteres.';
      }
      return '';
    }

    if (fieldName === 'otroTipoCliente' && (value.length < 2 || value.length > 80)) {
      return 'Ingresá entre 2 y 80 caracteres.';
    }

    if (fieldName === 'consulta') return validateMessage(value);
    return '';
  }

  function validateField(field) {
    return validateFieldValue(field.name, field.value, field.required);
  }

  function fieldContainer(field) {
    return field.closest('.form-field, .field');
  }

  function setFieldError(field, message) {
    const container = fieldContainer(field);
    const errorElement = container?.querySelector('.error-message');

    container?.classList.toggle('error', Boolean(message));
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (!errorElement) return;

    errorElement.textContent = message;
    if (!errorElement.id) errorElement.id = `${field.id || field.name}-error`;
    const otherIds = describedByIds(field).filter(id => id !== errorElement.id);
    setDescribedBy(field, message ? [errorElement.id, ...otherIds] : otherIds);
  }

  function describedByIds(field) {
    return (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
  }

  function setDescribedBy(field, ids) {
    if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
    else field.removeAttribute('aria-describedby');
  }

  // La ayuda de un campo (la del teléfono) se lee siempre, también junto al error.
  function linkFieldHint(field) {
    const hint = fieldContainer(field)?.querySelector('.field-hint');
    if (!hint) return;
    if (!hint.id) hint.id = `${field.id || field.name}-hint`;
    const ids = describedByIds(field);
    if (!ids.includes(hint.id)) setDescribedBy(field, [...ids, hint.id]);
  }

  function populateSelect(select, options) {
    if (!select || select.dataset.optionsReady === 'true') return;

    select.querySelectorAll('option:not([value=""])').forEach(option => option.remove());
    options.forEach(label => {
      const option = document.createElement('option');
      option.value = label;
      option.textContent = label;
      select.appendChild(option);
    });
    select.dataset.optionsReady = 'true';
  }

  function syncOtherClientField(form) {
    const clientType = form.querySelector('[data-client-type-select]');
    const otherContainer = form.querySelector('[data-other-client-field]');
    const otherField = otherContainer?.querySelector('input');
    if (!clientType || !otherContainer || !otherField) return;

    const shouldShow = clientType.value === 'Otro';
    otherContainer.hidden = !shouldShow;
    otherField.disabled = !shouldShow;
    otherField.required = false;
    otherField.removeAttribute('required');
    clientType.setAttribute('aria-expanded', String(shouldShow));

    if (!shouldShow) {
      otherField.value = '';
      setFieldError(otherField, '');
    }
  }

  // Abre cada panel opcional que tenga un campo con error.
  function revealErrors(invalidFields) {
    invalidFields.forEach(field => {
      const optionalGroup = field.closest('details');
      if (optionalGroup) optionalGroup.open = true;
    });
  }

  function validateForm(form) {
    const fields = Array.from(form.querySelectorAll('input:not([type="hidden"]), select, textarea'));
    const invalidFields = fields.filter(field => {
      const message = validateField(field);
      setFieldError(field, message);
      return Boolean(message);
    });

    if (invalidFields.length === 0) return true;

    revealErrors(invalidFields);
    invalidFields[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    // Sin preventScroll el foco corta el desplazamiento suave y el campo queda tapado arriba.
    invalidFields[0].focus({ preventScroll: true });
    return false;
  }

  function getFormValue(formData, fieldName) {
    const value = formData.get(fieldName);
    return typeof value === 'string' ? normalizeFieldValue(fieldName, value) : '';
  }

  function buildPayload(form) {
    const formData = new FormData(form);
    const payload = {
      nombre: getFormValue(formData, 'nombre'),
      apellido: getFormValue(formData, 'apellido'),
      empresa: getFormValue(formData, 'empresa'),
      tipoCliente: getFormValue(formData, 'tipoCliente'),
      otroTipoCliente: getFormValue(formData, 'otroTipoCliente'),
      telefono: getFormValue(formData, 'telefono'),
      // Los selectores del formulario de la home; las demás páginas los mandan vacíos.
      tipoProyecto: getFormValue(formData, 'tipoProyecto'),
      inversion: getFormValue(formData, 'inversion'),
      plazo: getFormValue(formData, 'plazo'),
      tipoSolucion: getFormValue(formData, 'tipoSolucion'),
      consulta: getFormValue(formData, 'consulta')
    };
    const context = deriveCommercialContext();
    if (Object.keys(context).length > 0) payload.context = context;
    return payload;
  }

  function findField(form, fieldName) {
    const field = form.elements.namedItem(fieldName);
    return field && typeof field.value === 'string' ? field : null;
  }

  // Marca los campos que rechazó la Lambda y enfoca el primero. Devuelve si marcó alguno.
  function applyServerErrors(form, errors) {
    const invalidFields = Object.entries(errors || {}).flatMap(([name, message]) => {
      const field = findField(form, name);
      if (!field || typeof message !== 'string') return [];
      setFieldError(field, message);
      return [field];
    });

    revealErrors(invalidFields);
    invalidFields[0]?.focus();
    return invalidFields.length > 0;
  }

  /**
   * El enlace a WhatsApp del estado de error, para que la consulta no se pierda. Lleva el mensaje del
   * enlace a WhatsApp más cercano al formulario, sin la marca de origen que `conversion-tracking.js`
   * le agrega al tocarlo (el texto original queda en `data-rtm-wa-base-text`).
   */
  function whatsappFallbackLink(form) {
    const source = form.closest('section')?.querySelector(WHATSAPP_LINK_SELECTOR)
      || globalScope.document.querySelector(WHATSAPP_LINK_SELECTOR);
    let text = source?.dataset.rtmWaBaseText;
    if (typeof text !== 'string') {
      try {
        text = source ? new URL(source.href).searchParams.get('text') : '';
      } catch (_error) {
        text = '';
      }
    }

    const link = globalScope.document.createElement('a');
    link.href = `${WHATSAPP_URL}?text=${encodeURIComponent(text || WHATSAPP_DEFAULT_TEXT)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.dataset.conversion = 'whatsapp_click';
    link.dataset.conversionPlacement = 'form_error';
    link.textContent = 'Escribinos por WhatsApp';
    return link;
  }

  function setFormStatus(form, message, type = '', { whatsapp = false } = {}) {
    const status = form.querySelector('[data-form-status]');
    if (!status) return null;

    status.textContent = message;
    status.classList.toggle('success', type === 'success');
    status.classList.toggle('error', type === 'error');
    if (whatsapp) status.append(' ', whatsappFallbackLink(form));
    return status;
  }

  // El botón queda deshabilitado mientras envía y el foco se pierde: el resultado lo recupera.
  function focusStatus(status) {
    status.tabIndex = -1;
    status.focus();
  }

  function setSubmitting(button, submitting) {
    if (!button) return;

    const label = button.querySelector('.btn-text');
    const loadingLabel = button.querySelector('.btn-loading');
    button.classList.toggle('loading', submitting);
    button.disabled = submitting;
    if (submitting) button.setAttribute('aria-busy', 'true');
    else button.removeAttribute('aria-busy');

    if (label && loadingLabel) {
      // Inline, porque "Enviando..." empieza con display:none inline y no todas las hojas lo pisan.
      label.style.display = submitting ? 'none' : '';
      loadingLabel.style.display = submitting ? '' : 'none';
    } else if (submitting) {
      button.dataset.defaultLabel = button.textContent;
      button.textContent = 'Enviando...';
    } else if (button.dataset.defaultLabel) {
      button.textContent = button.dataset.defaultLabel;
    }
  }

  function showSuccess(form) {
    const popup = document.getElementById('popup-overlay');
    if (popup) {
      popup._rtmReturnFocus = document.activeElement;
      popup.classList.add('show');
      popup.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      globalScope.requestAnimationFrame?.(() => popup.querySelector('.popup-close')?.focus());
      return;
    }

    const status = setFormStatus(form, 'Consulta enviada correctamente. Nos pondremos en contacto a la brevedad.', 'success');
    if (status) focusStatus(status);
  }

  function resetForm(form) {
    form.reset();
    syncOtherClientField(form);
    form.querySelectorAll('input, select, textarea').forEach(field => editedFields.delete(field));
    form.querySelectorAll('[aria-invalid]').forEach(field => setFieldError(field, ''));
    // El reset vacía la solución que eligió la URL; se repone para que coincida con "Estás consultando por".
    applyQueryPrefill(form);
  }

  /**
   * Envía la consulta y traduce cualquier resultado a `{ ok: true }` o a
   * `{ ok: false, reason, message, fields }`. `message` es sólo el texto de la Lambda, que está en
   * español; el de fetch ("Failed to fetch", "Load failed") y el de API Gateway nunca se muestran.
   */
  async function sendInquiry(payload) {
    const controller = new AbortController();
    const timeoutId = globalScope.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
        credentials: 'omit',
        signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success === true) return { ok: true };

      return {
        ok: false,
        reason: `http_${response.status}`,
        message: typeof result.error === 'string' ? result.error : '',
        fields: result.fields
      };
    } catch (error) {
      return { ok: false, reason: error.name === 'AbortError' ? 'timeout' : 'network', message: '' };
    } finally {
      globalScope.clearTimeout(timeoutId);
    }
  }

  async function submitForm(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const submitButton = form.querySelector('[type="submit"]');
    setFormStatus(form, '');
    markFormStarted(form);

    if (!validateForm(form)) {
      const fields = Array.from(form.querySelectorAll('[aria-invalid="true"]'))
        .map(field => field.name)
        .filter(Boolean);
      trackConversion('form_error', {
        ...trackingContext(form),
        action: 'validation',
        component: fields.join(',')
      });
      return;
    }

    setSubmitting(submitButton, true);
    const outcome = await sendInquiry(buildPayload(form));
    setSubmitting(submitButton, false);

    if (outcome.ok) {
      trackConversion('form_success', trackingContext(form));
      resetForm(form);
      showSuccess(form);
      return;
    }

    trackConversion('form_error', {
      ...trackingContext(form),
      action: `submission_${outcome.reason}`
    });

    // Un rechazo con campos marcados se corrige en el formulario. Cualquier otra falla ofrece
    // WhatsApp: la consulta ya está escrita y no tiene que perderse.
    const fieldsMarked = applyServerErrors(form, outcome.fields);
    const message = outcome.message || FAILURE_MESSAGES[outcome.reason] || FAILURE_MESSAGES.http;
    const status = setFormStatus(form, message, 'error', { whatsapp: !fieldsMarked });

    if (!status) globalScope.alert(message);
    else if (!fieldsMarked) focusStatus(status);
  }

  function initializeForm(form) {
    if (form.dataset.contactFormReady === 'true') return;
    form.dataset.contactFormReady = 'true';

    configureOptionalFields(form);
    populateSelect(form.querySelector('[data-solution-select]'), SOLUTION_OPTIONS);
    populateSelect(form.querySelector('[data-client-type-select]'), CLIENT_TYPE_OPTIONS);
    applyQueryPrefill(form);
    syncOtherClientField(form);

    form.addEventListener('focusin', () => markFormStarted(form), { once: true });

    form.querySelector('[data-client-type-select]')?.addEventListener('change', () => {
      syncOtherClientField(form);
    });

    form.querySelectorAll('input, select, textarea').forEach(field => {
      linkFieldHint(field);
      // Al salir de un campo se valida sólo si se editó o ya estaba marcado: recorrer el
      // formulario con Tab no debe llenarlo de "obligatorio".
      const revalidate = () => {
        if (editedFields.has(field) || field.getAttribute('aria-invalid') === 'true') {
          setFieldError(field, validateField(field));
        }
      };

      field.addEventListener('input', () => {
        if (field.name === 'telefono') field.value = sanitizePhoneInput(field.value);
        editedFields.add(field);
        if (field.getAttribute('aria-invalid') === 'true') setFieldError(field, validateField(field));
      });
      field.addEventListener('blur', revalidate);
      field.addEventListener('change', () => {
        editedFields.add(field);
        revalidate();
      });
    });

    form.addEventListener('submit', submitForm);
  }

  function initializeAllForms() {
    document.querySelectorAll('[data-contact-form]').forEach(initializeForm);
  }

  const publicApi = {
    deriveCommercialContext,
    normalizeFieldValue,
    requestedSolution,
    sanitizeContextValue,
    sanitizePhoneInput,
    validateFieldValue,
    validateMessage,
    validateName,
    validatePhone
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = publicApi;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeAllForms);
    } else {
      initializeAllForms();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
