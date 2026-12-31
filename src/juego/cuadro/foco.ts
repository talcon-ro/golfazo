/* A quién sigue la cámara y a dónde mira */

import type { V3 } from '../../comun/tipos';
import { copaCerca } from '../../mundo/suelo';
import type { Jugador } from '../../partida/tipos';
import { juego, soloMira } from '../estado';
import type { Cuadro } from './tipos';

const primeroQueJuega = () => juego.partida.jugadores.find(jugador => jugador.fase !== 'listo') ?? null;

/** Cuando se termina de mirar la copa, o quien se miraba terminó, pasa a otro que siga jugando */
export function elegirAQuienMirar(dt: number) {
  const { hoyo, partida } = juego;
  if (hoyo.fijo) {
    hoyo.fijo.t -= dt;
    if (hoyo.fijo.t <= 0 && !partida.config.turnos) {
      hoyo.fijo = null;
      if (partida.estado === 'juego') {
        hoyo.seguido = primeroQueJuega();
      }
    }
  }

  if (hoyo.seguido?.fase === 'listo') {
    hoyo.seguido = primeroQueJuega() ?? hoyo.seguido;
  }

  if (soloMira() && !hoyo.seguido) {
    hoyo.seguido = primeroQueJuega();
  }
}
/** Mientras juega, uno mismo. Después, el elegido */
export function aQuienSeguir(actual: Jugador | null): Jugador | null {
  const { hoyo, partida } = juego;
  return (actual && actual.fase !== 'listo') || partida.config.turnos ? actual : hoyo.seguido;
}
/** El botón "Ver otro" */
export function mirarAlSiguiente() {
  const { hoyo, partida } = juego;
  const jugando = partida.jugadores.filter(jugador => jugador.fase !== 'listo');
  if (jugando.length) {
    hoyo.seguido = jugando[(jugando.indexOf(hoyo.seguido!) + 1) % jugando.length];
  }
}

/** El punto que tiene que mirar la cámara en este cuadro */
export function aDondeMirar(cuadro: Cuadro): V3 {
  const { demo, menu, partida, hoyo } = juego;
  const { dt, actual, seguido, lugares } = cuadro;
  if (demo) {
    return menu.moverCamara(dt, i => {
      const jugador = partida.jugadores[i];
      return jugador && jugador.fase !== 'listo' && jugador.fase !== 'cae' ? lugares.get(i)! : null;
    });
  }

  const copa = copaCerca(partida.mundo, (hoyo.fijo?.p ?? actual?.bola.p) || partida.mundo.salida);
  if (partida.estado === 'finHoyo') {
    return copa;
  }

  if (hoyo.fijo) {
    return hoyo.fijo.p;
  }

  if (!seguido) {
    return copa;
  }

  // si se cae, la cámara no baja mucho más que el lugar de donde salió
  const p = lugares.get(seguido.i)!;
  return { ...p, y: Math.max(p.y, seguido.previa.p.y - 2.2) };
}
