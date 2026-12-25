# Escenas para las portadas de producto

Estas imágenes generadas con la herramienta integrada de imagen sirven únicamente para las portadas de producto. No representan obras de RTM. No usarlas en Proyectos, Instalaciones ni con epígrafes de clientes o lugares.

## Entrega y revisión

Se usó el tótem como primera prueba de luz y de adaptación de la [señal roja](senal-referencia.png). Cada versión alta se generó con la ancha aprobada como referencia adicional. Por eso hay variaciones pequeñas de perspectiva, textura y reflejos entre encuadres.

La herramienta devolvió **1672 × 941 px** para las tomas anchas y **1122 × 1402 px** para las altas. Son las mayores resoluciones obtenidas, por debajo de los anchos pedidos de 2400 y 1200 px. Se conservaron los PNG originales sin ampliar ni recortar. Las proporciones nativas difieren de 16:9 y 4:5 en menos de un píxel de alto.

Se revisaron las 16 imágenes a tamaño nativo. En las ocho anchas también se midió el 42 % izquierdo para detectar reflejos y objetos. Esa zona queda oscura y libre para el título, aunque el negro varía entre tomas y es más oscuro que `#141416`. No se verificó el empalme con el fondo de la página en el navegador.

Las referencias figuran en el orden de envío, con rutas relativas a `site/`. En la luneta se agregó `conjunto_7_2.webp` porque muestra un colectivo. Para el camión se conservaron las dos referencias indicadas como contexto. Muestran un colectivo y una estación de servicio, así que se sumó `proyecto_10.webp` de la galería de RTM para definir la carrocería y la caja.

## Archivos

| Producto | Ancha · 1672 × 941 px | Alta · 1122 × 1402 px |
| --- | --- | --- |
| Pantallas LED | [pantallas-led-ancha.png](../../src/assets/escenas/pantallas-led-ancha.png) | [pantallas-led-alta.png](../../src/assets/escenas/pantallas-led-alta.png) |
| Tour Series | [tour-series-ancha.png](../../src/assets/escenas/tour-series-ancha.png) | [tour-series-alta.png](../../src/assets/escenas/tour-series-alta.png) |
| Tótems | [totems-ancha.png](../../src/assets/escenas/totems-ancha.png) | [totems-alta.png](../../src/assets/escenas/totems-alta.png) |
| Pisos LED (2560 × 1440 y 1440 × 1800 px) | [pisos-led-ancha.webp](../../src/assets/escenas/pisos-led-ancha.webp) | [pisos-led-alta.webp](../../src/assets/escenas/pisos-led-alta.webp) |
| Pórticos | [porticos-ancha.png](../../src/assets/escenas/porticos-ancha.png) | [porticos-alta.png](../../src/assets/escenas/porticos-alta.png) |
| Soluciones para transporte | [soluciones-ancha.png](../../src/assets/escenas/soluciones-ancha.png) | [soluciones-alta.png](../../src/assets/escenas/soluciones-alta.png) |
| LED Trucks | [led-trucks-ancha.png](../../src/assets/escenas/led-trucks-ancha.png) | [led-trucks-alta.png](../../src/assets/escenas/led-trucks-alta.png) |
| Iluminación profesional | [iluminacion-profesional-ancha.png](../../src/assets/escenas/iluminacion-profesional-ancha.png) | [iluminacion-profesional-alta.png](../../src/assets/escenas/iluminacion-profesional-alta.png) |

## Pantallas LED

### pantallas-led-ancha.png

