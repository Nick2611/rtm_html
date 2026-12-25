# Pórticos LED

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/porticos.ts`. La comparación útil es el tamaño de panel en relación con el pescante.

```text
1440 / 2000                                   393
RTM   navegacion   Contacto                   RTM   Contacto  menu
Porticos LED             | portico completo   H1 completo / frase
de senalizacion vial ... | sin recorte        acciones / portico entero
acciones                                      Modelos.
Modelos.                 | LPR-9648  ficha    LPR-9648 / panel / ficha
                         | LPR-1248  ficha    LPR-1248 / panel / ficha
                         | LPR-1264  ficha    LPR-1264 / panel / ficha
                         | cotizar            cotizar
Clientes de RTM          | logos              clientes / logos
Que incluye...           | 01 / 02 / 03       01 / 02 / 03
Consulta por tu portico. | acciones           cierre / acciones
RTM   contacto   enlaces                      pie
```

- **Portada · intro.** H1 completo «Pórticos LED de señalización vial para rutas, autopistas y avenidas», mantener «de señalización vial» unido cuando entre. `hero.lead` explica mensajería variable a medida del pescante. `hero.image` es el recorte LPR1264.webp. Usar `contain` sobre blanco, sin velo ni corte de los apoyos. Darle altura según proporción, sin forzar la caja de una foto de obra.
- **Oferta · lines.** Solo `#modelos-title`, sin otro título de grupo. Conservar las tres referencias y los pares de `models.specs`. Priorizar visualmente Panel. Pitch y Brillo coinciden en los tres modelos actuales. Se pueden presentar una vez junto al título únicamente cuando todos los valores existan y sean iguales, calculado sobre `group.models`. Si difieren, volver al dato por fila. Permitir el salto entre medidas completas del rango. Quitar `statement` y `models.note`, que duplican la lectura a distancia o el pescante.
- **Prueba · clients.** «Así se ven» reúne recortes de catálogo, no instalaciones documentadas. LPR9648.webp ya está en la primera fila y LPR1264.webp se ve en portada. Eliminar esa galería y conservar solo los siete logos como referencias generales de RTM, sin asignarles proyectos viales. Si se conserva el destino anterior `#proyectos-title` para enlaces entrantes, ubicarlo al inicio del bloque de prueba sin inventar otro encabezado. «Ver proyectos» sigue en el cierre.
- **Proceso · steps.** `process.steps` da ancho, velocidad de lectura y alimentación, montaje y puesta en marcha, repuestos. No elevar «a pleno sol» a garantía.
- **Cierre · contact.** Conservar `closing`, `wa.quote` con lugar, ancho y velocidad de paso y `wa.advice` en accesos comunes. Validar el rango más largo y «Consultá por tu pórtico» en 393 con zoom.
