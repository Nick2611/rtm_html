# Ejecución en dos paquetes

[Patrones, medidas y plantilla](00-sistema.md) · [Diseño de Pantallas LED](pantallas-led.md). Las rutas parten de `site/` en `proto/astro-continuo`. Este documento planifica cambios futuros. No se implementó el rediseño.

## Estado verificado

El build local genera 11 páginas Astro. Hay siete productos en `src/data/landings/` y una página independiente para Pantallas LED. La home, el catálogo y Proyectos completan el build. La revisión de las nueve páginas de referencia cubrió 393 × 852, 1440 × 900 y 2000 × 1160. La plantilla actual deja 1184 px para modelos incluso a 2000 y expande cada grupo unitario a ese ancho. En 393 muestra tarjetas apiladas. Pantallas usa Montserrat, una demo propia y un catálogo plegado. La home usa Inter Tight y una lista vertical.

**Letreros LED queda fuera del rediseño.** No hay página Astro ni dato que la genere. `public/productos/letreros-led.html` es un enlace simbólico a `../productos/letreros-led.html` visto desde site. El HTML documenta la baja del 15/09/2026 por consultas de cartelería tradicional. Conservar symlink, URL, `noindex, follow`, canonical de Pantallas, `location.replace` con query y hash, meta refresh y enlace manual. Verifiqué con Chrome que `/productos/letreros-led.html?gclid=ficticio#modelos-outdoor` llegó a Pantallas con ambos parámetros de navegación y tres modelos exteriores. El fallback sin JS apunta a la URL simple. Reactivar la oferta requiere una decisión comercial aparte.

## Fase 0 · integrador, antes de A y B

**Propiedad exclusiva del integrador.** Crear `src/styles/landing.css`, `src/components/landings/Steps.astro`, `src/components/landings/Clients.astro` y `src/components/landings/Dock.astro`. Adaptar `src/components/Hero.astro`, único consumidor actual en la plantilla. En esta fase no borrar componentes que usan las páginas actuales. Estos cinco archivos quedan congelados al abrir el paralelo.

1. Leer AGENTS y README, revisar `git status --short`, `git diff` y `git diff --cached`. Proteger los cambios existentes en `src/styles/home.css`, `src/components/home/Services.astro`, `src/scripts/home/pantalla.ts` y `scripts/check-home-ui.cjs`. Sin restaurar, limpiar ni guardar cambios ajenos en stash. Guardar fuera del árbol versionado una línea base de capturas y del HTML compilado de cada ruta antes de cambiar el código. Registrar los enlaces medidos por URL, evento, placement, contexto y destino, incluida la cantidad de apariciones.
2. **Compartir CSS mientras la home esté protegida.** En `landing.css` importar `./home.css` en una capa de cascada de baja prioridad, con las reglas de producto fuera de la capa. Así se comparte la fuente y los patrones sin escribir en la home ni copiar declaraciones. Encapsular las diferencias en clases de landing. No montar elementos de la escena. Evitar colisiones de `.story`, `.catalog`, `.track`, `.intro`, `#menu`, `.actions`, `.contact` y estilos globales de diálogos, header y pie. Restituir explícitamente los CTA en anchos extremos, el menú propio de B y el alto del mensaje obligatorio. En B anular `pointer-events:none` y la grilla heredada de `.catalog`, o cambiar esa clase manteniendo `#modelos`. Revisar el estilo de `ContactForm.astro` fuera de capa, que tiene prioridad sobre el CSS importado. Aplicar las correcciones necesarias en `landing.css` con prefijo `#cotizar`. Validar que no se descarguen texturas de la escena. El costo temporal es CSS de home sin uso. La extracción selectiva a `src/styles/continuo.css` detallada en el sistema es una mejora posterior cuando se pueda editar la home, fuera de A y B. Al hacerla reemplazar el import por el común y exigir paridad visual de la home.
3. **Fijar la interfaz compartida.** Hero conserva las props actuales de la plantilla. Acepta `crumbs` y `sub` opcionales, `title` como arreglo, `lead`, `context`, `quoteHref`, `catalogHref?`, `image`, `focus?`, más `imageAlt?`, `headingId?` y `quoteLabel?`. Mantener por defecto «Pedir cotización» y permitir «Cotizar por WhatsApp». Reservar `.intro .actions` para el observador. Mantener el HTML operativo en A al cambiar Hero, sin alterar rutas ni datos. Steps recibe `title`, `steps` y `lead?`, emite `#servicios`, `.steps` y `h2#proceso-title`. Clients recibe `id`, `titleId`, `title` y `logos: {src,alt}[]`. Cada familia adapta su arreglo al llamar. Dock recibe `context`, `advice` y `product`, usa `wa` de site, clase `.quick`, nombre accesible por producto y el placement de landing. Usar `src/components/Icon.astro` en los componentes comunes.
4. Centralizar en Dock el comportamiento que hoy tiene QuickWhatsApp. Observar acciones del hero, `.models__cta` de A, `.inquiry` de B y acciones finales. Ocultar durante menú y diálogo. Al pie, priorizar que quede disponible sin solapar enlaces, incluso con viewport alto. No importar el Dock de home. Ningún control nuevo. Reutilizar los módulos de página que manejan foco, selección y navegación.
5. Ejecutar los controles comunes. Comparar home, catálogo y Proyectos con la línea base y confirmar que los contratos del Hero sigan intactos. Comunicar la interfaz congelada y liberar los dos paquetes juntos. Si aparece un problema compartido durante el paralelo, lo resuelve únicamente el integrador.

