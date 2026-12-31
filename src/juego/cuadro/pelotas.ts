/* Junta lo que hace falta para dibujar cada pelota */

import { SEGUNDOS_EN_LA_COPA, SEGUNDOS_TRABADA } from '../../configuracion/reglas';
import type { VistaBola } from '../../escena/bolas/bolas';
import type { Efectos, Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { pelotaDeporteDe } from '../sorteos';
import type { Cuadro } from './tipos';

/** Embocó recién y todavía se la ve caer hasta el fondo */
export const entraEnLaCopa = (jugador: Jugador) =>
  jugador.embocada && jugador.desdeQueEmboco < SEGUNDOS_EN_LA_COPA;
/** Los efectos a la vista: los del tiro mientras rueda, y si no, los del próximo */
export const efectosALaVista = (jugador: Jugador): Efectos =>
  jugador.fase === 'rueda' && !jugador.empujado ? jugador.esteTiro : jugador.proximoTiro;

/** Las que todavía no salieron no se ven, y las de los rivales se pueden esconder */
export function seVe(jugador: Jugador, { actual, seguido }: Cuadro): boolean {
  const { demo, conRivales } = juego;
  const estaEnJuego = jugador.fase !== 'listo' || entraEnLaCopa(jugador);
  const propia = jugador === actual;
  return estaEnJuego && (demo || propia || (jugador.salio && (conRivales || jugador === seguido)));
}

/** Le pasa a la escena cómo se ve cada pelota en este cuadro */
export function dibujarPelotas(cuadro: Cuadro) {
  const { escena, partida } = juego;
  const vistas = partida.jugadores.map((jugador): VistaBola => {
    const seHunde = entraEnLaCopa(jugador);
    return {
      jugador: jugador.i,
      color: jugador.color,
      p: cuadro.lugares.get(jugador.i)!,
      v: jugador.bola.v,
      w: jugador.bola.w,
      // en la copa se achica hasta desaparecer
      radio:
        jugador.bola.r *
        (jugador.embocada
          ? Math.max(0.01, Math.min(1, (SEGUNDOS_EN_LA_COPA - jugador.desdeQueEmboco) * 3))
          : 1),
      propia: partida.propio(jugador),
      visible: seVe(jugador, cuadro),
      rueda: jugador.fase === 'rueda' || jugador.fase === 'cae' || seHunde,
      cae: jugador.fase === 'cae',
      efectos: efectosALaVista(jugador),
      piel: pelotaDeporteDe(jugador.i),
      repele: jugador.quedaUnlovaball > 0 && jugador.fase !== 'listo',
      gas: jugador.quedaGas > 0,
      traba: jugador.fase === 'rueda' ? jugador.quedaTrabada / SEGUNDOS_TRABADA : 0
    };
  });
  escena.bolas.poner(vistas, cuadro.dt);
}
