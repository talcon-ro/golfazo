/* Lo que comparten varios avisos */

import type { V3 } from '../../comun/tipos';
import { VIVO } from '../../configuracion/colores/jugadores';
import type { Jugador } from '../../partida/tipos';
import { juego } from '../estado';

/** El color vivo de un jugador, para las chispas y la pintura del piso */
export const colorVivo = (jugador: Jugador) => VIVO[jugador.color];

/** El mismo punto, apoyado en el piso si lo hay */
export function enElPiso(p: V3): V3 {
  const alto = juego.escena.altura(p.x, p.z);
  return { ...p, y: Number.isNaN(alto) ? p.y : alto };
}
/** Enciende las baldosas de alrededor. denso: de 0 a 1, cuántas */
export function pintarPiso(p: V3, radio: number, color: string, denso: number) {
  const { estela, pintable } = juego.escena;
  estela.salpicar(p, radio, pintable, color, denso);
}