**1672 × 941 px.** Se ven los ocho gabinetes en dos filas de cuatro. Las juntas del centro resultan algo marcadas sobre el rojo.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../proyectos_imagenes/proyecto_17.webp`
3. `../imagenes_productos/pantallas_led/indoor/ri640/ri640-1.webp`
4. `../imagenes_productos/pantallas_led/indoor/ri640/ri640-4.webp`

<details>
<summary>Prompt final</summary>

```text
Wide landscape 16:9, 3840 x 2160 highest native resolution. A distant view with the subject and its environment entirely within the RIGHTMOST 45 percent of the photo (horizontal center at 74%, left edge of equipment at 52%, right edge at 96%). Keep it compact, camera pulled back. Most of the image, the entire LEFT HALF from top to bottom, is perfectly plain featureless matte near-black #141416. Deep unbroken darkness extends through the exact center. No objects, lines, glow, texture, floor detail or reflections at all in this space. All the light and all the physical objects stay on the far right, falling off softly and seamlessly into shadow. No hard transition, no panels or border, single exposure.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Show a real modular video wall of EIGHT identical square black LED cabinets stacked in a perfect horizontal 4 by 2 array, standing on one discreet low narrow plinth in a tall dark concrete hall. A centered cross divides it into four quadrants; each quadrant is a pair of SQUARE screens side by side, with hairline joints. A fine central vertical seam runs right down the middle and through the exact crossing point of the bright ribbons. One more seam on each side at 25% and 75%. The full unit appears twice as wide as high. Disregard the three-column grid of image 1 entirely; use ONLY its red artwork stretched continuously across all eight squares. Reference 2 for context and 3–4 for cabinet construction. Near frontal, a hint of the right-hand hardware, no exposed handles. Worn polished cement with shallow pools of reflected red beneath the display. Rough formwork marks in deep shadow behind. Keep the whole left half in darkness.
```

</details>

### pantallas-led-alta.png

**1122 × 1402 px.** La vista es más frontal que en la toma ancha. Conserva los ocho gabinetes y la base.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../proyectos_imagenes/proyecto_17.webp`
3. `../imagenes_productos/pantallas_led/indoor/ri640/ri640-1.webp`
4. `../imagenes_productos/pantallas_led/indoor/ri640/ri640-4.webp`
5. `src/assets/escenas/pantallas-led-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Show a real modular video wall of EIGHT identical square black LED cabinets stacked in a perfect horizontal 4 by 2 array, standing on one discreet low narrow plinth in a tall dark concrete hall. A centered cross divides it into four quadrants; each quadrant is a pair of SQUARE screens side by side, with hairline joints. A fine central vertical seam runs right down the middle and through the exact crossing point of the bright ribbons. One more seam on each side at 25% and 75%. The full unit appears twice as wide as high. Disregard the three-column grid of image 1 entirely; use ONLY its red artwork stretched continuously across all eight squares. Reference 2 for context and 3–4 for cabinet construction. Near frontal, a hint of the right-hand hardware, no exposed handles. Worn polished cement with shallow pools of reflected red beneath the display. Rough formwork marks in deep shadow behind.
```

</details>

## Tour Series

### tour-series-ancha.png

**1672 × 941 px.** La curva es leve. Las juntas de frente no permiten identificar con certeza qué módulos son de 500 × 500 mm y cuáles de 500 × 1000 mm.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/tour_series/indoor/rif500/rif500-1.webp`
3. `../imagenes_productos_restantes/RIC-ROC-500/ec55a2f1-811e-450c-8aee-3acb8bfebefc.webp`
4. `../imagenes_productos_restantes/RIC-ROC-500/mmexport1779842182615.webp`

<details>
<summary>Prompt final</summary>

```text
Landscape 16:9, 3840 x 2160, highest native resolution. Compose the ENTIRE piece of equipment, including supports, between x=48% and x=95%, centered at 72% of frame width. The left 45% from top to bottom must be unbroken uniform near-black #141416, absolutely no objects, light patches, reflections, floor lines or details there. Let the environment emerge naturally from darkness only on the RIGHT half. Outer edges melt into #141416. One continuous photo, no split, no border, no typography.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
An empty performance stage just before a show. One suspended, subtly concave, wide LED video wall gracefully curving inward, hung entirely above the floor from a complete short silver aluminium triangular lattice truss. Physically credible pickup bars, black hoist chains and a few neat power cables in shadow. Keep both ends of the truss and screen inside frame. References 2–4 for the real black die-cast rental cabinet hardware along the outer edge. Slim 500 x 500 and 500 x 1000 mm panels, very fine vertical facets, continuous active face, no black gaps. Slight oblique view with the near end on the right. Muted broken red spill on worn black stage boards, black drapes behind. No other screens or light sources. Pull the camera back. Make the inward arc clearly visible from below. The WHOLE truss including the left edge and every trace of reflected light on the stage must stay to the right of the midpoint. Keep the whole left half pure darkness.
```

</details>

### tour-series-alta.png

**1122 × 1402 px.** La curvatura se aprecia en el borde superior. La posición de algunos cables y herrajes varía respecto de la toma ancha.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/tour_series/indoor/rif500/rif500-1.webp`
3. `../imagenes_productos_restantes/RIC-ROC-500/ec55a2f1-811e-450c-8aee-3acb8bfebefc.webp`
4. `../imagenes_productos_restantes/RIC-ROC-500/mmexport1779842182615.webp`
5. `src/assets/escenas/tour-series-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
An empty performance stage just before a show. One suspended, subtly concave, wide LED video wall gracefully curving inward, hung entirely above the floor from a complete short silver aluminium triangular lattice truss. Physically credible pickup bars, black hoist chains and a few neat power cables in shadow. Keep both ends of the truss and screen inside frame. References 2–4 for the real black die-cast rental cabinet hardware along the outer edge. Slim 500 x 500 and 500 x 1000 mm panels, very fine vertical facets, continuous active face, no black gaps. Slight oblique view with the near end on the right. Muted broken red spill on worn black stage boards, black drapes behind. No other screens or light sources.
```

