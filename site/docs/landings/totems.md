# Tótems LED

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/totems.ts`. Primero elegir interior o exterior, después comparar dimensiones y caras del equipo.

```text
1440 / 2000                                   393
RTM   navegacion   Contacto                   RTM   Contacto   menu
Totems LED verticales | foto en contexto      H1 / bajada / acciones
tramo final + acciones| equipo entero         foto de totem
Modelos.              | Interior              Modelos. / Interior
                      | TI520        ficha    TI520 / ficha
                      | TI640        ficha    TI640 / ficha
                      | Exterior              Exterior
                      | TE960-S      ficha    TE960-S / simple / ficha
                      | TE960-D      ficha    TE960-D / doble / ficha
                      | cotizar               cotizar
Totems instalados.                            via publica / costanera
[via publica] [costanera]                     local / inmobiliaria
[local]       [inmobiliaria] / clientes       clientes
Que incluye...       01 / 02 / 03             01 / 02 / 03
Cotiza tu totem.     cotizar / proyectos      cierre / acciones
RTM   contacto   enlaces                      pie
```

- **Portada · intro.** H1 «Tótems LED verticales para comercios, lobbies y vía pública». Mantener `hero.lead` e imagen conjunto_3_2.webp. Preservar la silueta vertical y la base. Si el recorte 4:3 las corta, dejar la foto a proporción original dentro de la columna.
- **Oferta · lines/use.** En `#modelos-indoor`, TI520 y TI640 con Pitch y Pantalla. En `#modelos-outdoor`, TE960-S y TE960-D coinciden en las tres especificaciones actuales. Usar `specs.tipo` del catálogo en esos dos modelos para distinguir «Simple cara» y «Doble cara». En lugar de sumar una cuarta especificación, mostrar el dato común de protección IP65 junto al rótulo Exterior si sigue siendo común y dejar Pitch, Pantalla y Tipo en las filas. Sin asignar IP65 a Interior. Eliminar la nota general de caras una vez que la diferencia se lee en cada fila.
- **Prueba · instalaciones/clientes.** Usar `projects.title/items` en dos pares, con «Vía pública» y «Costanera» primero y «Local comercial» e «Inmobiliaria» después. En teléfono una imagen por vez en flujo natural. Evitar recortar las bases. Conservar la identificación general de los clientes.
- **Proceso · steps.** `process.steps` aporta distancia y luz, base y anclaje, repuestos y service. No repetir la verticalidad como beneficio.
- **Cierre · contact.** `closing` pide el lugar y el ambiente. `wa.quote` conserva la medida, `wa.advice` la ayuda para elegir. Comprobar que un lector de pantalla distinga cada «Ver ficha» por el nombre de modelo.