## A · Claude Opus 5.5 · siete páginas de plantilla

**Archivos propios** · `src/pages/productos/[slug].astro`, nuevo `src/styles/landing-modelos.css`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/lib/landing.ts` y los siete archivos `src/data/landings/<slug>.ts` de la tabla. Editar datos solo para las diferencias indicadas. Sin cambios en `global.css`, `src/lib/menu.ts`, `src/lib/landings.ts`, `data/products.json`, `src/components/Dock.astro`, catálogo o Proyectos.

| Ficha | Grupos con modelos | Filas esperadas hoy | Caso que debe resolver |
|---|---|---|---|
| [Iluminación profesional](iluminacion-profesional.md) | beam, 3en1, barras-moviles, flashes | 2 + 2 + 1 + 1 | Beam sin datos vacíos y dos grupos unitarios |
| [LED Trucks](led-trucks.md) | ninguno | 0 | Dos figuras de oferta y ningún enlace de ficha |
| [Pisos LED](pisos-led.md) | modelos | 3 | Atributos distintos sin huecos |
| [Pórticos](porticos.md) | modelos | 3 | Rangos largos, solo clientes como prueba |
| [Soluciones](soluciones.md) | unidades-colectivos, disenos-especiales | 2 + 1 | Nota 4G limitada a luneta |
| [Tótems](totems.md) | indoor, outdoor | 2 + 2 | Simple y doble cara identificables |
| [Tour Series](tour-series.md) | indoor, outdoor | 5 + 4 | Curvas y mantenimiento frontal identificables |

1. Importar el CSS común y luego el propio en la ruta, retirar allí la dependencia de estilos generales. Conservar imports de `Base` y datos, llamar a los cuatro componentes acordados. Pasar las props de tema y viewport. Mantener `main#contenido` enfocable. Las variantes de Header y Footer se activan por prop optativa solo en esta plantilla. Conservar valores por defecto y todos los contratos de sus otros consumidores. Desactivar contracción, espaciador y fallback de scroll únicamente en la variante nueva. Mantener la navegación del panel y Atrás en el teléfono.
2. Reemplazar las tarjetas por filas según el sistema. Exponer el slug de modelo en `ModelCard` si se necesita para resolver variantes. Usar datos tipados por slug, sin deducir propiedades por letras del código ni analizar prosa automáticamente. Conservar `shortSpec`, categorías, orden, anchors y href generados por `modelGroups`. Si hay que apartar una especificación común, conservarla en el grupo y comprobar igualdad antes de quitarla de las filas. En Tótems mantener el máximo de tres datos por fila. Si Protección deja de ser común, indicar las caras en el nombre y volver a mostrar Protección en cada fila. No cambiar el resultado de menú para Pantallas.
3. Ordenar fotografías y clientes, filtrar las repeticiones indicadas en cada ficha, conservar `projects.items` como fuente. Mantener las imágenes originales referenciadas por SEO. Pasar al proceso numerado y cierre por WhatsApp sin formulario. Ajustar el pie sin cambiar contactos ni eventos.
4. Correr controles comunes. En cada tamaño validar las 28 filas en total, las 28 URL de catálogo completas y una acción por fila. Abrir los destinos de grupo desde el menú. En grupos únicos comprobar `#modelos-title`. Validar la excepción de Trucks, la foto completa de Pórticos y que el nombre más largo no empuje la ficha fuera del ancho. Revisar también `/productos.html` y `/proyectos.html` en móvil y escritorio.

**Riesgos.** Los estilos con scope de Header y Footer pueden prevalecer sobre la capa común. Comprobar valores efectivos de fuente, color, posición y estado abierto. `landing.ts` también alimenta al menú. Mantener los campos y resultados anteriores para los demás consumidores. La falta de foto de obra no justifica atribuir una instalación a un cliente.

## B · Claude Fable 5.2 · Pantallas LED

