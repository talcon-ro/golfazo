/* Agregar y sacar puntas de una forma libre o de un camino dibujado */

import { aviso } from '../../interfaz/avisos';
import type { Pieza } from '../../mapas/tipos';
import type { Editor } from '../editor';
import { r2 } from '../tipos';

/** Una punta nueva en la mitad del borde i */
export function ponerVertice(p: Pieza, i: number) {
  const puntos = p.pts!;
  const siguiente = (i + 1) % (puntos.length / 3);
  const medio = [0, 1, 2].map(k => r2((puntos[i * 3 + k] + puntos[siguiente * 3 + k]) / 2));
  puntos.splice((i + 1) * 3, 0, ...medio);
  // el borde i quedó partido en dos, y los que siguen se corren un lugar
  renombrarBordes(p, n => {
    if (n < i) {
      return [n];
    }

    return n === i ? [n, n + 1] : [n + 1];
  });
}
/** Saca una punta. A una forma le quedan al menos tres; a un camino, dos */
export function quitarVertice(ed: Editor, p: Pieza, i: number) {
  const esForma = p.t === 'forma';
  if (p.pts!.length / 3 <= (esForma ? 3 : 2)) {
    aviso(
      esForma ? 'Una forma necesita por lo menos tres puntas.' : 'Un camino necesita por lo menos dos puntas.'
    );
    return;
  }

  ed.hacer(() => {
    p.pts!.splice(i * 3, 3);
    renombrarBordes(p, n => {
      if (n < i) {
        return [n];
      }

      return n === i ? [] : [n - 1];
    });
    ed.puntoElegido = -1;
  });
}
/** Los bordes sin pared se anotan con una letra y su número: "e3". Cuando cambian los números, hay que seguirlos */
function renombrarBordes(p: Pieza, nuevos: (n: number) => number[]) {
  if (!p.ab) {
    return;
  }

  const bordes = p.ab.flatMap(borde => {
    const partes = /^([edi])(\d+)$/.exec(borde);
    return partes ? nuevos(+partes[2]).map(n => partes[1] + n) : [borde];
  });
  p.ab = [...new Set(bordes)];
}
