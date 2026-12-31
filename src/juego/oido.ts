/* Desde dónde se escucha, y qué tan fuerte llega cada cosa */

import type { V3 } from '../comun/tipos';
import type { Jugador } from '../partida/tipos';
import { juego, yo } from './estado';

/** Lo que mira la cámara: desde ahí se escucha */
let oido: V3 = { x: 0, y: 0, z: 0 };
/** Desde dónde se escucha: donde está la cámara */
export function escucharDesde(p: V3) {
  oido = p;
}
/** Qué tan fuerte se oye algo, de 0 a 1: lo propio, entero; lo ajeno, menos cuanto más lejos. En el menú, nada */
export function seOye(p: V3, jugador?: Jugador): number {
  if (juego.demo) {
    return 0;
  }

  if (jugador && jugador === yo()) {
    return 1;
  }

  return Math.max(0.12, 1 - Math.hypot(p.x - oido.x, p.z - oido.z) / 22) * 0.8;
}
