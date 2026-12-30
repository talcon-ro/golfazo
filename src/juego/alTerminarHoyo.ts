/* Qué sigue cuando todos terminaron un hoyo */

import { finDeLaPrueba } from './creador/finDeLaPrueba';
import { programar } from './espera';
import { juego } from './estado';
import { jugarDeFondo } from './fondo';
import { ceremonia } from './pantallas/ceremonia';
import { resultados } from './pantallas/resultados';

/** Todos terminaron el hoyo: después de un ratito para mirar, lo que sigue */
export function seguirDespuesDelHoyo() {
  const { partida, demo } = juego;
  if (demo) {
    programar(2.5, otroDeFondo);
  } else if (partida.config.prueba) {
    programar(1.7, finDeLaPrueba);
  } else if (partida.ultimoHoyo) {
    programar(2.6, ceremonia);
  } else {
    programar(1.9, resultados);
  }
}
/** En el menú: el próximo hoyo de la misma cancha, u otra cancha. De los mapas propios se ve un hoyo solo */
function otroDeFondo() {
  const { partida } = juego;
  if (partida.ultimoHoyo || partida.config.canchas[0].m) {
    jugarDeFondo();
  } else {
    partida.siguienteHoyo();
  }
}
