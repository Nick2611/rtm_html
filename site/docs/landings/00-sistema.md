# Sistema de las landings de producto

Diseño para las ocho rutas Astro. [Plan y pruebas](plan.md) · [Pantallas LED](pantallas-led.md). Las siete fichas restantes heredan la plantilla de este documento. Todas las rutas de archivos parten de `site/`. Los esquemas representan orden y jerarquía. Los rótulos abreviados de los dibujos no reemplazan el texto publicado.

## Qué se toma de la home terminada

Se relevó el árbol de trabajo, incluidos los últimos cambios de `src/styles/home.css`, `src/components/home/Services.astro`, `src/scripts/home/pantalla.ts` y `scripts/check-home-ui.cjs`. Las medidas que siguen corresponden a esa versión. En las referencias a componentes de la home se sobreentiende `src/components/home/`.

| Variable o regla de home.css | Claro | Oscuro mediante prefers-color-scheme |
|---|---|---|
| `--paper` / `--ink` | #f8f8f7 / #141416 | #141416 / #f8f8f7 |
| `--gray` / `--line` | #59595f / #d5d5d6 | #bcbcc2 / #434345 |
| `--soft` / `--field` | #e9e9e8 / #8a8a8f | #303035 / #6c6c71 |
| `--red`, punto de título y foco | #e84a45 | #e84a45 |
| `--green`, glifo WhatsApp sobre botón de la home | #25d366 | #096f36 |
| `.dock .i-whatsapp` | #08763a | #55c781 |
| Error de campo y estado | #ae2722 | #ff9895 |

**Aplicación del README.** Mantener bandas alternadas de bajo contraste en las páginas de producto. Portada en `paper`, oferta en `soft`, prueba en `paper`, proceso en `soft`, contacto en `paper` y pie en `soft`. La superficie cambia a todo el ancho, con el mismo eje interior. Un solo rojo de marca, reservado a puntos y foco. Para los CTA usar tinta sobre papel o la inversión, con glifo heredado. Verde exclusivamente en el acceso fijo de WhatsApp. Mantener los radios documentados de 14 px para controles de formulario, 20 para fotos, 28 para el diálogo grande y pastilla para botones comerciales. La home usa 8 px en botones y campos, 12 en fotos y diálogo y 6 en miniaturas oscuras. El CSS general actual declara 10/12/18. Aplicar las diferencias de las landings mediante variables locales. Nada de redondear secciones ni de dar fondo a cada fila.

### Tipografía y ritmo

