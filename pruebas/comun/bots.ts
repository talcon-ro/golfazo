/* Tiros de bot sin partida: piensa como en el juego y le erra un poco, también como en el juego */

import { ERROR, normal, planear } from '../../src/bots/planear';
import type { V3 } from '../../src/comun/tipos';
import type { Entorno } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import type { Bola } from '../../src/fisica/tipos';
import type { Aviso } from '../../src/fisica/tramo';
import type { Mundo } from '../../src/mundo/tipos';

interface OpcionesDeTiro {
  /** lugares por los que ya pasó, para que no se quede yendo y viniendo */
  vistos?: V3[];
  alAvisar?: Aviso;
}
/** Un tiro entero de un bot. No mueve `bola`: devuelve cómo queda (b) y cómo terminó (fin) */
export function tiroDeBot(
  mundo: Mundo,
  bola: Bola,
  entorno: Entorno,
  { vistos, alAvisar }: OpcionesDeTiro = {}
) {
  const plan = planear(mundo, bola, {}, entorno, ERROR, vistos);
  const angulo = plan.angulo + normal() * ERROR.angulo;
  const fuerza = Math.max(0.04, Math.min(1, plan.fuerza * (1 + normal() * ERROR.fuerza)));
  return simular(mundo, bola, Math.cos(angulo), -Math.sin(angulo), fuerza, {}, entorno, alAvisar);
}