</details>

## Tótems

### totems-ancha.png

**1672 × 941 px.** La señal está adaptada al eje vertical. El cruce de las cintas forma un lazo más cerrado que en el original.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/totems/indoor/TI640.webp`
3. `../proyectos_imagenes/conjunto_3_2.webp`

<details>
<summary>Prompt final</summary>

```text
Landscape 16:9, 3840 x 2160, highest native resolution. Compose the ENTIRE piece of equipment, including supports, between x=48% and x=95%, centered at 72% of frame width. The left 45% from top to bottom must be unbroken uniform near-black #141416, absolutely no objects, light patches, reflections, floor lines or details there. Let the environment emerge naturally from darkness only on the RIGHT half. Outer edges melt into #141416. One continuous photo, no split, no border, no typography.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Equipment references 2 and 3 show the same single vertical LED totem. Keep its exact proportions (front 1 wide to 2.35 tall), slim black frame surrounding the whole display, low flat projecting rectangular black base on tiny feet, no pedestal. It stands at the recessed entrance to a closed neighborhood shop at night. Slight three-quarter view, slim right side visible. Behind it a dark glass door, an understated metal pull handle and a lowered shutter, faint red glints on the glass. Gentle spill onto worn, slightly damp large Argentine sidewalk tiles. Show it whole, occupying 74% of image height, ample breathing room above and below. Rotate the reference signal vertically on this portrait display.
```

</details>

### totems-alta.png

**1122 × 1402 px.** La base queda completa. Cambian levemente los reflejos de la vereda y el tamaño del lazo rojo.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/totems/indoor/TI640.webp`
3. `../proyectos_imagenes/conjunto_3_2.webp`
4. `src/assets/escenas/totems-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Equipment references 2 and 3 show the same single vertical LED totem. Keep its exact proportions (front 1 wide to 2.35 tall), slim black frame surrounding the whole display, low flat projecting rectangular black base on tiny feet, no pedestal. It stands at the recessed entrance to a closed neighborhood shop at night. Slight three-quarter view, slim right side visible. Behind it a dark glass door, an understated metal pull handle and a lowered shutter, faint red glints on the glass. Gentle spill onto worn, slightly damp large Argentine sidewalk tiles. Show it whole, occupying 74% of image height, ample breathing room above and below. Rotate the reference signal vertically on this portrait display.
```

</details>

## Pisos LED

Reemplaza a la primera versión, un panel rojo liso sobre un parquet vacío que parecía un render. Ésta es un piso de efecto infinito, el PI-RGB del catálogo, en un salón con escenario. No usa la señal roja: cada placa tiene su color, como en las fotos reales.

Se generó en Magnific con Nano Banana 3 a 2k. Originales: `output/escenas-originales/piso-infinito-alta.png` (1817 × 2272 px) y `piso-infinito-ancha.png` (2720 × 1530 px). `scripts/imagenes/piso.py` arma desde ahí la imagen y el video: enciende la única placa apagada, oscurece el salón, funde los bordes en el negro de la portada y pasa las placas de rojo a blanco cálido.

