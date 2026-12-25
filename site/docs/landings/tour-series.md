# Tour Series

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/tour-series.ts`. Es la lista más larga. La lectura por uso y variante tiene prioridad sobre el tamaño de la miniatura.

```text
1440 / 2000                                  393
RTM   navegacion   Contacto                  RTM   Contacto  menu
Pantallas LED para eventos  | instalacion    H1 / bajada / acciones
tramo final + acciones      |                foto
Modelos.             | Interior              Modelos. / Interior
                     | RI500         ficha   RI500 / datos / ficha
                     | RIC500 curva  ficha   RIC500 curva / ficha
                     | RIF500 frontal ...    RIF500 frontal / ficha
                     | RI1000 / RIC1000      dos filas de 1000
                     | Exterior              Exterior
                     | RE500 / REC500        dos filas de 500
                     | RE1000 / REC1000      dos filas de 1000
                     | cotizar               cotizar
En eventos. [salon]  [show / pista]          salon / show / pista
Clientes de RTM      logos                   clientes
Que incluye...       01 / 02 / 03            01 / 02 / 03
Contanos tu escenario.  acciones             cierre / acciones
RTM   contacto   enlaces                     pie
```

- **Portada · intro.** Mantener el H1 «Pantallas LED para eventos montaje rápido y traslado permanente». «Tour Series» queda en las migas de `product`. `hero.lead` identifica gabinetes livianos y `hero.image` (proyecto_14.webp) muestra el equipo en uso. No sumar un segundo encabezado de marca.
- **Oferta · lines/use.** Preservar las cinco filas de `#modelos-indoor` y las cuatro de `#modelos-outdoor` en orden de catálogo. Miniatura contenida, referencia y `models.specs` con Pitch, Panel y Brillo. En teléfono, datos apilables, seguidos de «Ver ficha». Las mismas fotos se usan en varias referencias. Distinguir RIC500, RIC1000, REC500 y REC1000 como «Curva» y RIF500 como «Mantenimiento frontal», según `description` de cada modelo en `data/products.json`. Usar texto junto al nombre, sin insignias. Quitar `models.note` general al integrar esos datos y evitar un claim IP65 para todo el catálogo. Respetar el orden de dimensiones que entrega `shortSpec`, sin invertir ejes a partir del SEO.
- **Prueba · instalaciones/clientes.** «En eventos» conserva los tres `projects.items`. Salón de fiestas como imagen dominante, Show en vivo y Pista y pantallas como secundarias, luego logos. En móvil el mismo orden.
- **Proceso · steps.** `process.steps` distingue definición del escenario, prueba de armado completo y servicio posterior. Evitar repetir el montaje rápido como razón independiente.
- **Cierre · contact.** `closing` y `wa.quote` piden medida del escenario, ambiente y fechas por año. `wa.advice` se refiere a gabinete y pitch. Verificar las nueve URL completas de ficha y que después de la última fila haya solo un `landing_modelos`.
