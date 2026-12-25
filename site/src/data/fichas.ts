/**
 * Textos de las fichas de modelo. Los datos técnicos y las fotos salen de data/products.json; acá van sólo el uso,
 * la descripción y el texto alternativo de cada foto. lib/fichas.ts falla en el build si a un modelo o a una foto le
 * falta su texto.
 */
export interface TextoFicha {
  use: string;          // para qué es, en una línea corta
  description: string;  // una o dos frases, con lo que dice el catálogo y nada más
  quote?: string;       // lo que se cotiza, si no alcanza con "el modelo X"
  omit?: string[];      // datos de products.json que no se publican
  cover?: string;       // foto que va primera, si no es la del catálogo
}

export const textos: Record<string, TextoFicha> = {
  // Pantallas LED
  ifi960: { use: 'Interior, instalación fija', description: 'Para estudios de TV, aeropuertos y centros de convenciones. Los módulos van con imanes: el mantenimiento se hace de frente.' },
  ri640: { use: 'Interior, para armar y desarmar', description: 'Gabinete de aluminio y magnesio. Es liviano y se une con trabas rápidas.' },
  ri960: { use: 'Interior, para armar y desarmar', description: 'Gabinete de aluminio y magnesio con trabas rápidas. La puerta trasera abre en dos hojas.' },
  vp960: { use: 'Exterior, cartelería y publicidad', description: 'Para publicidad en la calle. El frente tiene protección IP65.' },
  re640: { use: 'Exterior, escenarios y eventos', description: 'Gabinete de aluminio y magnesio para eventos al aire libre. El frente tiene protección IP65.' },
  re960: { use: 'Exterior, shows y eventos', description: 'Gabinete grande de aluminio y magnesio, pensado para shows al aire libre.' },

  // Tour Series
  ri500: { use: 'Interior, giras y eventos', description: 'Gabinete de aluminio y magnesio. Pesa poco y se arma rápido.' },
  ric500: { use: 'Interior, pantallas curvas', description: 'La versión curva del RI500. Arma pantallas cóncavas o convexas para el escenario.' },
  rif500: { use: 'Interior, mantenimiento frontal', description: 'La versión del RI500 que se mantiene toda de frente, con imanes. Los módulos son flexibles.', cover: 'rif500-2.webp' },
  ri1000: { use: 'Interior, pantallas grandes', description: 'Cubre más superficie con menos juntas. Se arma rápido.' },
  ric1000: { use: 'Interior, pantallas grandes y curvas', description: 'La versión curva del RI1000, para escenarios y producciones.', cover: 'mmexport1779915683497.webp' },
  re500: { use: 'Exterior, giras y eventos', description: 'Gabinete chico para eventos al aire libre. El frente tiene protección IP65.', cover: 'mmexport1779915677419.webp' },
  rec500: { use: 'Exterior, pantallas curvas', description: 'La versión curva del RE500, para armar curvas al aire libre.', cover: 'mmexport1779915694134.webp' },
  re1000: { use: 'Exterior, pantallas grandes', description: 'Para pantallas grandes al aire libre. Tiene protección IP65.' },
  rec1000: { use: 'Exterior, pantallas grandes y curvas', description: 'La versión curva del RE1000. Arma pantallas cóncavas o convexas al aire libre.', cover: 'mmexport1779915683497.webp' },

  // Tótems
  ti520: { use: 'Interior, publicidad', description: 'Tótem vertical de alta definición. Es el más angosto de la línea.', quote: 'el tótem TI520' },
  ti640: { use: 'Interior, lobbies y shoppings', description: 'Tótem de alta definición para lobbies, shoppings y aeropuertos.', quote: 'el tótem TI640' },
  'te960-s': { use: 'Exterior, una cara', description: 'Para publicidad en la vía pública. Tiene brillo alto, para leerse de día.', quote: 'el tótem TE960-S' },
  'te960-d': { use: 'Exterior, doble cara', description: 'Tiene pantalla de los dos lados: se ve en los dos sentidos de circulación.', quote: 'el tótem TE960-D' },

  // Pisos LED
  pdance: { use: 'Muestra video', description: 'Para escenarios, discotecas y eventos.', quote: 'el piso LED PDANCE' },
  'p60-disco': { use: 'Efectos de luz', description: 'Piso de luces RGB para pistas de baile y eventos.', quote: 'el piso LED P-60 DISCO' },
  'pi-rgb': { use: 'Efecto infinito', description: 'Piso de luces RGB para pistas de baile y eventos.', quote: 'el piso LED PI-RGB' },

  // Pórticos. El tipo no se publica: products.json llama "de gran formato" al LPR-1264 y también "de formato medio".
  'lpr-9648': { use: 'Rutas y autopistas', description: 'Cartel de señalización que se monta sobre un pescante.', quote: 'el pórtico LPR-9648', omit: ['tipo', 'aplicacion'] },
  'lpr-1248': { use: 'Avenidas y autopistas', description: 'Pórtico de gran formato. El mensaje se cambia en tiempo real.', quote: 'el pórtico LPR-1248', omit: ['tipo'] },
  'lpr-1264': { use: 'Rutas y avenidas', description: 'Pórtico de señalización para rutas y avenidas.', quote: 'el pórtico LPR-1264', omit: ['tipo'] },

  // Soluciones
  cartelera: { use: 'Frente del colectivo', description: 'Muestra el número de línea y el destino. Es a color y se programa.', quote: 'la cartelera LED para colectivos', omit: ['tipo', 'aplicacion'] },
  'luneta-led': { use: 'Parte trasera del colectivo', description: 'Pantalla a color para la luneta. Se controla por 4G y GPS.', quote: 'la luneta LED para colectivos', omit: ['tipo', 'aplicacion'] },
  'sh-1696': { use: 'Proyectos a medida', description: 'Pantalla de diseño especial, con dos caras.', omit: ['aplicacion'] },

  // Iluminación profesional
  'cmb-7r': { use: 'Cabezal móvil beam', description: 'Haz concentrado de largo alcance para shows y eventos.' },
  'cmb-20r': { use: 'Cabezal móvil beam', description: 'Más potencia, para escenarios grandes y festivales.' },
  'cmr-250-led': { use: 'Cabezal móvil 3 en 1', description: 'Hace beam, spot y wash con un solo equipo.', omit: ['tipo'] },
  'cmr-400-led': { use: 'Cabezal móvil 3 en 1', description: 'Hace beam, spot y wash con un solo equipo. Para producciones grandes.', omit: ['tipo'] },
  'lb-1040-led': { use: 'Barra móvil para escenarios', description: 'Son diez cabezas que se mueven por separado.', omit: ['tipo'] },
  'st-960-led': { use: 'Flash estroboscópico', description: 'Golpes de luz para shows en vivo.', omit: ['tipo'] },
};