### pisos-led-alta

Referencias en orden de uso

1. `src/assets/obras/conjunto_1_1.webp`, recortada al piso, sin personas
2. `src/assets/modelos/imagenes_productos/pisos_led/PIRGB-2.webp`

<details>
<summary>Prompt final</summary>

```text
A real photograph taken by an event photographer with a full-frame camera and a 28mm lens, standing at the corner of a large infinity-mirror LED dance floor in an events hall at night, in front of a small empty stage with a drum kit and microphone stands.

The floor is exactly the product in image 1 and image 2: square panels, each with a two-way mirror glass top and a line of LED points around its inner border, which repeat downwards in smaller and smaller frames, so every panel looks like a deep box of light points. Black frames between panels. Same construction, same LED points, same depth effect as in image 1, but the colours are red, deep crimson and warm white instead of the rainbow. A few panels are warm white, most are red, some are almost dark.

The floor starts at the bottom edge of the frame with one near corner and its low black edge visible, and fills the lower 60 percent of the photo in correct perspective, about seven by seven panels. The glass is glossy with soft reflections of the stage, a few faint shoe scuffs and dust. The upper third is dark: black curtain, dim warm stage light.

High ISO grain, natural exposure, slightly imperfect framing, true optical perspective. No people, no text, no logos, no screens, no blue or purple light, no lens flare. It must not look like a 3D render.
```

</details>

### pisos-led-ancha

Referencia: la alta aprobada.

<details>
<summary>Prompt final</summary>

```text
The same photograph as image 1, taken a few steps further back and in landscape format, so the hall around the dance floor is visible. Keep the same LED infinity-mirror dance floor exactly: same square panels with rows of separate LED points repeating downwards, same red and warm white panels, same thin black frames, same low black edge, same number of panels, same viewing angle with the near corner towards the camera. Keep the same stage with the drum kit, the same dim warm light, grain and exposure.

Framing: the whole dance floor sits in the right 58 percent of the picture. Its left corner is at 42 percent of the width, its near corner is at about 68 percent of the width and stays inside the frame with a little dark ground below it, and its right corner may run slightly out of the right edge. The stage and drum kit are behind the floor, on the right half.

The left 40 percent of the picture is the unlit part of the hall: plain, almost black, with no objects, no furniture, no lights, no reflections and no edges.

A real photograph with true optical perspective. No people, no text, no logos.
```

</details>

## Pórticos

### porticos-ancha.png

**1672 × 941 px.** Se verificó carácter por carácter «REDUZCA» y «40 km/h». El follaje tapa casi todo el cielo y la escena se acerca a la noche.

Referencias en orden de uso

1. `../imagenes_productos/soluciones/LPR1264.webp`
2. `../imagenes_productos/soluciones/LPR1248.webp`

<details>
<summary>Prompt final</summary>

```text
Wide landscape 16:9, 3840 x 2160 highest native resolution. A distant view with the subject and its environment entirely within the RIGHTMOST 45 percent of the photo (horizontal center at 74%, left edge of equipment at 52%, right edge at 96%). Keep it compact, camera pulled back. Most of the image, the entire LEFT HALF from top to bottom, is perfectly plain featureless matte near-black #141416. Deep unbroken darkness extends through the exact center. No objects, lines, glow, texture, floor detail or reflections at all in this space. All the light and all the physical objects stay on the far right, falling off softly and seamlessly into shadow. No hard transition, no panels or border, single exposure.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
A real overhead road message gantry over a wet, empty TWO-lane Argentine suburban avenue at late dusk, seen almost head on from road level, long slim charcoal steel cabinet like refs 1 and 2 spanning the road on TWO tall steel posts with mounting plates on the two sidewalks. Show the entire sign from top through BOTH post bases. Low dark houses and plane trees in deep shadow, last faint gray light in overcast sky behind ONLY the gantry, worn dashed white dividing line, muted amber glints on asphalt. NO cars or extra street signs. Ignore ALL lettering, emblems and colors in the references. The cabinet is neutral black with exactly TWO inset black dot-matrix panels side by side. The ONLY text anywhere is in amber dot-matrix LEDs: left panel reads exactly "REDUZCA" (R E D U Z C A, one word, seven uppercase letters), right panel reads exactly "40 km/h" (digit four, zero, space, lowercase k, m, slash, lowercase h). No punctuation, quote marks, crests, logos or other graphics. Ensure precise legible spelling. Photograph in the last minute of twilight, very dark. The canopy of trees forms an arch overhead blotting out the sky almost entirely, no bright sky. A very dark foreground shadow falls off softly to reveal a narrow street only on the far right, the full LEFT HALF in complete darkness. No visible split between halves, NO HARD EDGE between the dark and street, absolutely no split-screen. Pull back and leave breathing room all around both upright posts.
```

