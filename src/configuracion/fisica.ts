/* Los números de la física: cuánto corre, frena y rebota la pelota, y cuánto empujan el viento y los poderes.
   Cambiar uno cambia todos los hoyos: después conviene correr `npm test`, que avisa si alguno dejó de poder hacerse.
   Las distancias van en unidades (1 es más o menos una baldosa chica) y los tiempos en segundos. */

import { MEDIDAS } from './medidas';

export const FISICA = {
  GRAVEDAD: MEDIDAS.GRAVEDAD,
  /** Cuánto se calcula por vez. Más chico es más exacto, pero le da más trabajo a la computadora */
  PASO: 1 / 240,

  // ---- el tiro ----
  /** Velocidad de un tiro con toda la fuerza */
  VELOCIDAD_MAXIMA: 20,
  /** Cuánto gira al salir del golpe: 1 sería salir ya rodando, sin patinar */
  GIRO_INICIAL: 0.55,

  // ---- cómo frena ----
  /** Lo que frena siempre, vaya rápido o despacio */
  ROCE: 1.9,
  /** Lo que se suma según la velocidad: cuanto más rápido va, más frena */
  ROCE_POR_VELOCIDAD: 0.27,
  /** Lo que frena mientras patina. Es también lo que la hace empezar a girar */
  ROCE_PATINANDO: 8.5,
  /** Qué parte de cada roce queda con Ice Rink */
  EN_HIELO: { ROCE: 0.56, ROCE_POR_VELOCIDAD: 0.72, ROCE_PATINANDO: 0.34 },
  /** Desde esta inclinación la pelota siempre rueda cuesta abajo (seno del ángulo) */
  PENDIENTE_MINIMA: 0.012,
  /** Si a los tantos segundos sigue en movimiento, empieza a frenar de más */
  SEGUNDOS_HASTA_FRENAR: 9,
  /** Y a los tantos se la detiene */
  SEGUNDOS_MAXIMOS: 16,

  // ---- rebotes: 1 conserva toda la velocidad y 0 la pierde ----
  /** Contra una pared, de frente */
  REBOTE: 0.74,
  /** Al caer sobre el piso */
  PIQUE: 0.44,
  /** Lo que conserva a lo largo de la pared, al pegarle de costado */
  CONSERVA_AL_ROZAR: 0.985,

  // ---- el hoyo ----
  /** Más rápido que esto, el borde del hoyo la puede escupir */
  VELOCIDAD_QUE_EMBOCA: 8.6,

  // ---- la cancha ----
  /** Cuánto empuja todo el viento: el de los ventiladores, el de Wind y el del creador */
  VIENTO: 1.35,
  /** Portales que puede cruzar en un mismo tiro */
  MAX_PORTALES: 6,

  // ---- los poderes ----
  /** Wind: a qué velocidad se lleva a una pelota, por cada unidad de fuerza */
  ARRASTRE_DE_WIND: 0.5,
  RADIO_AGUJERO_NEGRO: 3.2,
  RADIO_TORNADO: 2.3,
  /** Unlovaball: hasta dónde aleja a las demás, y con cuánta fuerza */
  RADIO_RECHAZO: 4.4,
  FUERZA_RECHAZO: 78
};
