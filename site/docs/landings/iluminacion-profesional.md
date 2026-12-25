# Iluminación profesional

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/iluminacion-profesional.ts`. La decisión es qué equipo corresponde al montaje. Darle el mismo peso a cada modelo aunque sea el único de su familia.

```text
1440 / 2000                                    393
RTM   navegacion   Contacto                    RTM   Contacto  menu
Iluminacion profesional | salon iluminado      H1 completo / bajada
tramo final + acciones  |                      cotizar / modelos / foto
Modelos.                | Beam                 Modelos. / Beam
                        | CMB-7R       ficha   img  CMB-7R / ficha
                        | CMB-20R      ficha   img  CMB-20R / ficha
                        | 3 en 1       x2      3 en 1 / dos filas
                        | Barras       x1      Barras / una fila
                        | Flashes      x1      Flashes / una fila
                        | cotizar              cotizar
Salones y shows.  [foto de salon]              salon / clientes
Clientes de RTM   logos                        01 rig / 02 entrega
Que incluye...    01 rig 02 entrega 03 ...     03 repuestos
Armemos tu rig.   cotizar / proyectos          cierre / acciones
RTM   contacto   enlaces                       pie
```

- **Portada · intro.** H1 completo «Iluminación profesional para escenarios, salones y producciones». Dejar que el tramo final envuelva sin forzar «producciones» fuera del margen. `hero.lead` identifica cabezales, barras y flashes. En `hero.image` (conjunto_2_1.webp) mostrar el entorno de luces, sin el velo que hoy lo oscurece.
- **Oferta · lines/use.** Mantener `#modelos-beam`, `#modelos-3en1`, `#modelos-barras-moviles` y `#modelos-flashes`. Las dos Beam no tienen los pares de `models.specs` en el HTML actual, así que van con nombre y ficha. En 3 en 1 van CMR-250-LED y CMR-400-LED con Potencia. LB-1040-LED muestra LEDs y ST-960-LED muestra Potencia. No generar «Cabezales móviles» vacío ni agrandar la foto de barra o flash para llenar la columna.
- **Prueba · heading/clients.** Conservar `projects.title` y la foto «Salón de eventos» de `projects.items[0]` a ancho de lectura, centrada en el eje del título. Quitar los recortes de cabezal y barra de esta sección. Son productos que ya se ven en las filas, incluso se repite el archivo de la barra. Siguen los logos institucionales.
- **Proceso · steps.** `process.steps` conserva definición del rig, selección y entrega, repuestos y service. Quitar la nota de posventa de Modelos, que vuelve en el paso 03.
- **Cierre · contact.** `closing` pide espacio, altura de montaje y equipos existentes. Usar `wa.quote` para el presupuesto y `wa.advice` para cabecera, pie y acceso fijo. Chequear que «Iluminación profesional» también entre en las migas y el menú con letra ampliada.
