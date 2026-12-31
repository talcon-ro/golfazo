/* Qué pasa al activar un poder desde el HUD */

import { PODERES, type IdPoder } from '../../configuracion/poderes';
import { aviso } from '../../interfaz/avisos';
import { motivoNoUsar, usarPoder } from '../../partida/poderes';
import type { Jugador } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { esDeAca, juego, soltarMira, yo } from '../estado';
import { pideRival, terminarColocar } from './colocar';
import { abrirListaDeRivales } from './rivales';

/** Se activó un poder del HUD. Los que no piden nada se usan ya; el resto se termina de elegir en la cancha.
 * de: el jugador, si no es el que tira. Por turnos también pueden los que ya embocaron */
export function tocarPoder(casillero: number, de?: number) {
  const { partida } = juego;
  const jugador = de === undefined ? yo() : partida.jugadores[de];
  const id = jugador?.poderes[casillero];
  if (!jugador || !esDeAca(jugador) || !id) {
    return;
  }

  // tocar otra vez el que se está colocando es arrepentirse
  const seArrepiente = juego.coloca?.id === id && juego.coloca.jugador === jugador;
  terminarColocar();
  if (seArrepiente) {
    return;
  }

  const motivo = motivoNoUsar(partida, jugador, id);
  if (motivo) {
    aviso(motivo);
    sonar('suelta');
    return;
  }

  soltarMira();
  if (PODERES[id].pide) {
    empezarAColocar(id, jugador);
  } else {
    usarPoder(partida, jugador, casillero);
  }
}
function empezarAColocar(id: IdPoder, jugador: Jugador) {
  const { cam } = juego.escena;
  const { modo, pitch, dist, yaw } = cam;
  juego.coloca = {
    id,
    jugador,
    lugar: null,
    motivo: '',
    direccion: yaw,
    cursor: null,
    fijo: false,
    lejos: false,
    camara: { modo, pitch, dist }
  };
  if (id === 'teleport') {
    // detrás de la pelota, pero más de arriba y de lejos: se ve hasta dónde llega
    cam.modo = 1;
    cam.pitch = Math.max(pitch, 0.95);
    cam.dist = Math.max(dist, 15);
  } else {
    cam.cambiar(2);
  }

  if (pideRival()) {
    abrirListaDeRivales();
  }
}