</details>

### porticos-alta.png

**1122 × 1402 px.** Se verificó carácter por carácter «REDUZCA» y «40 km/h». La copa de los árboles deja pasar algo de luz en el borde superior.

Referencias en orden de uso

1. `../imagenes_productos/soluciones/LPR1264.webp`
2. `../imagenes_productos/soluciones/LPR1248.webp`
3. `src/assets/escenas/porticos-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
A real overhead road message gantry over a wet, empty TWO-lane Argentine suburban avenue at late dusk, seen almost head on from road level, long slim charcoal steel cabinet like refs 1 and 2 spanning the road on TWO tall steel posts with mounting plates on the two sidewalks. Show the entire sign from top through BOTH post bases. Low dark houses and plane trees in deep shadow, last faint gray light in overcast sky behind the gantry, worn dashed white dividing line, muted amber glints on asphalt. NO cars or extra street signs. Ignore ALL lettering, emblems and colors in the references. The cabinet is neutral black with exactly TWO inset black dot-matrix panels side by side. The ONLY text anywhere is in amber dot-matrix LEDs: left panel reads exactly "REDUZCA" (R E D U Z C A, one word, seven uppercase letters), right panel reads exactly "40 km/h" (digit four, zero, space, lowercase k, m, slash, lowercase h). No punctuation, quote marks, crests, logos or other graphics. Ensure precise legible spelling. Photograph in the last minute of twilight, very dark. The canopy of trees forms an arch overhead blotting out the sky almost entirely, no bright sky.
```

</details>

## Soluciones para transporte

### soluciones-ancha.png

**1672 × 941 px.** El contraste entre la carrocería blanca y la calle oscura es fuerte. La luneta queda completa y sin números.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/soluciones/LUNETA.webp`
3. `../proyectos_imagenes/conjunto_6_2.webp`
4. `../proyectos_imagenes/conjunto_7_2.webp`

<details>
<summary>Prompt final</summary>

```text
Landscape 16:9, 3840 x 2160, highest native resolution. Compose the ENTIRE piece of equipment, including supports, between x=48% and x=95%, centered at 72% of frame width. The left 45% from top to bottom must be unbroken uniform near-black #141416, absolutely no objects, light patches, reflections, floor lines or details there. Let the environment emerge naturally from darkness only on the RIGHT half. Outer edges melt into #141416. One continuous photo, no split, no border, no typography.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Rear elevation of one real Argentine city bus parked at night, seen nearly square from behind, whole vehicle from roof through tires in frame. Follow image 2 for body shape and stacked round tail lamps and image 4 for local installation detail, image 3 only for LED material. Plain slightly road-worn white body with black rubber trim, no green, absolutely blank registration recess, no decals, route digits or badges. An integrated rectangular LED panel fills the full rear window above the engine cover edge to edge, showing only image 1, no numbers. Subtle red running lamps. Slightly wet asphalt, dim tree canopy and low neighborhood facades in deep shadow, localized reflections on patched pavement. No other vehicles.
```

</details>

### soluciones-alta.png

**1122 × 1402 px.** Cambian detalles de suciedad y reflejos del paragolpes. El espacio de la patente queda vacío.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../imagenes_productos/soluciones/LUNETA.webp`
3. `../proyectos_imagenes/conjunto_6_2.webp`
4. `../proyectos_imagenes/conjunto_7_2.webp`
5. `src/assets/escenas/soluciones-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
Rear elevation of one real Argentine city bus parked at night, seen nearly square from behind, whole vehicle from roof through tires in frame. Follow image 2 for body shape and stacked round tail lamps and image 4 for local installation detail, image 3 only for LED material. Plain slightly road-worn white body with black rubber trim, no green, absolutely blank registration recess, no decals, route digits or badges. An integrated rectangular LED panel fills the full rear window above the engine cover edge to edge, showing only image 1, no numbers. Subtle red running lamps. Slightly wet asphalt, dim tree canopy and low neighborhood facades in deep shadow, localized reflections on patched pavement. No other vehicles.
```