| Origen | Medida de referencia | Aplicación |
|---|---|---|
| `:root`, `p` | Inter Tight Variable local, Arial, sans-serif, 470, 100%/1.5. Párrafo a −.012em, gris, ajuste pretty | Dejar raíz en 100%. Piso explícito `max(17px,1.0625rem)` en texto de producto, etiquetas, enlaces, controles y estados. Verificar el tamaño calculado también en descendientes. |
| `.story`, `.intro`, `h1` | Portada 45% texto y 55% escena. Peso 610, −.052em, línea .965. Tamaño igual al ancho útil limitado a 1500 × .45 / 11.4. En teléfono mínimo entre ancho útil / 11.4, 7.6svh y 5.75rem, línea 1 | Usar la escala de portada, permitir el reflujo natural de los H1 largos. En 393 da unos 31 px. Conservar un solo H1, los espacios entre fragmentos y su texto exacto. Punto visual con `::after`, fuera del texto SEO. |
| `h2`, `h3` | H2 590, −.054em, línea 1, `clamp(3.3rem,5.2vw,5.55rem)`. H3 590, −.035em, `clamp(1.5rem,2.2vw,2.25rem)` | H2 móvil `clamp(2.45rem,10.7vw,4rem)`. Un punto rojo final, por clase específica o pseudoelemento. Mantener las interrogaciones sin punto adicional. No colorear los spans de anclas ni el segundo tramo del H1. |
| `.intro p`, `.contact > div > p` | 22em y 20em de ancho, `clamp(1.1rem,1.45vw,1.52rem)`, línea 1.46, margen `clamp(22px,2.1vw,40px)` | Móvil 21em de portada, `clamp(1.0625rem,4.25vw,1.22rem)`, línea 1.42, margen 18. Una frase. |
| `.wrap`, `--edge` | `min(1500px,100% - 2 * var(--edge))`. Margen `clamp(20px,5.4vw,100px)`, 4vw hasta 1100, móvil `clamp(20px,5.65vw,42px)`. Tomar el mayor entre margen y ambos insets laterales | A 1440 quedan unos 1284 px útiles antes de la barra de scroll. A 2000 se centra en 1500. A 393 quedan unos 349 antes de reservar espacio al acceso fijo. |
| `.services, .contact` | `1fr 45%`, alineación arriba, aire vertical `clamp(72px,8vw,128px)` | En móvil una columna `minmax(0,1fr)`, 56 px arriba y abajo, 28 de separación. El corte es ≤850 px o puntero grueso con ancho ≤980 y alto ≤520. |
| `Header.astro`, `header`, `.contact-link` | 1fr auto 1fr, altura `clamp(72px,7vw,100px)`, logo 130–170. En móvil logo 118, altura `clamp(60px,9svh,78px)` más inset superior | Integrar al inicio en flujo, una sola navegación con sus destinos actuales, Contacto a la derecha. En móvil Contacto antes del botón de menú. No dejar el espaciador del anterior header fijo. |
| `.button`, `.actions`, `.text-link` | 56 px mínimo, 12 × 24 de relleno, peso 580. En ≤1100, 52 de alto y 18 horizontal. Enlace textual 570. Separación `clamp(22px,2.15vw,40px)` | Área táctil mínima 44 × 44, enlace textual secundario, salto a segunda línea si hace falta. No importar las reglas de la home que ocultan acciones a 340 o 308 px. |
| `:focus-visible`, `.dock`, `footer` | Foco 3 px y offset 4, −3 dentro del recorte. Dock 44, derecha 16 u 8 móvil, abajo 15 más inset. Reserva inferior 74 más inset | Calcular `--dock-space` como derecha + 44 + 8 y `--clearance` como el exceso sobre el margen lateral. Reservar ese exceso al final de filas, fotos, campos, botones y pie cuando la burbuja pueda aparecer. |

Conservar el contraste AA en ambos temas y sobre ambas superficies. Medir 4.5 a 1 para texto normal y 3 a 1 para texto grande, foco y límites de controles. Si el rojo no alcanza en una superficie, usar foco en tinta. No usar el filete decorativo `--line` como único contorno de un campo. En oscuro usar `color-scheme:dark`, logos legibles y fondo blanco solo bajo recortes de producto con fondo blanco.

### Patrones reutilizables

