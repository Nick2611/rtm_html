# Pantallas LED

[Reglas visuales](00-sistema.md) · [Paquete B](plan.md) · Página propia `src/pages/productos/pantallas-led.astro`. Fuente general `l` en `src/data/pantallas-led.ts`. Los archivos auxiliares de datos, componentes y scripts que se citan acá pertenecen a sus respectivas carpetas `pantallas-led/`.

La persona puede empezar por el lugar donde va la pantalla o ir directo a las fichas. Mantener ambos recorridos. La oferta combina el selector de espacio y el catálogo. Las instalaciones y los clientes quedan juntos después.

## Boceto

```text
1440 / 2000                                      393
RTM   Productos Instalaciones Modelos Servicios   RTM     Contacto  menu
                                       Contacto
Pantallas LED.       | foto del hall              Pantallas LED.
frase                | pantalla y frente          frase
[Cotizar por WhatsApp] Ver modelos                [Cotizar por WhatsApp]
                                                 Ver modelos / foto
Donde la queres instalar?                        Donde la queres instalar?
[foto del caso]      | Salon  Local  Exterior     Salon  Local  Exterior
                     | una frase                 [foto del caso]
titulo / ver medios  | [consulta] formulario      titulo / ver medios
                                                 frase / consulta / formulario
Catalogo.            | Modelos y fichas          Catalogo. / resumen
                     | Todos  Interior  Exterior  filtros
                     | foto serie datos ficha    foto  serie / uso
                     | otras cinco filas               datos / Ver ficha
                     | + Paso de pixel           cinco filas / + Paso de pixel
Mas instalaciones.                        < >    Mas instalaciones.   < >
[foto dominante] [asoma la siguiente]            foto / epigrafe
Clientes de RTM.     logos                       clientes / logos
Servicios.           | 01 Relevamiento           Servicios.
                     | 02 Fabricacion ...        01 / 02 / 03
                     | 03 Repuestos ...
Cotiza tu            | Nombre     Telefono       Cotiza tu proyecto.
proyecto.            | Que necesitas             frase / Prefiero WhatsApp
frase                | + Agregar mas detalles    Nombre / Telefono
Prefiero WhatsApp    | [Pedir asesoramiento]     Que necesitas / opcionales
                     | estado y privacidad       enviar / estado / privacidad
RTM  contacto  productos  recursos               RTM / contacto / enlaces
```

## Recorrido y datos

1. **Cabecera · Header y contact-link.** Mantener el menú propio, sus productos de `enlaces.ts`, «Catálogo completo», `#casos`, `#modelos-title`, `#proceso-title` y «Contacto» con `wa(l.wa.advice)`. Logo en positivo según tema. Hacer coincidir la media query de `menu.ts` con la de CSS, incluido teléfono apaisado. Probar botón, Escape, flecha abajo, foco devuelto, fondo inerte y cierre por enlace o cambio de ancho. Con 851–1100 px permitir pasar antes al menú compacto si la navegación de 17 px no entra, siempre con el mismo corte en ambos archivos.
2. **Portada · intro y actions.** H1 publicado «Pantallas LED», solo `l.hero.h1` unido con espacio. Conservar `#title` y la frase actual de `Hero.astro` sobre fabricación e instalación a medida para interior y exterior en Argentina. No incorporar `l.hero.accent` al H1. Mantener «Cotizar por WhatsApp» y «Ver modelos». Sustituir la pared propia de seis piezas de `pared.ts` por la foto real «Hall corporativo» de `l.projects.items` (proyecto_17.webp), con alt descriptivo «Pantalla encendida sobre un frente LED en un hall». Elegir por ruta, sin depender del índice. Encuadre 4:3 centrado en ambas superficies, sin texto encima. `l.hero.image` repite Local y la imagen de OG repite Exterior. No modificar OG. Retirar Unir/Girar y sus ayudas junto con la demostración. La escena de la home queda exclusiva allí.
3. **Oferta por espacio · Casos y grilla 1fr/45%.** Mantener `#casos`, `#casos-title`, `.choice` con tres botones pulsables y la pregunta actual. En escritorio foto y epígrafe a la izquierda, selector, frase y acciones a la derecha. En móvil selector antes de la foto y texto después. Estado activo por subrayado y `aria-pressed`, sin chips. `casos.ts` aporta por caso `boton`, `titulo`, `portada.alt`, `galeria`, `texto`, `cta`, `wa` y `nota`. Conservar los tres medios fotográficos y dos videos de Salón y la ampliación de Local y Exterior. Hacer del epígrafe y la imagen un único disparador con nombre accesible y recuento, en vez de dos botones que abren lo mismo. Ajustar `#zoom-work` y el listener de `.see-all` juntos. Mantener el foco de vuelta y el anuncio de cada cambio.

   | Espacio | Frase propuesta a partir de texto existente | Rótulo para la consulta actual |
   |---|---|---|
   | Salón | La pantalla sigue la pared sin tapar las ventanas. | Consultar por salón |
   | Local | Con una foto de la pared o vidriera podemos definir tamaño y brillo. | Consultar por local |
   | Exterior | Mostranos el frente y contanos si va al sol o bajo techo. | Consultar por exterior |

   La acción `.inquiry` sigue usando `setWhatsApp` y el mensaje específico. Conservar «Usar el formulario» como enlace secundario a `#cotizar`. `casos.ts` debe seguir completando `#mensaje` solo si está vacío o tiene la última nota automática. Nunca pisar un texto editado. No cambiar las notas ni el evento input.
