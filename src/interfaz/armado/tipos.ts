/* Lo que se elige antes de jugar */

import type { Mapa } from '../../mapas/tipos';
import type { Ficha } from '../../partida/tipos';

/** A qué se va a jugar */
export interface QueJugar {
  modo: 'casual' | 'torneo';
  /** número de la cancha, en casual */
  cancha: number;
  /** un mapa propio, en lugar de una cancha del juego */
  mapa?: Mapa;
  /** cuántos hoyos, en torneo */
  cuantas: number;
}
/** Lo que elige quien arma la partida: qué jugar y con quién */
export interface Armado extends QueJugar {
  jugadores: Ficha[];
}
