/* Arma todos los hoyos de una cancha y guarda la última que se pidió */

import type { Mundo } from '../mundo/tipos';
import type { CanchaElegida } from '../partida/tipos';
import { armarHoyo } from './armarHoyo';
import { canchaDe, claveDe } from './cancha';

let ultima = { clave: '', mundos: [] as Mundo[] };
/** Los hoyos de una cancha, listos para jugar. La escena los muestra todos juntos. Se guarda la última cancha pedida */
export function mundosDe(elegida: CanchaElegida): Mundo[] {
  const clave = `${claveDe(elegida)}/${elegida.espejo}/${elegida.caj}`;
  if (clave !== ultima.clave) {
    const { hoyos } = canchaDe(elegida);
    ultima = {
      clave,
      mundos: hoyos.map((hoyo, i) => armarHoyo(elegida, hoyo, i))
    };
  }

  return ultima.mundos;
}
