# Sitio RTM en Astro

Refactor del front de pantallasledrtm.com. Las páginas nuevas salen de Astro; el resto del sitio actual se
sirve tal cual por los symlinks de `public/` hasta que se migre.

```
npm install
npm run dev      # http://localhost:4321/productos/pantallas-led.html
npm run build    # dist/ = sitio completo, validable con la suite
```

## Condiciones del refactor (no negociables)

1. **Textos cortos.** Títulos de pocas palabras, una frase corta de apoyo, CTAs de 1 a 3 palabras.
   Especificaciones como datos sueltos, nunca oraciones. Nada de dos oraciones seguidas ni de párrafos.
   Nadie lee la página (79 % mobile, ~50 s por visita): si no se lee, no va. Ante la duda, cortar.
2. **Contrato con Google Ads, tracking y SEO.** No cambian sin aprobación:
   - URLs `/productos/<slug>.html`, `title`, `meta description`, `canonical` y el texto del H1.
   - Anclas `#modelos-title`, `#proceso-title`, `#cotizar` (sitelinks de Ads).
   - `data-conversion`, `data-conversion-placement`, `data-context` de cada botón.
   - WhatsApp siempre como `<a href="https://wa.me/...">` real, con texto prellenado corto y contextual.
   - `conversion-tracking.js` cargado con `?v=` y los tags del `<head>` con guard de hostname (los pone `Base.astro`).
   - Links al catálogo `productos.html?cat=&sub=&model=`.
3. **Sistema visual** (`src/styles/continuo.css`): el rojo va sólo en el punto del H1, en lo que está elegido o es la página actual y en los errores; verde sólo en los
   íconos de WhatsApp; todo redondeado (14/20 px, la ficha 28, botones pill); Inter Tight. Los bordes separan ítems de una misma lista: no
   encierran tarjetas. Ningún botón ni componente lleva un borde o contorno rojo: el foco es de tinta y se
   dibuja sólo al navegar con el teclado (C17).
4. **Imágenes** (decisión de Nicolás del 25/12/2026, ver `docs/imagenes/direccion.md`). Las portadas de producto son
   escenas generadas a partir de los equipos reales. En Proyectos e Instalaciones van sólo fotos reales de obras de
   RTM, restauradas pero sin inventar nada. Una escena generada nunca lleva epígrafe de obra, cliente ni lugar.
   Todas se piden por `src/lib/fotos.ts`.
5. **Movimiento** con propósito, sobre `transform` y `opacity`, y siempre bajo `prefers-reduced-motion`. CSS primero; JS sólo
   para la pantalla 3D de la home, los carruseles y las fichas. Nunca secuestrar el scroll.
   **La cinta de clientes nunca se frena** con el puntero, un clic ni un toque (prueba C15). La pantalla de la home da un giro de 360°.
   Build con `cssMinify: 'esbuild'` (lightningcss rompe `animation-timeline`).
6. **Accesible para 50+**: texto ≥ 17 px, contraste AA medido, blancos de toque grandes.
7. **Menos interfaz** (auditoría del 25/12/2026). Un dato aparece una vez por página: si el rótulo del grupo dice
   "Interior", la tarjeta no lo repite (`usoEn` en `src/lib/fichas.ts`). Sin contadores ni bajadas que no ayuden a
   decidir. Una palabra por cosa: "proyectos", "modelos", "Consultar", "Pedir cotización", "Completar formulario".
   Lo que la persona elige queda en el hash (`#espacio=`, `#elegir=`, `#buscar=`, con `src/scripts/sitio/hash.ts`), nunca en
   `location.search`, que es de Google Ads.

## Cómo se arma una landing de producto

Un archivo por landing en `src/data/landings/<slug>.ts` (ver `pantallas-led.ts` y el tipo en `src/lib/landing.ts`).
La plantilla `src/pages/productos/[slug].astro` pone la estructura, las anclas y el tracking. Los modelos salen de
`data/products.json` por `category`. Todas cierran con el mismo formulario en `#cotizar`
(`src/components/landings/Contact.astro`), con WhatsApp al lado. Al agregar una landing, borrar su symlink de `public/productos/`.

## Validación

```
node <worktree qa>/qa/run.mjs --root site/dist [--skip-lighthouse]
```
La línea base de la suite viene de `feat/whatsapp-ref-code`: comparar contra una corrida sobre `main`, no leer
el total a secas. Cualquier chequeo `contract` que pase en `main` y falle en `dist` es una regresión.

Las pruebas de este sitio, sobre un build (`npx astro build`). Necesitan `playwright` en `NODE_PATH` y ninguna envía
el formulario: la dirección de producción queda interceptada.

| Archivo | Qué cubre |
|---|---|
| `DIST=dist node scripts/check-continuo.cjs` | La home en 15 tamaños, Chrome y WebKit. Corre también `check-home-ui.cjs` |
| `DIST=dist node scripts/check-visores.cjs` | Todas las fotos ampliadas: pasar, girar el teléfono y Atrás. También volver a una página en el mismo lugar |
| `node scripts/check-form.cjs dist` | El formulario en la home y en las ocho landings, y que el correo diga de qué página salió |
| `node scripts/check-contrato.cjs <html de referencia> dist` | URLs, títulos, anclas, eventos y enlaces contra la versión anterior |
