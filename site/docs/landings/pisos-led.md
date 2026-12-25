# Pisos LED

[Plantilla y reglas comunes](00-sistema.md) · Paquete A · Fuente `src/data/landings/pisos-led.ts`. Hacer visible la diferencia entre video, efectos e interacción sin extender una especificación de un modelo al resto.

```text
1440 / 2000                                  393
RTM   navegacion   Contacto                  RTM   Contacto  menu
Pisos LED transitables  | pista              H1 / frase / acciones
tramo final + acciones  |                    pista
Modelos.                | PDANCE     ficha   Modelos. / nota
fijo o por evento       | P-60 DISCO ficha   PDANCE / datos / ficha
                        | PI-RGB     ficha   P-60 DISCO / datos / ficha
                        | cotizar            PI-RGB / datos / ficha
Pistas instaladas.                           cotizar
[escenario grande] [fiesta / video]          cinco fotos con epigrafe
[pista de baile]   [salon]                   clientes
Clientes / logos                             01 pista / 02 montaje
Que incluye...     01 / 02 / 03              03 repuestos
Cotiza tu piso LED.  cotizar / proyectos     cierre / acciones
RTM   contacto   enlaces                     pie
```

- **Portada · intro.** H1 «Pisos LED transitables para salones, pistas y escenarios». `hero.lead` presenta los usos. `hero.image` (proyecto_8.webp) deja visible la superficie en la parte inferior, también en el recorte móvil.
- **Oferta · lines.** Un grupo sin rótulo «Transitables». Usar `#modelos-title`, con «Fijos o para armar por evento» de `models.note`. Mantener orden y `models.specs`. PDANCE ofrece Pitch, Panel y Tipo. P-60 DISCO, Pitch y Panel. PI-RGB, Panel y Tipo. En móvil permitir que «Pista de baile transitable» siga en otra línea antes de la ficha. Evitar celdas vacías y el eslogan «La pista también es pantalla».
- **Prueba · instalaciones/clientes.** Mantener los cinco `projects.items` bajo «Pistas instaladas». Abrir con Escenario y seguir con Fiesta al aire libre, Piso con video, Pista de baile y Salón de eventos. Preservar la perspectiva del suelo, sin ampliar hasta perder el borde de la pista. Logos al final.
- **Proceso · steps.** `process.steps` mantiene «La pista», nivelación y bordes en la instalación, luego paneles y repuestos. Omitir los `facts` de vidrio y resistencia como promesa transversal. El catálogo agrupa tecnologías distintas.
- **Cierre · contact.** Usar `closing.title/lead` para pedir medida y modalidad, `wa.quote` incluye qué quiere mostrar la persona. Mantener `wa.advice` en accesos comunes.
