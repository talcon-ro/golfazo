/* Cuántas miras hay, cuánto se balancean y por cuál sale la pelota */

import { uno } from '../../comun/azar';
import { ABANICO_DE_MIRAS } from '../../configuracion/reglas';
import type { Apunte } from '../../escena/efectos/mira/fuerza';
import { balanceo, tresMiras } from '../../partida/mira';
import type { Jugador } from '../../partida/tipos';
import { juego, yo } from '../estado';

/** Hacia dónde saldría el tiro en este instante, y cómo se dibuja. El tirador marca el centro y las puntas se
 * balancean a los costados; los poderes lo complican. Con One Too Many hay tres */
export function punteria(
  jugador: Jugador,
  base: number,
  fuerza: number
): { dirs: number[]; miras: Apunte[] } {
  const { proximoTiro: efectos } = jugador;
  const alReves = efectos.reversi ? Math.PI : 0;
  const vueltas = efectos.twisted ? juego.hoyo.vueltas : 0;
  const miras = desvios(jugador, fuerza).map(desvio => ({
    dir: base + desvio + alReves + vueltas,
    jala: base + (efectos.toomany ? desvio : 0)
  }));
  return { dirs: miras.map(mira => mira.dir), miras };
}
/** Cuánto se corre cada mira del centro. Steady las deja quietas */
function desvios({ proximoTiro: efectos }: Jugador, fuerza: number): number[] {
  const { reloj } = juego.escena;
  if (efectos.toomany) {
    return efectos.steady ? [-ABANICO_DE_MIRAS, 0, ABANICO_DE_MIRAS] : tresMiras(reloj);
  }

  return [efectos.steady ? 0 : balanceo(reloj, fuerza)];
}

/** Con One Too Many, la mira verdadera se sortea en cada tiro */
export function tirar(base: number, fuerza: number) {
  const { partida, hud } = juego;
  const jugador = yo();
  if (!jugador || !partida.puede(jugador)) {
    return;
  }

  hud.soltar();
  partida.disparar(jugador, uno(punteria(jugador, base, fuerza).dirs), fuerza);
}
