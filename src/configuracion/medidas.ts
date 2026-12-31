/* Medidas de la pelota, el hoyo, las paredes y los mecanismos. 1 unidad es más o menos una baldosa chica */

export const MEDIDAS = {
  GRAVEDAD: 22,

  // ---- la pelota ----
  RADIO_PELOTA: 0.2,
  /** Más grande que el hoyo a propósito: queda trabada en la boca */
  RADIO_SUPER_SIZE: 0.56,
  RADIO_FUN_SIZE: 0.11,

  // ---- el hoyo ----
  /** Dos pelotas y media de ancho */
  RADIO_HOYO: 0.5,
  PROFUNDIDAD_HOYO: 1.5,

  // ---- las paredes ----
  ALTO_PARED: 0.5,
  /** Las que bordean el piso */
  ANCHO_PARED: 0.4,
  /** Las sueltas, en el medio de un hoyo */
  ANCHO_MURO: 0.36,

  // ---- los mecanismos ----
  /** El chorro de viento mide lo mismo que la hélice que lo tira */
  ANCHO_VIENTO: 2.2,
  ALTO_VIENTO: 2.4,
  RADIO_BUMPER: 0.56,
  ALTO_BUMPER: 0.3,
  RADIO_TRAMPOLIN: 0.8,
  /** Cada brazo de un aspa es un tubo: su radio, a qué altura gira y el radio del eje */
  RADIO_ASPA: 0.17,
  ALTO_ASPA: 0.25,
  RADIO_EJE: 0.34,
  RADIO_PORTAL: 0.66
};

/** Cuánto camino vale un golpe. Para los bots, una copa que suma golpes queda así de más lejos por cada uno */
export const CAMINO_POR_GOLPE = 8;
