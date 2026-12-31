/* Perder corazones y volver a la base */

import { PELEA, PREMIOS } from '../configuracion/ultimoHoyo';
import { nuevaBola } from '../fisica/bola';
import { olvidarPlan } from '../partida/movimiento';
import { corazonesMaximos } from './luchador';
import type { Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

/** Le saca corazones. Si se queda sin ninguno, vuelve a su base después de un ratito */
export function lastimar(partida: UltimoHoyo, luchador: Luchador, cuantos: number, por: Luchador | null) {
  const { jugador } = luchador;
  luchador.corazones -= cuantos;
  luchador.protegido = Math.max(luchador.protegido, PELEA.RESPIRO);
  if (luchador.corazones > 0) {
    return;
  }

  const donde = { ...jugador.bola.p };
  jugador.bola = nuevaBola(luchador.base.salida, jugador.i);
  jugador.fase = 'cae';
  jugador.faltaVolver = PELEA.VUELVE;
  luchador.activas = [0, 0, 0];
  luchador.armada = luchador.embiste = luchador.remata = false;
  if (por) {
    por.hizo.rivales++;
    por.monedas += PREMIOS.RIVAL;
  }

  partida.suceder(luchador, { q: 'sinCorazones', por: por?.jugador ?? null, p: donde });
}

export function volverABase(partida: UltimoHoyo, luchador: Luchador) {
  const { jugador, base } = luchador;
  const estabaAfuera = jugador.fase === 'cae';
  jugador.bola = nuevaBola(base.salida, jugador.i);
  jugador.fase = 'apunta';
  jugador.empujado = false;
  luchador.embiste = luchador.remata = false;
  if (estabaAfuera) {
    luchador.corazones = corazonesMaximos(luchador);
    luchador.protegido = PELEA.PROTEGIDO;
  }

  olvidarPlan(jugador);
  partida.suceder(luchador, { q: 'vuelveABase' });
}
