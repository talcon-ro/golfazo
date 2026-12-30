/* Los números de las reglas: tiempos, vidas y alcances. Cambiá uno y se nota en todo el juego.
   Los segundos son segundos de juego: si la computadora va lenta, se estiran con la partida. */

// ---- el reloj ----

/** Cuánto tiempo tiene cada jugador para terminar un hoyo */
export const segundosDelHoyo = (par: number) => 60 + par * 20;
/** Con más segundos que estos se juega sin apuro, y el reloj no se muestra */
export const SIN_RELOJ = 36000;
/** Golpes que se suman si se acaba el tiempo sin embocar */
export const GOLPES_DE_CASTIGO = 2;
/** En ese caso nunca se anotan menos que el par más estos */
export const MINIMO_SOBRE_EL_PAR = 3;
/** Lo que se anota a quien se le acabó el tiempo. No hay un máximo de golpes */
export const golpesSinTiempo = (golpes: number, par: number) =>
  Math.max(golpes + GOLPES_DE_CASTIGO, par + MINIMO_SOBRE_EL_PAR);

// ---- la copa ----

/** Cuánto se la ve caer adentro del hoyo antes de sacarla de la cancha */
export const SEGUNDOS_EN_LA_COPA = 2.6;
/** Super Size no entra: cuánto queda trabada en la boca hasta achicarse y caer */
export const SEGUNDOS_TRABADA = 2.4;

// ---- las cajas "?" y los poderes ----

/** Cuánto tarda en volver una caja "?" que ya se rompió */
export const SEGUNDOS_SIN_CUBO = 12;
/** Choques que aguanta un bumper puesto por un jugador */
export const VIDAS_DEL_BUMPER = 3;
/** Hasta qué distancia de la pelota llega Teleport */
export const ALCANCE_TELEPORT = 8;
/** Separación entre las tres miras de One Too Many, en radianes */
export const ABANICO_DE_MIRAS = 0.42;
/** El viento del poder Wind: con qué fuerza sopla */
export const FUERZA_WIND = 6;
/** Cuánto dura cada poder que queda puesto */
export const SEGUNDOS_WIND = 30;
export const SEGUNDOS_TORNADO = 30;
export const SEGUNDOS_GAS = 25;
export const SEGUNDOS_UNLOVABALL = 20;