- **Portada** · `Hero.astro` y `.intro`. La home calcula el alto por contenido, con aire superior de cabecera más `clamp(32px,14svh,180px)` e inferior de 96–180. En producto, descontar la cabecera ya en flujo y limitar el aire vertical a `clamp(32px,6svh,76px)` por lado. Una foto real a la derecha, 4:3, máximo 520 px de alto, en móvil debajo de las acciones con 20 px de separación. Centrar texto solo en la portada móvil. Sin velo, texto sobre foto, escena 3D ni alto de pantalla obligatorio. Servir con `Image`, WebP, dimensiones reservadas, `sizes` acorde a la columna, prioridad alta solo en portada.
- **Filas** · `Products.astro`, `.lines`, `.use`, `.line`. La home reserva `min(60%,860px)` por la escena. En producto usar todo el ancho útil, con una columna izquierda para título y nota y una lista a la derecha de hasta 860 px (grilla `minmax(0,1fr) min(67%,860px)`). La lista lleva filete gris superior y divisores de 1 px. Separar grupos 44–72 px, 32 en móvil. Rótulo de grupo 18/600, modelo 1.48rem/580 a −.04em, datos 17. Fila 96 px / 1fr / auto, gap 24, relleno vertical 14, foto contenida de 76 de alto. Hasta 1100 usar 66 y gap 12. En móvil una lista bajo el título, foto de 54 de alto, relleno 11, a ≤30em enlace debajo del texto. A ≤370 reducir columna de foto a 54 y gap a 8. Permitir que los datos ocupen más de una línea. Una sola acción por fila.
- **Prueba** · `Installations.astro`, `.heading`, `.rail`, `Clients.astro`, `#clientes`. Primera imagen alineada al título, gap 14–32 px, nombre debajo. La referencia mide `min(72vw,1150px)` y alto `clamp(360px,41vw,67svh)`, en móvil un ancho y alto `clamp(250px,66vw,420px)`. En la plantilla usar figuras estáticas con proporción propia y sin controles nuevos. Pantallas conserva su único carrusel y su visor. Clientes al final del mismo bloque, título a escala H3, 32–64 px de separación, 24 en móvil. Una sola lista estática, con salto de línea, logos de hasta 120 × 50 o 100 × 42 en móvil, grises y con alt. Son clientes de RTM, sin atribuirles la compra del modelo.
- **Proceso** · `Services.astro`, `.services .steps`. El H2 de `min(5.05vw,5.25rem)` se fija a 24svh solo dentro de `.steps`, con subgrid y lista ordenada a la derecha. Números 01–03 tabulares, columna 3rem, 44 px entre pasos, descripción de hasta 40ch. En móvil título estático a `min(10vw,4rem)`, columna 2.1rem y 24 px entre pasos. `.reasons` admite tres columnas iguales, línea superior, texto 17 y apertura en 590. En estas rutas no se justifica otra fila de ventajas. Los `facts` ya repiten oferta o servicio, o carecen de alcance por modelo.
- **Contacto** · `Contact.astro`, `.contact`, `.faq`, `#cotizar`. Filete superior, título `clamp(4rem,7vw,7.8rem)` o móvil `min(14.8vw,5.25rem)`. Solo Pantallas tiene formulario. Controles de ancho completo, alto mínimo 50, borde 1 px `--field`, interior 14 × 16, 40 px a la derecha de selects para la flecha. En producto la regla de alto reducido del textarea opcional de la home no aplica a `#mensaje` obligatorio. Espacio de error 1.3em reservado y aviso de privacidad legible. La home admite excepciones de 15 px y controles que computan 16. Corregir el piso en las landings sin modificar la home. FAQ nativa con `details/summary`, divisores, más/menos y 17 px, solo para la explicación técnica existente de Pantallas.
- **Pie** · `Footer.astro`. Una línea superior, marca, contacto y navegación secundaria en columnas, 56 px arriba y reserva inferior más 24. En móvil 32 arriba y reserva más 26, enlaces con salto. Mantener los destinos específicos de cada familia.

### Movimiento

`--ease: cubic-bezier(.22,.8,.2,1)`. La home usa 280 ms en acciones, 420 en foto de fila y 350 al abrir el diálogo. Hover solo con puntero compatible, desplazamiento de botón −2 px y flecha 3 px, presión a .965. La amortiguación de 72 y 220 ms de `pantalla.ts` pertenece a la escena de la home.

En landings animar solo con CSS, bajo `prefers-reduced-motion:no-preference` y con `@supports (animation-timeline:view())` para entradas ligadas al scroll. Limitar a elementos internos de pasos y fotos, recorrido de 14 px como `enter-mobile` o hasta 50 px como `rise`, entrada 0–70%. Excluir destinos, cabecera, controles y ancestros que desplacen anclas. Con reducción, desactivar transiciones, animación, desplazamiento suave y zoom. Sin soporte mostrar todo desde el inicio. Mantener `cssMinify:'esbuild'`. JS existente para interacción, foco, estados y navegación. Sin nueva animación programática, movimiento automático de logos, escucha continua de scroll ni bloqueo de scroll fuera de diálogos o menú abierto.