</details>

## LED Trucks

### led-trucks-ancha.png

**1672 × 941 px.** El camión se ve algo más chico que los demás equipos para preservar ambos extremos y el espacio del título.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../proyectos_imagenes/conjunto_7_2.webp`
3. `../proyectos_imagenes/proyecto_12.webp`
4. `../proyectos_imagenes/proyecto_10.webp`

<details>
<summary>Prompt final</summary>

```text
Wide landscape 16:9, 3840 x 2160 highest native resolution. A distant view with the subject and its environment entirely within the RIGHTMOST 45 percent of the photo (horizontal center at 74%, left edge of equipment at 52%, right edge at 96%). Keep it compact, camera pulled back. Most of the image, the entire LEFT HALF from top to bottom, is perfectly plain featureless matte near-black #141416. Deep unbroken darkness extends through the exact center. No objects, lines, glow, texture, floor detail or reflections at all in this space. All the light and all the physical objects stay on the far right, falling off softly and seamlessly into shadow. No hard transition, no panels or border, single exposure.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
One plain charcoal compact box truck parked on wet pavement on an Argentine neighborhood street at night, engine off. Follow image 4 for exact truck geometry, proportions, side storage lockers, cab on right, two axles and wheels. Images 2 and 3 are context for local materials only: ignore their vehicles and buildings. Photograph almost broadside with a little front of the cab visible to the right. The entire visible long side of the cargo box is ONE seamless active LED display edge to edge, above the dark equipment lockers. No advertisements, badges, plates, characters, banners or other vehicles. Entire truck visible including wheels and mirrors. Broken red reflections on the wet, rough road, low shuttered workshops dim behind it. Park the vehicle some distance away, it occupies only two fifths of the picture width, spare space around both bumpers. Keep the entire rear and its red reflection well to the RIGHT of the center.
```

</details>

### led-trucks-alta.png

**1122 × 1402 px.** La perspectiva alarga levemente la caja respecto del encuadre ancho. El lateral conserva una sola pantalla.

Referencias en orden de uso

1. `docs/imagenes/senal-referencia.png`
2. `../proyectos_imagenes/conjunto_7_2.webp`
3. `../proyectos_imagenes/proyecto_12.webp`
4. `../proyectos_imagenes/proyecto_10.webp`
5. `src/assets/escenas/led-trucks-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Image 1 supplies ONLY the screen content. Match that precise continuous luminous signal across the entire active surface: sweeping intertwined broad ribbons of deep crimson and #e84a45 with fine parallel filaments and narrow nearly white warm crossing highlights on deep black. Adapt the crop to the screen. Slightly visible real dot matrix, subtle seams. This screen is the main light source. Ignore ALL original advertising in equipment references, absolutely no letters, numbers or other graphics anywhere.
One plain charcoal compact box truck parked on wet pavement on an Argentine neighborhood street at night, engine off. Follow image 4 for exact truck geometry, proportions, side storage lockers, cab on right, two axles and wheels. Images 2 and 3 are context for local materials only: ignore their vehicles and buildings. Photograph almost broadside with a little front of the cab visible to the right. The entire visible long side of the cargo box is ONE seamless active LED display edge to edge, above the dark equipment lockers. No advertisements, badges, plates, characters, banners or other vehicles. Entire truck visible including wheels and mirrors. Broken red reflections on the wet, rough road, low shuttered workshops dim behind it.
```

</details>

## Iluminación profesional

### iluminacion-profesional-ancha.png

**1672 × 941 px.** Los tres haces son muy regulares y las bases casi idénticas. Es la toma que más se parece a una foto de catálogo.

Referencias en orden de uso

1. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-1.webp`
2. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-2.webp`
3. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-3.webp`
4. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-4.webp`

<details>
<summary>Prompt final</summary>

```text
Wide landscape 16:9, 3840 x 2160 highest native resolution. A distant view with the subject and its environment entirely within the RIGHTMOST 45 percent of the photo (horizontal center at 74%, left edge of equipment at 52%, right edge at 96%). Keep it compact, camera pulled back. Most of the image, the entire LEFT HALF from top to bottom, is perfectly plain featureless matte near-black #141416. Deep unbroken darkness extends through the exact center. No objects, lines, glow, texture, floor detail or reflections at all in this space. All the light and all the physical objects stay on the far right, falling off softly and seamlessly into shadow. No hard transition, no panels or border, single exposure.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Real lighting test before a show, exactly three identical black moving head beam fixtures standing on the floor, in a shallow diagonal row on the right, side by side with room to distinguish all three bases. Use all four references to match the cylindrical vented lamp bodies, yokes, and short rectangular bases. Photograph them from the FRONT control panel side as in the FIRST reference. The port sockets are at the back out of view. Unlit small front LCD and buttons with absolutely no text or decals. Show ALL THREE glass lenses facing almost straight up, tipped very slightly toward the viewer, visible as luminous foreshortened glass ellipses. A single vertical pencil-thin beam emerges exactly along EACH barrel's axis straight up, parallel, visible in subtle uneven stage haze. Warm white, red, warm white in that order. The lenses are the brightest points in the picture. Light grazes realistically worn black stage boards immediately around the feet only; the rest of the stage is pitch dark. No graphics, screens or letters. Authentic backstage photograph.
```

</details>

### iluminacion-profesional-alta.png

**1122 × 1402 px.** La formación es más frontal y simétrica que en la versión ancha. Los haces se desvanecen hacia arriba.

Referencias en orden de uso

1. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-1.webp`
2. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-2.webp`
3. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-3.webp`
4. `../imagenes_productos/iluminacion_profesional/beam/cmb_20_r/cmb20r-4.webp`
5. `src/assets/escenas/iluminacion-profesional-ancha.png`

