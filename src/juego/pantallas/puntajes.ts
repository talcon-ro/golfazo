/* La tarjeta de puntajes durante la partida */

import { tablaPuntos } from '../../interfaz/tablas';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { juego } from '../estado';

/** La tarjeta con los golpes de todos, en cualquier momento de la partida */
export function verPuntajes() {
  const { partida, demo } = juego;
  if (demo) {
    return;
  }

  const { n: nodo, cuerpo } = ventana('Puntajes', 820, cerrarModal);
  cuerpo.append(tablaPuntos(partida, partida.estado !== 'finHoyo'));
  modal(nodo);
}