## Plantilla común de siete productos

Fuente de cada página en `src/data/landings/<slug>.ts`, referida como `l`. La página `src/pages/productos/[slug].astro` conserva `getStaticPaths`, `Base`, `l.seo`, `l.trackingVersion`, `l.slug`, `l.product`, breadcrumb y contexto. El dibujo usa P para Pedir cotización y V para Ver modelos. En LED Trucks se omite V.

```text
1440 / 2000                                   393
RTM      navegacion       Contacto            RTM       Contacto  menu
migas                                         migas
H1 y tramo final   | foto real                H1 y tramo final
frase              | sin texto                frase
[P]   V            |                          [P]  V
                                              foto real
Modelos.           | grupo                    Modelos.
nota               | -------------------      nota / grupo
                   | img nombre    ficha      img nombre
                   |     datos                ... datos / ficha
                   | -------------------      -------------------
                   | [P]                      [P]
Proyectos.                                    Proyectos.
foto principal     | otras fotos              foto + epigrafe
epigrafe           | epigrafes                otras fotos
Clientes de RTM    logos                      Clientes de RTM / logos
Que incluye        | 01 titulo / dato         Que incluye el trabajo.
el trabajo.        | 02 titulo / dato         01 ... 02 ... 03 ...
                   | 03 titulo / dato
Cierre.            | [P]   Ver proyectos      Cierre. / frase
frase              |                          [P]   Ver proyectos
RTM   contacto   productos   empresa          RTM / contacto / enlaces
```

1. **Cabecera y portada.** Conservar enlaces de `src/components/Header.astro`, `src/lib/menu.ts` y migas de `Hero.astro`. Usar `l.wa.advice` en Contacto. H1 compuesto por `l.hero.h1` y `l.hero.accent` en el mismo orden, tramo final de menor jerarquía en tinta, sin repetirlo en la bajada. Usar `lead`, `image`, `focus` cuando exista, `wa(l.wa.quote)` y enlace a `#modelos-title` si hay grupos. Acortar el rótulo secundario a «Ver modelos». Desaparecen cabecera flotante, degradado y animación por palabras.
2. **Oferta.** `h2#modelos-title` desde `l.models.title`. Sacar `l.statement` como eslogan y el texto genérico junto al botón. Incluir `l.models.note` solo donde indica una decisión. `modelGroups(l)` en `src/lib/landing.ts` resuelve categoría, subcategorías no vacías, nombre, foto, `shortSpec` y `m.href`. Preservar orden. Si hay varios grupos, H3 con `id="modelos-<slug>"` y H4 por modelo. Con uno, H3 por modelo sin título redundante. Mantener `dl/dt/dd` y omitir pares ausentes. Una fila con un enlace «Ver ficha» y nombre accesible del modelo, foco en toda la fila. Quitar el tabindex de la lista estática. La cotización medida `landing_modelos` queda una vez al final del conjunto, fuera de las filas. Sin grupos, usar solo la galería de Trucks y ese cierre.
3. **Prueba.** Usar `l.projects.title`, `l.projects.items[].image/caption`, `#proyectos-title` y los siete logos actuales de la plantilla con `#logos-title`. Primero fotos y luego clientes. Para 3, una principal y dos secundarias. Para 4, dos pares. Para 5, una principal, dos secundarias y un par inferior. En 393 apilar en orden de lectura, sin altura mínima de 560 ni recortes del objeto. Excepciones en las fichas. Sacar «Ver todos los proyectos» sin tracking, ya existe el enlace medido del cierre. Conservar navegación secundaria.
4. **Argumentos.** `h2#proceso-title` «Qué incluye el trabajo», `l.process.steps[].title/text` y solo si aporta algo `l.process.lead`. Cambiar la línea de progreso por la numeración de la home. Sin otra banda para ventajas.
5. **Contacto.** `section#cotizar`, `h2#cta-title`, `l.closing.title/lead`. En la derecha «Pedir cotización» con `wa(l.wa.quote)` y «Ver proyectos» con `/proyectos.html`. Eliminar el panel anidado. Ninguna de las siete tiene formulario ni FAQ propia.
6. **Pie y acceso fijo.** `src/components/Footer.astro`, `src/data/site.ts` y `l.wa.advice`. Quitar la frase corporativa que repite el proceso. Conservar teléfono, correo, privacidad, enlaces y WhatsApp. Un solo acceso fijo compacto con nombre accesible contextual. Ocultarlo junto a las acciones equivalentes de portada, modelos y contacto, con menú o diálogo abierto. Volver a mostrarlo al llegar al final del pie. Reservar espacio incluso sin JS.