**Archivos propios** · `src/pages/productos/pantallas-led.astro`, `src/styles/pantallas-led.css`, `src/data/pantallas-led.ts`, `src/data/pantallas-led/casos.ts`. Bajo `src/components/pantallas-led/` corresponden `Header.astro`, `Casos.astro`, `Catalog.astro`, `Installations.astro`, `Contact.astro`, `Footer.astro`, `Sprite.astro` e `Icon.astro`. Bajo `src/scripts/pantallas-led/` corresponden `menu.ts`, `casos.ts`, `catalogo.ts`, `carrusel.ts` y `visor.ts`. Retirar al final, tras comprobar referencias, los locales `Hero.astro`, `Services.astro`, `QuickWhatsApp.astro` y `src/scripts/pantallas-led/pared.ts`. Conservar `WhatsApp.astro`, `whatsapp.ts`, `dialogo.ts` y las fuentes de modelos, instalaciones y logos.

1. Aplicar [el diseño propio](pantallas-led.md) con CSS común y luego CSS específico. Quitar Montserrat, resets duplicados, reglas de la pared y correcciones posteriores que ya no apliquen. Conservar sprites funcionales, identificadores y variables que todavía usan los scripts. Usar Hero común con `headingId="title"`, sin migas ni tramo extra. Evitar dos H1 o dos instancias del mismo acceso fijo.
2. Reordenar casos y catálogo. Mantener selección, mensajes, notas y diálogo. Alinear los destinos del catálogo con el H2 externo al desplegable en el CSS y conservar la reapertura por hash. Comprobar que tanto el clic en la imagen como el texto del mismo disparador abran la galería. Revisar la referencia que usa `casos.ts` para cambiar el recuento. Conservar índices al filtrar. Unificar el ritmo visual de las filas con A sin perder los botones de ficha locales.
3. Conservar un carrusel de instalaciones, luego Clients y Steps. Migrar la parte visual del visor a CSS sin romper su foco, gestos ni pausa de video. Quitar las dos listas animadas de logos. Conservar los contratos de Contact y Footer. No editar `ContactForm.astro`, el slot, el script, el backend ni las pruebas.
4. Correr controles comunes. En los tres tamaños probar los tres espacios, la galería de cinco medios, los dos casos de foto única, cada filtro y las seis fichas. Probar consulta por caso, ficha, cierre y formulario con red externa interceptada. Alternar casos antes y después de escribir. Abrir opcionales, provocar errores y revisar estados, privacidad, selects y teclado. Comprobar que el dock reaparezca al final (E4-dock-visible) y que no quede tapado el botón de cierre del visor.

**Riesgos.** Hay dos `landing_modelos` válidos. Eliminar cualquiera pierde una conversión. Eliminar `.details-main` sin modificar `catalogo.ts` rompe la apertura por hash. Un cambio de clase del Dock rompe `menu.ts`. Mezclar selectores de la home con el formulario por defecto puede ocultar el mensaje, achicarlo o cambiar su obligatoriedad visual.

## Controles comunes de fase 0, A, B e integración

Ejecutar desde `site/`. En un checkout compartido los agentes editan en paralelo y coordinan los builds por turno para que ninguno limpie `dist/` durante las pruebas del otro. Si usan copias independientes, partir de la misma fase 0 con la home terminada. Los puertos de preview son 4376 para A y 4377 para B, nunca 4322.

```sh
git diff --check
node --check scripts/check-continuo.cjs
node --check scripts/check-home-ui.cjs
node --check scripts/check-form.cjs
npx astro build
node --test public/js/conversion-tracking.test.js
node scripts/check-form.cjs
node scripts/check-continuo.cjs
```

Playwright no figura en las dependencias de site. Usar el que ya está instalado junto con Chrome y WebKit. En esta máquina funcionó el siguiente ajuste de sesión antes de los dos últimos comandos, sin instalar nada.

```sh
export NODE_PATH="$HOME/.npm/_npx/e41f203b7505f1fb/node_modules"
node -p "require.resolve('playwright')"
```

`check-continuo.cjs` ejecuta `check-home-ui.cjs` en ambos motores. Para repetir solo esa parte usar `SOLO=hallazgos node scripts/check-continuo.cjs`. El archivo de hallazgos por sí solo exporta una función. No pasar rutas de producto al chequeo de la home. `check-form.cjs` cubre home y Pantallas con validación de Lambda y llamadas externas interceptadas. No enviar consultas reales. En la referencia de este diseño pasaron la compilación, 44 pruebas de tracking, 138 de formulario y la suite de la home incluida la de hallazgos. Ninguna prueba local necesita cambiar. No hay otro runner específico de landings en `site/scripts/`.

Para revisión manual local usar el comando correspondiente en primer plano y detener con Ctrl+C en esa misma terminal. `--ignore-lock` evita reutilizar el servidor del usuario. No usar `astro preview stop` global.

