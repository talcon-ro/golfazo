/* Girar una pieza con lo que tenga enganchado o encima */

import { encima } from '../../mapas/altura';
import { mover } from '../../mapas/mover';
import { esCamino } from '../../mapas/piezas';
import { cola, puntaDe, puntas, puntasLibres } from '../../mapas/puntas';
import type { Pieza } from '../../mapas/tipos';
import type { Editor } from '../editor';
import { r2 } from '../tipos';

/** Un camino enganchado gira sobre su punta de atrás y arrastra a los que siguen; lo demás gira en su lugar */
export function girarSobreElPiso(ed: Editor, pieza: Pieza, P: Pieza[], d: number) {
  if (!d) {
    return;
  }

  if (!esCamino(pieza)) {
    if (pieza.t === 'torre') {
      const s = P.filter(b => b.t === 'adorno' && b.gru && b.gru === pieza.gru);
      mover([pieza, ...s], pieza.x, pieza.v, d, 0, 0);
    } else {
      pieza.g = r2(pieza.g + d);
    }

    return;
  }

  const dos = puntas(pieza).length === 2;
  const u = dos ? puntaDe(pieza, 0)! : null;
  const suelta = !u || puntasLibres(pieza, P).includes(0) || !(ed.arrastraLoQueSigue || ed.facil);
  const c = suelta ? [] : cola(pieza, 1, P);
  const T = [pieza, ...c];
  mover([...T, ...encima(T, P)], suelta ? pieza.x : u!.x, suelta ? pieza.v : u!.v, d, 0, 0);
}
