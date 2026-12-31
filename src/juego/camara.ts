/* Lo que el jugador le puede pedir a la cámara */

import type { V3 } from '../comun/tipos';
import { juego, yo } from './estado';

/** La gira el jugador: desde ahí no se acomoda sola, hasta el próximo tiro */
export function girarCamara(dx: number, dy: number) {
  juego.escena.cam.girar(dx, dy);
  juego.hoyo.girado = true;
}
/** Vuelve a quedar detrás de la pelota */
export function centrarCamara() {
  const { cam } = juego.escena;
  const jugador = yo();
  cam.cambiar(1);
  if (jugador) {
    cam.encarar(jugador.bola.p);
  }
}
/** El centro de la cancha entera, visto desde el hoyo que se juega */
export function centroDeLaCancha(): V3 {
  const { campo } = juego.escena;
  const origen = campo.origenDe(campo.actual);
  return { x: campo.centro.x - origen.x, y: -origen.y - 1, z: campo.centro.z - origen.z };
}
