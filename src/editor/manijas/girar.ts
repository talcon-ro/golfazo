/* Girar una pieza con lo que tenga enganchado o encima */

import { encima } from '../../mapas/altura';
import { mover } from '../../mapas/mover';
import { esCamino } from '../../mapas/piezas';
import { cola, puntaDe, puntas, puntasLibres } from '../../mapas/puntas';
import type { Pieza } from '../../mapas/tipos';
import type { Editor } from '../editor';
import { r2 } from '../tipos';

/** Un camino enganchado gira sobre su punta de atrás y arrastra a los que siguen; lo demás gira en su lugar */
export function girarSobreElPiso(ed: Editor, p: Pieza, P: Pieza[], d: number) {
  if (!d) {
    return;
  }

  if (!esCamino(p)) {
    if (p.t === 'torre') {
      const s = P.filter(b => b.t === 'adorno' && b.gru && b.gru === p.gru);
      mover([p, ...s], p.x, p.v, d, 0, 0);
    } else {
      p.g = r2(p.g + d);
    }

    return;
  }

  const dos = puntas(p).length === 2;
  const u = dos ? puntaDe(p, 0)! : null;
  const suelta = !u || puntasLibres(p, P).includes(0) || !(ed.arrastraLoQueSigue || ed.facil);
  const c = suelta ? [] : cola(p, 1, P);
  const T = [p, ...c];
  mover([...T, ...encima(T, P)], suelta ? p.x : u!.x, suelta ? p.v : u!.v, d, 0, 0);
}