## Reutilización y límites de archivos

Esta sección describe la implementación futura. La entrega actual es solo documentación. El [plan](plan.md) fija la propiedad de cada archivo.

- **Base compartida en esta etapa.** Desde la hoja de producto usar `@import "./home.css" layer(home)` como primera regla. La capa da menor prioridad a los estilos de referencia. Mantener intactos los cuatro archivos protegidos. El plan identifica qué selectores hay que aislar y cómo probar la cascada.
- **Extracción posterior, fuera de estos paquetes.** Cuando se pueda editar la hoja de la home, mover una sola vez a `src/styles/continuo.css` la importación de fuente, tokens claro/oscuro, reset, contenedor, tipografía base, foco y patrones de fila, pasos, contacto, FAQ y formulario de `src/styles/home.css`, con sus reglas responsive asociadas. Dejar en home el orden específico de la historia, `.scene`, `.sample`, `.demo`, anchos reservados al panel, animaciones de logos, selectores globales de header/footer y ocultamientos de CTA. Importar el común primero desde home. Mantener selectores y orden efectivo de cascada, incluidos los estados del formulario. Al hacer la extracción, cambiar el import de la capa de producto a `./continuo.css` y verificar que la home se vea y funcione igual.
- **Adaptación de producto.** Crear `src/styles/landing.css` que importa la referencia en capa y define superficies, radios, tamaño mínimo, portada, prueba, acceso fijo y variaciones de filas. Ambas páginas la cargan antes de su CSS específico. Mantener `src/styles/global.css` y el resto del sitio aislados. En ambas páginas pasar a `Base` las props `viewport` con `viewport-fit=cover` y `themeColor` dual como en `index.astro`. No cambiar `Base.astro`.
- **Marcado.** Reutilizar `src/components/Hero.astro` en ambas familias, con migas y tramo final opcionales, foto con alt y rótulo primario configurable. Crear `src/components/landings/Steps.astro` (título, pasos y lead opcional, ancla fija), `Clients.astro` (id, id de título, leyenda y logos recibidos) y `Dock.astro` (contexto, producto y advice). Mover al último la lógica de visibilidad de `src/components/pantallas-led/QuickWhatsApp.astro` con los selectores de ambas familias. Usar un solo glifo de WhatsApp por control y una sola instancia de cada sprite necesario. Dejar los menús, pies y acciones con contratos diferentes en sus componentes actuales.
- **Archivos específicos.** A crea `src/styles/landing-modelos.css` al mover los estilos particulares de `[slug].astro`. B depura `src/styles/pantallas-led.css` y reemplaza las instancias de Hero, Services y QuickWhatsApp propias por los comunes. Al final elimina solo los archivos que quedan sin consumidores enumerados en el plan. No se mueven fotos, datos de catálogo, scripts de medición ni el componente de formulario.