/** Texto alternativo por foto. Varios modelos comparten fotos, por eso va por archivo y no por modelo. */
const PL = 'imagenes_productos/pantallas_led', TS = 'imagenes_productos/tour_series', RE = 'imagenes_productos_restantes';
const TO = 'imagenes_productos/totems', PI = 'imagenes_productos/pisos_led', SO = 'imagenes_productos/soluciones', IL = 'imagenes_productos/iluminacion_profesional';
export const alts: Record<string, string> = {
  [`${PL}/indoor/IFI960.webp`]: 'Módulo encendido delante de la estructura trasera',
  [`${PL}/indoor/RI640.webp`]: 'Panel encendido y gabinete visto de atrás',
  [`${PL}/indoor/ri640/ri640-1.webp`]: 'Dorso del gabinete',
  [`${PL}/indoor/ri640/ri640-4.webp`]: 'Dorso del gabinete en ángulo, con sus trabas',
  [`${PL}/indoor/RI960.webp`]: 'Panel encendido y puerta trasera de dos hojas',
  [`${PL}/outdoor/VP960.webp`]: 'Panel encendido, con el canto del gabinete a la vista',
  [`${PL}/outdoor/RE640.webp`]: 'Panel encendido y gabinete visto de atrás',
  [`${PL}/outdoor/re640/re640-1.webp`]: 'Dorso del gabinete',
  [`${PL}/outdoor/re640/re640-4.webp`]: 'Dorso del gabinete en ángulo, con sus trabas',
  [`${PL}/outdoor/RE960.webp`]: 'Panel encendido y puerta trasera de dos hojas',

  [`${RE}/RI-RO-500/mmexport1779842190832.webp`]: 'Panel encendido y gabinete visto de atrás',
  [`${RE}/RI-RO-500/mmexport1779915677419.webp`]: 'Gabinete visto de atrás delante de un panel encendido',
  [`${RE}/RIC-ROC-500/ec55a2f1-811e-450c-8aee-3acb8bfebefc.webp`]: 'Dorso del gabinete delante de un panel encendido',
  [`${RE}/RIC-ROC-500/mmexport1779842182615.webp`]: 'Dorso del gabinete en ángulo',
  [`${RE}/RIC-ROC-500/mmexport1779915694134.webp`]: 'Dorso del gabinete y panel encendido',
  [`${RE}/RIC-ROC-500+/mmexport1779915646291.webp`]: 'Dorso del gabinete, de frente',
  [`${RE}/RIC-ROC-500+/mmexport1779915658132.webp`]: 'Dorso del gabinete, inclinado',
  [`${RE}/RIC-ROC-500+/mmexport1779915663474.webp`]: 'Paneles encendidos unidos en esquina',
  [`${RE}/RIC-ROC-500+/mmexport1779915699273.webp`]: 'Dorso del gabinete en ángulo, con sus trabas',
  [`${RE}/RI-RO-1000/mmexport1779915707088.webp`]: 'Dos gabinetes verticales unidos, vistos de atrás',
  [`${RE}/RIC-ROC-1000/3f641732-a774-4649-b411-81e86f0fa4a4.webp`]: 'Gabinete vertical visto de atrás delante de un panel encendido',
  [`${RE}/RIC-ROC-1000/mmexport1779915683497.webp`]: 'Panel vertical encendido y gabinete visto de atrás',
  [`${RE}/RIC-ROC-1000/mmexport1779915707088.webp`]: 'Dos gabinetes verticales unidos, vistos de atrás',

  [`${TS}/indoor/rif500/rif500-1.webp`]: 'Dorso del gabinete en ángulo',
  [`${TS}/indoor/rif500/rif500-2.webp`]: 'Panel encendido y dorso del gabinete',
  [`${TS}/indoor/rif500/rif500-3.webp`]: 'Paneles unidos en un anillo curvo',
  [`${TS}/indoor/rif500/rif500-4.webp`]: 'Marco del gabinete sin módulos',
  [`${TS}/indoor/ri1000/ri1000-1.webp`]: 'Gabinete vertical visto de atrás delante de un panel encendido',
  [`${TS}/indoor/ri1000/ri1000-2.webp`]: 'Marco del gabinete sin módulos',
  [`${TS}/outdoor/re1000/re1000-2.webp`]: 'Gabinete vertical visto de atrás delante de un panel encendido',

  [`${TO}/indoor/TI520.webp`]: 'Tótem angosto con la pantalla encendida',
  [`${TO}/indoor/TI520-2.webp`]: 'Tótem angosto visto desde el otro lado',
  [`${TO}/indoor/TI640.webp`]: 'Tótem de frente con la pantalla encendida',
  [`${TO}/outdoor/TE960-S.webp`]: 'Tótem de exterior de frente, con su columna',
  [`${TO}/outdoor/TE960-S-2.webp`]: 'Tótem de exterior de perfil',
  [`${TO}/outdoor/TE960-D.webp`]: 'Tótem de doble cara en ángulo, con su columna',

  [`${PI}/PDANCE.webp`]: 'Panel de piso encendido en varios colores, de frente',
  [`${PI}/PDANCE-1.webp`]: 'Panel de piso encendido en varios colores, en ángulo',
  [`${PI}/P60DISCO-2.webp`]: 'Panel de piso con círculos de luz, de frente',
  [`${PI}/P60DISCO-3.webp`]: 'Panel de piso con círculos de luz, en ángulo',
  [`${PI}/PIRGB-2.webp`]: 'Panel de piso con efecto infinito encendido en celeste',
  [`${PI}/PIRGB.webp`]: 'Panel de piso apagado',

  [`${SO}/LPR9648.webp`]: 'Cartel rojo de control vehicular sobre un brazo',
  [`${SO}/LPR1248.webp`]: 'Pórtico municipal con dos columnas y pantalla en el travesaño',
  [`${SO}/LPR1248-2.webp`]: 'Pórtico municipal visto desde el otro lado',
  [`${SO}/LPR1264.webp`]: 'Pórtico verde con dos pantallas en el travesaño',
  [`${SO}/LPR1264-2.webp`]: 'Panel LED del pórtico, apagado',
  [`${SO}/CARTELERA.webp`]: 'Colectivo de frente con la cartelera encendida',
  [`${SO}/CARTELERA-2.webp`]: 'Colectivo en ángulo con la cartelera encendida',
  [`${SO}/LUNETA.webp`]: 'Colectivo de atrás con el número de línea en la luneta',
  [`${SO}/LUNETA-2.webp`]: 'Colectivo de atrás, en ángulo, con la luneta encendida',
  [`${SO}/SH1696.webp`]: 'Pantalla de dos caras, en ángulo',
  [`${SO}/SH1696-2.webp`]: 'Pantalla de dos caras, de frente',

  [`${IL}/beam/cmb_7_r/cbm7r-1.webp`]: 'Cabezal inclinado, de frente',
  [`${IL}/beam/cmb_7_r/cmb7r-2.webp`]: 'Cabezal inclinado hacia arriba',
  [`${IL}/beam/cmb_7_r/cmb7r-3.webp`]: 'Dorso con los conectores',
  [`${IL}/beam/cmb_7_r/cmb7r-4.webp`]: 'Cabezal de costado',
  [`${IL}/beam/cmb_7_r/cmb7r-5.webp`]: 'Cabezal vertical, de frente',
  [`${IL}/beam/cmb_20_r/cmb20r-1.webp`]: 'Cabezal inclinado, de frente',
  [`${IL}/beam/cmb_20_r/cmb20r-2.webp`]: 'Dorso con los conectores',
  [`${IL}/beam/cmb_20_r/cmb20r-3.webp`]: 'Cabezal inclinado, en ángulo',
  [`${IL}/beam/cmb_20_r/cmb20r-4.webp`]: 'Cabezal de costado',
  [`${IL}/3_en_1/cmr_250_led/cmr250-2.webp`]: 'Cabezal inclinado, en ángulo',
  [`${IL}/3_en_1/cmr_250_led/cmr250-3.webp`]: 'Detalle de la lente',
  [`${IL}/3_en_1/cmr_250_led/cmr250-4.webp`]: 'Cabezal de frente',
  [`${IL}/3_en_1/cmr_400_led/cmr_400.webp`]: 'Cabezal vertical, de frente',
  [`${IL}/3_en_1/cmr_400_led/cmr_400-2.webp`]: 'Cabezal inclinado',
  [`${IL}/3_en_1/cmr_400_led/cmr_400-3.webp`]: 'Cabezal de costado',
  [`${IL}/3_en_1/cmr_400_led/cmr_400-4.webp`]: 'Dorso del cabezal',
  [`${IL}/barra_movil/barramovil-1.webp`]: 'Barra de diez cabezas, de frente',
  [`${IL}/barra_movil/barramovil-2.webp`]: 'Barra de diez cabezas, en ángulo',
  [`${IL}/flashes/st_960_led/st960-2.webp`]: 'Flash en ángulo sobre su soporte',
  [`${IL}/flashes/st_960_led/st960-3.webp`]: 'Flash de frente',
  [`${IL}/flashes/st_960_led/st960-4.webp`]: 'Flash de perfil',
  [`${IL}/flashes/st_960_led/st960-5.webp`]: 'Dorso con los conectores',
};
