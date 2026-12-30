/* Medidas de la pelota, el hoyo, las paredes y los mecanismos. 1 unidad es más o menos 1 baldosa chica */

/** Medidas del mundo (1 unidad ≈ 1 baldosa chica) */
export const M = {
  G: 22, // gravedad
  RB: 0.2, // radio normal de la pelota
  RXL: 0.56, // Super Size: es más grande que el hoyo, así que queda trabada en la boca
  RXS: 0.11, // Fun Size
  RH: 0.5, // radio del hoyo: dos pelotas y media de ancho
  PROF: 1.5, // profundidad del hoyo
  ALTO_PARED: 0.5,
  ANCHO_PARED: 0.4,
  ANCHO_MURO: 0.36,
  ANCHO_AIRE: 2.2,
  ALTO_AIRE: 2.4, // el chorro de viento mide lo mismo que la hélice
  R_BUMPER: 0.56,
  ALTO_BUMPER: 0.3,
  R_TRAMPOLIN: 0.8,
  R_ASPA: 0.17,
  ALTO_ASPA: 0.25,
  R_EJE: 0.34,
  R_PORTAL: 0.66
};
/** Cuánto camino vale un golpe: una copa que suma queda, para los bots, así de lejos */
export const GOLPE = 8;
