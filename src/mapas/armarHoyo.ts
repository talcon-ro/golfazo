/* Un hoyo tal como tocó en esta partida: dado vuelta o no, y con las cajas "?" donde cayeron */

import type { DatosHoyo } from '../canchas/tipos';
import { semillaPara } from '../comun/azar';
import { compilar } from '../mundo/compilar';
import { espejar } from '../mundo/espejar';
import type { Mundo } from '../mundo/tipos';
import type { CanchaElegida } from '../partida/tipos';
import { especialDe } from '../partida/especiales';
import { repartirCajas } from './repartirCajas';

/** datos: el hoyo como está dibujado. numero: su lugar en la cancha, desde 0 */
export function armarHoyo(elegida: CanchaElegida, datos: DatosHoyo, numero: number): Mundo {
  const mundo = compilar(elegida.espejo ? espejar(datos) : datos, !!elegida.m);
  if (elegida.caj === undefined) {
    return mundo;
  }

  const cuantas = mundo.bloques.length * (especialDe(elegida, numero).masCajas ? 2 : 1);
  return { ...mundo, bloques: repartirCajas(mundo, cuantas, semillaPara(elegida.caj, numero)) };
}
