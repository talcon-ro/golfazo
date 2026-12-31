/* Dibuja la mira y elige la forma del cursor */

import { puntas, PUNTAS } from '../../escena/efectos/mira/fuerza';
import { vuelo } from '../../fisica/simular';
import type { Jugador } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { hayAlgoApoyado } from '../entrada/punteros';
import { juego, tiroEnMano } from '../estado';
import { punteria } from '../punteria/miras';
import type { Cuadro } from './tipos';

/** El tiro que se está armando y se ve: mientras se coloca un poder, ninguno */
export const tiroALaVista = ({ puedeTirar }: Cuadro) => (puedeTirar && !juego.coloca ? tiroEnMano() : null);

/** El aro del piso avisa que podés tirar; el tirador y las puntas aparecen al estirar */
export function dibujarMira(cuadro: Cuadro) {
  const { escena, coloca } = juego;
  const { controlado: jugador, puedeTirar } = cuadro;
  const tiro = tiroALaVista(cuadro);
  const aCiegas = !!jugador?.proximoTiro.guess;
  juego.lienzo.className = cursor(puedeTirar);
  const soloElAro = puedeTirar && !coloca && escena.cam.modo === 1;
  if (jugador && !aCiegas && (tiro || soloElAro)) {
    ponerMira(jugador, cuadro);
  } else {
    escena.mira.ocultar();
  }

  tensar(tiro && !aCiegas ? puntas(tiro.fuerza) : 0);
}
/** La clase de CSS que le da forma al cursor sobre la cancha */
function cursor(puedeTirar: boolean): string {
  if (juego.coloca) {
    return 'pone';
  }

  if (juego.arrastre || hayAlgoApoyado()) {
    return 'arrastra';
  }

  return puedeTirar ? 'apunta' : '';
}
function ponerMira(jugador: Jugador, cuadro: Cuadro) {
  const { escena, partida } = juego;
  const tiro = tiroALaVista(cuadro);
  const fuerza = tiro?.fuerza ?? 0;
  const { miras } = punteria(jugador, tiro?.angulo ?? escena.cam.yawActual, fuerza);
  const mods = partida.mods(jugador);
  if (mods.chip && fuerza > 0) {
    // Chip Shot: el camino por el aire, con la física del tiro
    for (const mira of miras) {
      const { dir } = mira;
      mira.arco = vuelo(
        partida.mundo,
        jugador.bola,
        Math.cos(dir),
        -Math.sin(dir),
        Math.max(0.03, fuerza),
        mods,
        partida.entorno
      );
    }
  }

  escena.mira.poner({
    p: cuadro.lugares.get(jugador.i)!,
    radio: jugador.bola.r,
    fuerza,
    tira: !!tiro,
    miras,
    altura: escena.alturaALaVista,
    t: escena.reloj,
    escala: escena.cam.modo === 2 ? 1.7 : 1
  });
}

let puntasAntes = 0;
/** Un tic por cada punta. Al subir, el teléfono también vibra apenas */
function tensar(cuantas: number) {
  if (cuantas === puntasAntes) {
    return;
  }

  if (cuantas) {
    sonar('tension', cuantas / PUNTAS);
    if (cuantas > puntasAntes) {
      navigator.vibrate?.(5);
    }
  }

  puntasAntes = cuantas;
}
