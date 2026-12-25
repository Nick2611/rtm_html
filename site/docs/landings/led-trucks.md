# LED Trucks

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/led-trucks.ts`. Acá se consulta por una unidad y una campaña. El catálogo no tiene modelos de camión.

```text
1440 / 2000                                   393
RTM   navegacion   Contacto                   RTM   Contacto   menu
LED Trucks + tramo final | camion             H1 / frase
Pedir cotizacion         |                    cotizar / camion
Camiones con pantalla.                        Camiones con pantalla.
[recorrido urbano]  [pantalla en caja]        recorrido urbano
Pedir cotizacion                              pantalla en caja / cotizar
En la calle.                                  En la calle.
[show]              [escenario movil]         show / escenario movil
Clientes de RTM     logos                     clientes
Que incluye...      01 / 02 / 03              01 / 02 / 03
Contanos tu campana.  cotizar / proyectos     cierre / acciones
RTM   contacto   enlaces                      pie
```

- **Portada · intro.** H1 «LED Trucks publicidad móvil sobre camión», bajada y foto de `hero` (proyecto_11.webp). Encuadrar el lateral y la unidad. Solo «Pedir cotización». El build actual omite `landing_hero_catalogo` por diseño, aunque el comentario general enumere ese placement.
- **Oferta · heading y figuras.** Conservar `h2#modelos-title` «Camiones con pantalla». En lugar de filas vacías, dos figuras en paralelo con `models.gallery` y sus epígrafes, proyecto_1 y proyecto_10. En móvil una debajo de la otra, sin desplazamiento horizontal. Mantener `landing_modelos` una sola vez después del par. Quitar «Tu pantalla, en movimiento» y el texto genérico de modelo, medida y valor. No inventar ficha, precio, alquiler ni enlace a un catálogo vacío.
- **Prueba · instalaciones/clientes.** En «En la calle» usar el par de `projects.items` «Show sobre camión» y «Escenario móvil» a igual altura en escritorio. Sacar «Pantalla en colectivo», que coincide con la luneta que se muestra en Soluciones y confunde dos usos. Logos una vez después.
- **Proceso · steps.** `process.steps` distingue relevamiento de la unidad, alimentación y sonido probados, y repuestos. Evitar otra fila de `facts` sobre fabricación y sonido.
- **Cierre · contact.** `closing` y `wa.quote` preguntan por unidad propia, campaña y recorrido. `wa.advice` en los accesos comunes. Probar el ancla directa de oferta aunque el hero no la enlace. En 393 reservar la esquina derecha para evitar que el acceso fijo se cruce con «Camiones con pantalla».
