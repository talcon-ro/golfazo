/* Cambiar un dato en todas las piezas elegidas */

import { esCamino } from '../../../mapas/piezas';
import { conCola } from '../../../mapas/puntas';
import type { Pieza } from '../../../mapas/tipos';
import type { Editor } from '../../editor';

/** Al cambiar una de estas medidas en un camino, se corre todo lo que venía enganchado después */
const MEDIDAS_DEL_CAMINO = ['la', 'gr', 'su', 'r', 'an', 'co'];

/** que: los cambios seguidos de lo mismo cuentan como uno solo para deshacer */
export function cambiarElegidas(ed: Editor, que: string, cambio: (p: Pieza) => void) {
  ed.hacer(
    () => {
      const { elegidas } = ed;
      const arrastra =
        elegidas.length === 1 && (ed.arrastraLoQueSigue || ed.facil) && MEDIDAS_DEL_CAMINO.includes(que);
      for (const p of elegidas) {
        if (arrastra && esCamino(p)) {
          conCola(p, ed.hoyo.piezas, () => cambio(p));
        } else {
          cambio(p);
        }
      }
    },
    que + [...ed.seleccion].join()
  );
}
/** El valor que tienen todas las elegidas, o null si no coinciden */
export function enComun(ed: Editor, valorDe: (p: Pieza) => number): number | null {
  const valores = ed.elegidas.map(valorDe);
  return valores.length && valores.every(v => Math.abs(v - valores[0]) < 0.002) ? valores[0] : null;
}
