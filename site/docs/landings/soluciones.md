# Soluciones LED

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/soluciones.ts`. Separar la decisión de equipar un colectivo de la de fabricar una pieza especial.

```text
1440 / 2000                                   393
RTM   navegacion   Contacto                   RTM   Contacto  menu
Soluciones LED a medida | colectivo           H1 / bajada / acciones
tramo final + acciones  |                     foto
Modelos.                | Colectivos          Modelos. / Colectivos
                        | Cartelera   ficha   Cartelera / datos / ficha
                        | Luneta LED  ficha   Luneta / datos / ficha
                        | nota 4G             nota 4G
                        | Disenos especiales  Disenos especiales
                        | SH-1696     ficha   SH-1696 / datos / ficha
                        | cotizar             cotizar
Colectivos y proyectos.                       luneta / marca / especial
[luneta] [marca / especial]                   flota / esquina
[flota]  [esquina] / clientes                 clientes
Que incluye...       01 / 02 / 03             01 / 02 / 03
Contanos tu proyecto.  cotizar / proyectos    cierre / acciones
RTM   contacto   enlaces                      pie
```

- **Portada · intro.** H1 «Soluciones LED a medida transporte y proyectos especiales» con salto visual antes de «transporte». Usar la foto de `hero.image` (conjunto_7_1.webp). Para evitar reiterar el H1, condensar la bajada a «Carteleras y lunetas para colectivos» a partir de `seo.description`, sin editar el metadato.
- **Oferta · lines/use.** `#modelos-unidades-colectivos` contiene Cartelera y Luneta de LED. Mostrar primero el Tipo, frontal o trasera, y después Pitch y Panel de `models.specs`. Colocar `models.note` sobre actualización remota por 4G junto a la luneta. `#modelos-disenos-especiales` tiene una sola fila SH-1696 de doble cara con la misma escala. No extender 4G o GPS a esa fila. Sacar «Si no existe, lo fabricamos».
- **Prueba · instalaciones/clientes.** `projects.title/items` mantiene la luneta trasera como principal. «Marcas en la luneta» y «Diseño especial» se leen al lado. Debajo van «Flota equipada» y «Pantalla en esquina». En móvil mantener ese orden y los epígrafes, con logos al final. La foto conjunto_7_2 queda aquí y sale de Trucks.
- **Proceso · steps.** `process.steps` aclara montaje, alimentación, prueba y service. Evitar otro bloque de «Diseños a medida».
- **Cierre · contact.** Conservar `closing` con lugar, contenido y distancia. Mantener la pregunta por medida aproximada de `wa.quote` y el asesoramiento de `wa.advice`. Verificar que al saltar directamente a Diseños especiales se vea la referencia antes del botón de cotización.
