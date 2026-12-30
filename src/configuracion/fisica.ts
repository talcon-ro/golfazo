/* Los números de la física: fuerza del tiro, roce, rebotes, viento y poderes que empujan */

import { M } from './medidas';

/** Constantes de juego (unidades y segundos) */
export const F = {
  G: M.G,
  VMAX: 20,
  MU: 1.9,
  K: 0.27, // rodamiento: una parte constante y otra proporcional a la velocidad
  PATINA: 8.5, // roce mientras desliza sin rodar: es lo que la hace girar
  GIRO0: 0.55, // giro con el que sale del golpe (1 = ya rodando)
  REBOTE: 0.74,
  PIQUE: 0.44,
  TANG: 0.985,
  VCAP: 8.6, // más rápido que esto, el borde del hoyo la puede escupir
  PLANO: 0.012, // pendiente (seno) desde la que la gravedad siempre le gana al roce
  HIELO: { mu: 0.56, k: 0.72, patina: 0.34 }, // cuánto queda del roce normal con Ice Rink
  DT: 1 / 240, // paso fijo; además se subdivide si avanza más de medio radio
  SOPLO: 1.35, // cuánto empuja todo el viento: ventiladores, Wind y el del creador
  ARRASTRE: 0.5, // Wind: a qué velocidad lleva a una pelota, por cada unidad de fuerza
  T_FRENO: 9,
  T_MAX: 16,
  MAX_PORTALES: 6,
  R_NEGRO: 3.2,
  R_TORNADO: 2.3,
  R_REPELE: 4.4,
  REPELE: 78
};
