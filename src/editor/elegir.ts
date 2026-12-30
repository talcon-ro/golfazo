/* Elegir piezas y herramientas */

import type { Pieza } from '../mapas/tipos';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';
import type { Herr } from './tipos';

export function conSuGrupo(ed: Editor, p: Pieza) {
  return p.gru ? ed.hoyo.piezas.filter(q => q.gru === p.gru) : [p];
}
export function elegirPieza(ed: Editor, p: Pieza | null, suma = false) {
  if (!p) {
    if (!suma) {
      ed.sel.clear();
    }
  } else {
    const l = conSuGrupo(ed, p);
    if (suma) {
      const q = l.every(a => ed.sel.has(a.i));
      for (const a of l) {
        if (q) {
          ed.sel.delete(a.i);
        } else {
          ed.sel.add(a.i);
        }
      }
    } else if (!ed.sel.has(p.i)) {
      ed.sel = new Set(l.map(a => a.i));
      ed.vert = -1;
    }
  }

  ponerAlDia(ed);
}
export function elegirHerramienta(ed: Editor, h: Herr) {
  ed.herr = h;
  if (h !== 'mano') {
    ed.sel.clear();
  }

  ed.lz.dataset.h = h;
  ponerAlDia(ed);
  const T: Record<Herr, string> = {
    mano: '',
    marco: 'Arrastrá un recuadro para elegir varias piezas',
    dibujo: 'Dibujá el camino con el dedo',
    pared: 'Tocá un borde para sacarle o ponerle la pared',
    goma: 'Tocá lo que quieras borrar'
  };
  mostrarPista(ed, T[h]);
}
export function mostrarPista(ed: Editor, t: string) {
  const p = ed.n.querySelector<HTMLElement>('.ed-pista')!;
  p.textContent = t;
  p.hidden = !t;
}
