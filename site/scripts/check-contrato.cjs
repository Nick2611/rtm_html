// Compara lo que ven Google Ads, GA4 y Google Search entre dos builds, y revisa todos los enlaces internos.
// node scripts/check-contrato.cjs <build de referencia> <build nuevo>
const fs = require('fs'), path = require('path');
const [ref, nuevo] = process.argv.slice(2).map(p => path.resolve(p));
const ESQUEMA = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const paginas = dir => fs.readdirSync(dir, { recursive:true }).map(String)
  .filter(f => f.endsWith('.html') && /^(productos\/)?[\w-]+\.html$/.test(f) && !/^(catalogo|formulario)/.test(f)).sort();
const limpio = s => s?.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const leer = (dir, f) => {
  const crudo = fs.readFileSync(path.join(dir, f), 'utf8'), html = crudo.replace(/<!--[\s\S]*?-->/g, '');
  const tags = html.match(/<[a-z][^>]*>/gi) || [];
  return { html,
    title: limpio(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]),
    description: limpio(attr(tags.find(t => /name="description"/.test(t)) || '', 'content')),
    canonical: attr(tags.find(t => /rel="canonical"/.test(t)) || '', 'href'),
    robots: attr(tags.find(t => /name="robots"/.test(t)) || '', 'content'),
    h1: limpio(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]), h1s: (html.match(/<h1[\s>]/g) || []).length,
    schema: [...html.matchAll(ESQUEMA)].map(m => { try { return JSON.parse(m[1])['@type']; } catch { return 'JSON roto'; } }).sort().join(','),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])),
    eventos: tags.filter(t => /data-conversion="/.test(t)).map(t => ['data-conversion', 'data-conversion-placement', 'data-context'].map(a => attr(t, a) || '').join('|')),
    waSinMedir: tags.filter(t => /href="https:\/\/wa\.me\//.test(t) && !attr(t, 'data-conversion')).length,
    medicion: ['conversion-tracking.js?v=', 'AW-18364923277', 'G-6BP4Y1KSSK', 'xvo6v2qw7h', '1666229321733217'].filter(x => crudo.includes(x)).length,
    enlaces: tags.filter(t => /^<a\s/i.test(t)).map(t => attr(t, 'href')).filter(Boolean).map(h => h.replace(/&#38;|&amp;/g, '&')),
    viejo: /css\/(styles|products|navbar)\.css|js\/products\.js|js\/navbar\.js/.test(html) };
};
const ANCLAS = { 'index.html':['about','clientes','contacto','servicios'], 'guia.html':['guia-productos'] };
const landing = ['modelos-title', 'proceso-title', 'cotizar'];
// Diferencias decididas el 2026-12-25. Cualquier otra es una falla.
const ACEPTADAS = {
  // "Consultar por WhatsApp" junto a los formularios.
  'index.html':['whatsapp_home_final||home'],
  // La cabecera vieja iba al formulario; la nueva abre WhatsApp y se mide.
  'proyectos.html':['whatsapp_header||proyectos'],
  '404.html':['whatsapp_header||404', 'recovery_404|nosotros|', 'recovery_404|clientes|', 'phone_footer||404'],
  'guia.html':['whatsapp_header||guide', 'whatsapp_guide_helper||guide', 'whatsapp_click|guide_ficha|guide'],
  'privacidad.html':['whatsapp_header||privacidad'],
  // Los agregaba js/products.js en el navegador; ahora están en el HTML.
  'productos.html':['whatsapp_header||productos', 'product_detail_click|product-card|', 'whatsapp_click|special-footer|special-footer', 'form_cta_click|special-footer|special-footer',
    'whatsapp_click|model-detail|model-detail', 'form_cta_click|model-detail|model-detail'],
  'servicios.html':['whatsapp_click|services_eleccion|services', 'whatsapp_click|services_instalacion|services', 'whatsapp_click|services_tecnico|services', 'phone_footer||services', 'whatsapp_services_final||servicios'],
};
let fallas = 0; const falla = (f, m) => { fallas++; console.log(`FALLA ${f}: ${m}`); };
const nuevas = Object.fromEntries(paginas(nuevo).map(f => [f, leer(nuevo, f)]));
for (const f of paginas(ref)) {
  const a = leer(ref, f), b = nuevas[f]; if (!b) { falla(f, 'la página ya no existe'); continue; }
  for (const k of ['title', 'description', 'canonical', 'robots', 'h1', 'schema']) if (a[k] !== b[k]) falla(f, `${k}\n    antes: ${a[k]}\n    ahora: ${b[k]}`);
  if (b.h1s !== a.h1s || b.h1s > 1) falla(f, `${b.h1s} H1`);
  if (b.medicion < a.medicion) falla(f, `faltan tags de medición (${b.medicion} de ${a.medicion})`);
  const A = new Set(a.eventos), B = new Set(b.eventos);
  const nota = e => ACEPTADAS[f]?.includes(e);
  for (const e of A) if (!B.has(e) && !nota(e)) falla(f, `falta el evento ${e}`);
  for (const e of B) if (!A.has(e) && !nota(e)) falla(f, `evento nuevo ${e}`);
  const anclas = f.startsWith('productos/') ? [...landing, ...[...a.ids].filter(i => /^modelos-/.test(i))] : ANCLAS[f] || [];
  for (const i of anclas) if (a.ids.has(i) && !b.ids.has(i)) falla(f, `falta el ancla #${i}`);
}
let enlaces = 0;
for (const [f, p] of Object.entries(nuevas)) {
  if (p.viejo) falla(f, 'carga el diseño viejo');
  if (p.waSinMedir) falla(f, `${p.waSinMedir} enlaces a WhatsApp sin data-conversion: Google Ads no los cuenta`);
  for (const h of p.enlaces) {
    if (/^(https?:|mailto:|tel:)/.test(h)) continue; enlaces++;
    const u = new URL(h, `https://x/${f}`), destino = u.pathname === '/' ? 'index.html' : u.pathname.slice(1), d = nuevas[destino];
    if (!d) { if (!fs.existsSync(path.join(nuevo, destino))) falla(f, `enlace roto ${h}`); else if (destino.endsWith('.html')) falla(f, `enlace al diseño viejo ${h}`); continue; }
    if (u.hash && u.hash !== '#' && !/^#ficha-/.test(u.hash) && !d.ids.has(decodeURIComponent(u.hash.slice(1)))) falla(f, `el ancla de ${h} no existe`);
  }
}
console.log(`${Object.keys(nuevas).length} páginas, ${enlaces} enlaces internos, ${fallas} fallas`);
process.exitCode = fallas ? 1 : 0;
