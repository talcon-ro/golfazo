/* Arma todos los hoyos de una cancha y guarda la última que se pidió */

import { compilar } from '../mundo/compilar';
import { espejar } from '../mundo/espejar';
import type { Mundo } from '../mundo/tipos';
import type { CanchaElegida } from '../partida/tipos';
import { canchaDe, claveDe } from './cancha';

let ultima = { clave: '', mundos: [] as Mundo[] };
/** Los hoyos de una cancha, listos para jugar. La escena los muestra todos juntos. Se guarda la última cancha pedida */
export function mundosDe(elegida: CanchaElegida): Mundo[] {
  const clave = `${claveDe(elegida)}/${elegida.espejo}`;
  if (clave !== ultima.clave) {
    const { hoyos } = canchaDe(elegida);
    ultima = {
      clave,
      mundos: hoyos.map(hoyo => compilar(elegida.espejo ? espejar(hoyo) : hoyo, !!elegida.m))
    };
  }

  return ultima.mundos;
}