```sh
npx astro preview --ignore-lock --host 127.0.0.1 --port 4376
# En la terminal de B
npx astro preview --ignore-lock --host 127.0.0.1 --port 4377
```

### Contratos que debe comparar cada agente

| Evento | Placement | Destino e instancias por página |
|---|---|---|
| whatsapp_click | landing_header | Una, advice |
| whatsapp_click | landing_hero | Una, quote |
| content_cta_click | landing_hero_catalogo | Una a #modelos-title salvo Trucks, que tiene cero |
| whatsapp_click | landing_modelos | A una al final de la oferta, B dos en el DOM entre consulta del caso y diálogo |
| whatsapp_click | landing_final | Una, quote |
| content_cta_click | landing_final_proyectos | Una a /proyectos.html, en el cierre de A o el pie de B |
| whatsapp_click | landing_footer | Una, advice |
| whatsapp_click | landing_persistent | Una, advice |
| phone_footer y email_footer | Sin placement | Un tel y un mailto, respectivamente |

- En todas las filas `data-context` es el slug, incluidos teléfono y correo. Comparar conjuntos con multiplicidad y ubicación contra el build inicial. WhatsApp sigue siendo `<a href="https://wa.me/...">` con texto prellenado, `target` y `rel`. No copiar los nombres de evento de home. Verificar la limpieza de `data-rtm-wa-base-text` en enlaces dinámicos. Ningún dato de formulario, texto libre, teléfono, identificador de anuncio o query a Clarity. Conservar máscara y la lista permitida de página, sección, producto, categoría, origen y estado técnico.
- Comparar `/productos/<slug>.html`, `title`, descripción, canonical, OG, BreadcrumbList y el texto del único H1 normalizando solo espacios. Preservar guard de hostname de Clarity, Google y Meta en `Base.astro`. El HTML efectivo usa `conversion-tracking.js?v=20260917-ref-review1`, aunque los datos declaren otra versión. No corregir esa diferencia de paso. Mantener `contact-form.js?v=20261213-form2` donde ya existe. Verificar assets modificados con hash de Astro o versión para evitar caché vieja.
- Abrir `#modelos-title`, `#proceso-title`, `#cotizar` y enlaces de subgrupo al cargar, por clic y con Atrás. Verificar id único, título visible al terminar el movimiento y ausencia de recortes. Conservar `/productos.html?cat=<cat>&sub=<sub>&model=<model>`. Comprobar el salto al contenido, orden de Tab, Enter, Escape, foco visible y devuelto, estados ARIA y navegación sin mouse.
- Repetir 393 × 852, 1440 × 900 y 2000 × 1160 con tema claro y oscuro, movimiento normal y reducido. Complementar con 320 × 568, 844 × 390 táctil, 850/851, 1199/1200 y zoom 200 %. Revisar formulario, pie y menús con fuente ampliada. Cero desborde horizontal del documento, todo texto legible ≥17 px, contraste medido, controles ≥44 px, ninguna acción cubierta al recorrer o enfocar. Revisar fallos sin JS y sin fuente web. Confirmar un único acceso persistente, una sola serie de logos, una acción por fila y ningún CTA comercial agregado.

## Integración final · integrador

1. Revisar por archivo la propiedad anterior, comprobar que la home conserva los cuatro cambios originales y que A y B consumen la misma base. Revisar las ocho URLs desde la home y el menú del catálogo, incluidas las categorías con un único grupo y el redirect de Letreros. Repetir todos los controles sobre el build conjunto. Comprobar que catálogo y Proyectos no heredaron estilos de las landings.
2. Aplicar la suite externa indicada por README desde `site/` si se dispone del checkout de QA. La rama local registrada es `qa/refactor-suite`. Con `QA` apuntando a ese worktree y `MAIN` al árbol de referencia de main ya disponible, comparar ambas corridas bajo las mismas condiciones.

   ```sh
   node "$QA/qa/run.mjs" --root "$MAIN" --skip-lighthouse
   node "$QA/qa/run.mjs" --root "$PWD/dist" --skip-lighthouse
   node "$QA/qa/run.mjs" --root "$PWD/dist"
   ```

   Todo `contract` verde en main debe seguir verde en dist. Registrar diferencias conocidas de la base de `feat/whatsapp-ref-code`. No aceptar una caída porque el total mejore. No se ejecutó esa suite externa en esta entrega limitada a site. Si alguna prueba externa comprueba la demo anterior o catálogo inicialmente cerrado, documentar la aserción precisa y acordar su sustitución por comprobación de foto y apertura por ancla antes de cambiarla. No relajar contratos.
3. Verificar `git diff --check`, revisar archivos nuevos y versiones, retirar únicamente los servidores y pestañas de prueba propios y entregar evidencia por ruta, ancho y motor, incluyendo cualquier limitación. Sin publicación, cambios de rama ni commits por este plan.
