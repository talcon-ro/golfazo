/* Mientras rueda una pelota, su equipo cuenta dónde está: [jugador, x, y, z, velocidad x, y, z] */

import type { Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { llegoUnaPosicion } from '../pelotas';

/** Cada cuántos segundos se mandan */
const CADA_CUANTO = 0.06;
let pasaron = 0;

/** Manda las de mis pelotas, unas cuantas veces por segundo */
export function mandarPosiciones(dt: number) {
  const { sala, demo, partida, jugandoEnSala } = juego;
  if (!sala || demo || !jugandoEnSala) {
    return;
  }

  pasaron += dt;
  if (pasaron < CADA_CUANTO) {
    return;
  }

  pasaron = 0;
  const enMovimiento = partida.jugadores.filter(
    jugador => partida.propio(jugador) && (jugador.fase === 'rueda' || jugador.fase === 'cae')
  );
  if (enMovimiento.length) {
    sala.enviar({ k: 'pos', l: enMovimiento.map(empacar) });
  }
}
function empacar({ i, bola: { p, v } }: Jugador): number[] {
  return [i, ...[p.x, p.y, p.z, v.x, v.y, v.z].map(alMilimetro)];
}
const alMilimetro = (metros: number) => Math.round(metros * 1000) / 1000;

/** Llegaron las de otro equipo */
export function ponerPosiciones(lista: number[][]) {
  const { partida } = juego;
  for (const [jugador, x, y, z, vx, vy, vz] of lista) {
    const j = partida.jugadores[jugador];
    if (j && !partida.propio(j)) {
      const p = { x, y, z };
      const v = { x: vx, y: vy, z: vz };
      llegoUnaPosicion(jugador, p, v);
      j.bola.p = { ...p };
      j.bola.v = { ...v };
    }
  }
}
