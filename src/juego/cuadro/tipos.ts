/* Los datos que se comparten mientras se dibuja un cuadro */

import type { V3 } from '../../comun/tipos';
import type { Jugador } from '../../partida/tipos';

/** Lo que varias partes de un cuadro necesitan saber */
export interface Cuadro {
  /** segundos desde el anterior */
  dt: number;
  /** la persona que maneja este equipo */
  controlado: Jugador | null;
  /** por turnos, al que le toca; si no, el mismo de recién */
  actual: Jugador | null;
  /** a quién sigue la cámara */
  seguido: Jugador | null;
  /** dónde se dibuja cada pelota */
  lugares: Map<number, V3>;
  /** el controlado puede tirar ya */
  puedeTirar: boolean;
}
