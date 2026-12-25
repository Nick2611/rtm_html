/**
 * Contenido de /servicios.html. RTM fabrica, vende, instala y da servicio técnico de lo que entrega. No alquila, no
 * repara equipos de otras empresas, no vende repuestos a terceros y no hace cartelería tradicional.
 */

/** Lo que hace RTM, en el orden en que lo necesita quien compra. `wa` es el mensaje; sin él, el enlace va a `href`. */
export interface Servicio { titulo: string; texto: string; enlace: string; href?: string; wa?: string; placement?: string }
export const servicios: Servicio[] = [
  {
    titulo: 'Te ayudamos a elegir',
    texto: 'Según el espacio y la distancia desde donde se mira.',
    enlace: 'Consultar por mi espacio', placement: 'services_eleccion',
    wa: 'Hola, quiero que me ayuden a elegir un equipo LED.\n\nDónde va: \nDesde qué distancia se mira: ',
  },
  {
    titulo: 'Fabricamos y vendemos',
    texto: 'Pantallas a medida, tótems, pisos y equipos para eventos.',
    enlace: 'Ver pantallas LED', href: '/productos/pantallas-led.html',
  },
  {
    titulo: 'Instalamos en todo el país',
    texto: 'Hacemos la estructura y el montaje.',
    enlace: 'Cotizar con instalación', placement: 'services_instalacion',
    wa: 'Hola, quiero cotizar una pantalla LED con instalación.\n\nLocalidad: \nDónde va: \nMedida aproximada: ',
  },
  {
    titulo: 'Damos servicio técnico',
    texto: 'Sólo para los equipos que entregamos, con repuestos en Argentina.',
    enlace: 'Pedir servicio técnico', placement: 'services_tecnico',
    wa: 'Hola, tengo un equipo de RTM y necesito servicio técnico.\n\nModelo: \nQué le pasa: ',
  },
];

/** "Productos", los cuatro de la página anterior. `escena` es el slug de la landing. */
export const formatos = [
  { titulo: 'Pantallas LED', texto: 'Para eventos, fachadas, locales y salas.', escena: 'pantallas-led', foto: 'proyectos_imagenes/proyecto_17.webp', href: '/productos/pantallas-led.html' },
  { titulo: 'Tótems LED', texto: 'Verticales, para vidrieras, accesos y eventos.', escena: 'totems', foto: 'proyectos_imagenes/conjunto_3_1.webp', href: '/productos/totems.html' },
  { titulo: 'Pisos LED', texto: 'Se caminan. Para shows y eventos.', escena: 'pisos-led', foto: 'proyectos_imagenes/conjunto_1_1.webp', href: '/productos/pisos-led.html' },
  { titulo: 'Soluciones LED', texto: 'Carteleras y lunetas para colectivos.', escena: 'soluciones', foto: 'proyectos_imagenes/conjunto_7_1.webp', href: '/productos/soluciones.html' },
];

export const dudas = [
  { pregunta: '¿Alquilan pantallas?', respuesta: 'No, sólo las vendemos.' },
  { pregunta: '¿Hacen carteles tradicionales?', respuesta: 'No, sólo equipos LED.' },
];
