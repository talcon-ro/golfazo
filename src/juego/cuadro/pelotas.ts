/* Junta lo que hace falta para dibujar cada pelota */

import { SEGUNDOS_EN_LA_COPA, SEGUNDOS_TRABADA } from '../../configuracion/reglas';
import type { VistaBola } from '../../escena/bolas/bolas';
import type { Efectos, Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { pelotaDeporteDe } from '../sorteos';
import type { Cuadro } from './tipos';

/** Embocó recién y todavía se la ve caer hasta el fondo */
export const entraEnLaCopa = (j: Jugador) => j.embocada && j.desdeQueEmboco < SEGUNDOS_EN_LA_COPA;
/** Los efectos a la vista: los del tiro mientras rueda, y si no, los del próximo */
export const efectosALaVista = (j: Jugador): Efectos =>
  j.fase === 'rueda' && !j.empujado ? j.esteTiro : j.proximoTiro;

/** Las que todavía no salieron no se ven, y las de los rivales se pueden esconder */
export function seVe(j: Jugador, { actual, seguido }: Cuadro): boolean {
  const { demo, conRivales } = juego;
  const estaEnJuego = j.fase !== 'listo' || entraEnLaCopa(j);
  const propia = j === actual;
  return estaEnJuego && (demo || propia || (j.salio && (conRivales || j === seguido)));
}

/** Le pasa a la escena cómo se ve cada pelota en este cuadro */
export function dibujarPelotas(cuadro: Cuadro) {
  const { escena, partida } = juego;
  const vistas = partida.jugadores.map((j): VistaBola => {
    const seHunde = entraEnLaCopa(j);
    return {
      jugador: j.i,
      color: j.color,
      p: cuadro.lugares.get(j.i)!,
      v: j.bola.v,
      w: j.bola.w,
      // en la copa se achica hasta desaparecer
      radio:
        j.bola.r *
        (j.embocada ? Math.max(0.01, Math.min(1, (SEGUNDOS_EN_LA_COPA - j.desdeQueEmboco) * 3)) : 1),
      propia: partida.propio(j),
      visible: seVe(j, cuadro),
      rueda: j.fase === 'rueda' || j.fase === 'cae' || seHunde,
      cae: j.fase === 'cae',
      efectos: efectosALaVista(j),
      piel: pelotaDeporteDe(j.i),
      repele: j.quedaUnlovaball > 0 && j.fase !== 'listo',
      gas: j.quedaGas > 0,
      traba: j.fase === 'rueda' ? j.quedaTrabada / SEGUNDOS_TRABADA : 0
    };
  });
  escena.bolas.poner(vistas, cuadro.dt);
}