4. **Oferta técnica · lines y FAQ.** Mantener `#modelos`, `#modelos-title`, `#modelos-indoor` y `#modelos-outdoor`. Mostrar las seis filas inicialmente mediante `details.details-main[open]`. Ubicar «Catálogo» y sus anclas antes del desplegable, siempre visibles. Mantener el plegado nativo con un resumen de 17 px («Modelos y fichas») y los filtros dentro. En móvil el resumen va entre título y filtros. Los enlaces directos y cambios de hash deben reabrirlo incluso si se plegó a mano.

   `modelos.ts` obtiene de `data/products.json` IFI960, RI640, RI960, VP960, RE640 y RE960. Mantener Todos, Interior y Exterior con `aria-pressed` y `#filter-state`. En escritorio mostrar foto, serie, uso, paso de píxel, brillo, panel y «Ver ficha». En móvil apilar datos rotulados debajo del nombre y la acción al final. Una fila es un solo botón `.modelo[data-index]`, jamás un enlace anidado. Mantener `#list`, JSON de `data-fichas` y el orden al filtrar. Dentro de esta sección usar `details` para la única explicación existente de paso de píxel. Versión breve propuesta «P2 indica 2 mm entre píxeles y, a menor distancia de visión, suele convenir un paso menor». No trasladar las preguntas generales de la home.

   **Ficha de detalle.** `#sheet` en escritorio con galería y especificaciones a la par. En móvil hoja con cierre visible y contenido desplazable, dejando espacio para `#quote`. Mantener descripción, todas las variantes de paso, brillo, refresco, panel, fotos, miniaturas y alt existentes. Probar flechas, Inicio/Fin, Escape, foco, gesto y reducción de movimiento. «Cotizar [modelo]» usa `m.consulta` y limpia la base previa con `setWhatsApp`. El disparador por caso y este enlace son dos `landing_modelos` distintos. Conservar ambos.
5. **Prueba · Installations, rail y Clients.** Invertir el orden actual dentro de `#proyectos`. Primero «Más instalaciones» con `#works-title` y el único carrusel `#projects` de `instalaciones.ts`. Mantener sus seis imágenes, títulos, alt, `#prev`, `#next`, `#project-state` y retorno del visor a la foto elegida. A 393 mostrar una imagen completa por posición y las flechas junto al título. Después, los nueve logos de `clientes.ts` una sola vez en `#clientes`. Reemplazar la cinta duplicada y retirar únicamente `iniciarLogos` y su llamada. No renderizar además los cinco proyectos genéricos de `l.projects`.
6. **Argumentos · Steps.** `#servicios` con H2 «Servicios» en `#proceso-title`. Usar `l.process.steps` para 01 Relevamiento, 02 Fabricación e instalación y 03 Repuestos y servicio técnico. Reducir cada descripción a su información exclusiva sobre medidas, distancia y consumo, estructura y puesta en marcha, o disponibilidad de módulos, fuentes y placas. No reiterar el mismo servicio con `l.facts`. Móvil sin título fijo.
7. **Contacto · contact.** `section#cotizar` y `h2#chat-title`. Mantener `l.closing.title` y la primera frase de `l.closing.lead`. «Prefiero WhatsApp» sigue como alternativa con `wa(l.wa.quote)`. A la derecha se usa exactamente `<ContactForm />` de `src/components/ContactForm.astro` sin slot ni prop. Desde 1200 px van Nombre y Teléfono juntos. A menor ancho se apilan. `#mensaje` obligatorio de cinco filas conserva su espacio y resize vertical, sin heredar el alto del mensaje opcional de la home. Mantener «Agregar más detalles», ambos selects opcionales, campo condicional, validación, máscara, estado, privacidad y «Pedir asesoramiento». Sin selectores de inversión, proyecto o plazo. No cambia el JS, el endpoint ni la Lambda. Evitar el envío GET con JS deshabilitado ocultando el formulario en el contenedor mediante `noscript`, con la alternativa WhatsApp ya existente visible.
8. **Pie y acceso fijo.** Preservar datos de `site.ts`, productos de `enlaces.ts`, mapa, redes, privacidad y vuelta arriba. Mantener «Más proyectos» en el pie con `landing_final_proyectos`, teléfono, correo y `landing_footer`. Quitar la frase de fabricación que repite el proceso. Usar el Dock compartido conservando `.quick` para el menú. Ocultar en diálogo, selector con consulta visible, acciones de la portada y contacto. Verificar que se vea al final incluso en 2000 × 1160 cuando parte de `#cotizar` todavía está en pantalla. Observar la acción efectiva y el final del pie para resolver esa coincidencia.

## Lo que hay que probar además del aspecto

- Abrir cada hash directamente, volver y avanzar, cerrar el catálogo y seguir otra vez «Ver modelos». Comprobar 6, 3 y 3 filas visibles según filtro y que el primer botón exterior abre VP960.
- Alternar Salón, Local y Exterior, ampliar y cerrar, navegar los videos sin reproducción autónoma. Confirmar el mensaje correcto tras cambiar de caso y también tras cambiar de ficha. Interceptar toda salida a WhatsApp.
- En `visor.ts` hay animaciones programáticas. Para cumplir el contrato de movimiento usar CSS para la transición visual y mantener el JS de navegación, foco y limpieza. Con reducción cerrar de inmediato y pausar el video, sin depender de que termine una animación.
- Revisar `#cotizar` con errores, opcionales abiertos y teclado. La medición actual en Chrome móvil dio 15,04 px en etiquetas, 16 en campos y 13,44 en privacidad. La meta es al menos 17 px en todos ellos.