<details>
<summary>Prompt final</summary>

```text
Vertical 4:5 portrait photograph at 2048 x 2560, highest native resolution. The LAST input is the exact wide photo to reframe for portrait. Preserve subject, proportions, camera angle, background, materials, light and luminous pattern exactly. Recompose with the whole subject CENTERED horizontally and vertically, generous dark air above and below. Do not retain the empty area to the left. All equipment fully inside the frame including supports. Continue the subdued environment naturally into deep charcoal #141416 at the edges. One photo, no borders or added graphics. Match the final input faithfully, with the product centered, spanning about 85% of the portrait width and with space at both sides. No clipped corners.
One full-bleed location photograph, Argentina after hours. Quiet, carefully observed industrial product editorial. Natural 40 mm full-frame lens at chest level or slightly lower, optically straight verticals, subtle fine grain, tack-sharp equipment in a real space. Physical black aluminium edges, small manufacturing details and traces of use. Expose for the luminous subject, allow distant detail to fall into matte charcoal, restrained near-neutral cool rim light, natural imperfect contact shadows and broken local reflections. No saturated blue, purple, sci-fi neon, lens flares, obvious vignette, large bokeh, CGI, studio render or illustration. No people, logos, plates, watermarks or signage.
Real lighting test before a show, exactly three identical black moving head beam fixtures standing on the floor, in a shallow diagonal row in the center, side by side with room to distinguish all three bases. Use all four references to match the cylindrical vented lamp bodies, yokes, and short rectangular bases. Photograph them from the FRONT control panel side as in the FIRST reference. The port sockets are at the back out of view. Unlit small front LCD and buttons with absolutely no text or decals. Show ALL THREE glass lenses facing almost straight up, tipped very slightly toward the viewer, visible as luminous foreshortened glass ellipses. A single vertical pencil-thin beam emerges exactly along EACH barrel's axis straight up, parallel, visible in subtle uneven stage haze. Warm white, red, warm white in that order. The lenses are the brightest points in the picture. Light grazes realistically worn black stage boards immediately around the feet only; the rest of the stage is pitch dark. No graphics, screens or letters. Authentic backstage photograph.
```

</details>
