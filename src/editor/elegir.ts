/* Elegir piezas y herramientas */

import type { Pieza } from '../mapas/tipos';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';
import type { Herramienta } from './tipos';

/** La pieza y las que están agrupadas con ella */
export function conSuGrupo(ed: Editor, p: Pieza) {
  return p.gru ? ed.hoyo.piezas.filter(pieza => pieza.gru === p.gru) : [p];
}
/** Elige una pieza con su grupo, o nada. `suma`: la agrega a lo que ya estaba elegido */
export function elegirPieza(ed: Editor, p: Pieza | null, suma = false) {
  if (!p) {
    if (!suma) {
      ed.seleccion.clear();
    }
  } else {
    const piezas = conSuGrupo(ed, p);
    if (suma) {
      const q = piezas.every(pieza => ed.seleccion.has(pieza.i));
      for (const pieza of piezas) {
        if (q) {
          ed.seleccion.delete(pieza.i);
        } else {
          ed.seleccion.add(pieza.i);
        }
      }
    } else if (!ed.seleccion.has(p.i)) {
      ed.seleccion = new Set(piezas.map(pieza => pieza.i));
      ed.puntoElegido = -1;
    }
  }

  ponerAlDia(ed);
}
/** Cambia de herramienta: mano, dibujo, goma, pared o marco */
export function elegirHerramienta(ed: Editor, h: Herramienta) {
  ed.herramienta = h;
  if (h !== 'mano') {
    ed.seleccion.clear();
  }

  ed.lienzo.dataset.h = h;
  ponerAlDia(ed);
  const T: Record<Herramienta, string> = {
    mano: '',
    marco: 'Arrastrá un recuadro para elegir varias piezas',
    dibujo: 'Dibujá el camino con el dedo',
    pared: 'Tocá un borde para sacarle o ponerle la pared',
    goma: 'Tocá lo que quieras borrar'
  };
  mostrarPista(ed, T[h]);
}
/** El texto de ayuda de abajo. Vacío, lo esconde */
export function mostrarPista(ed: Editor, t: string) {
  const nodo = ed.raiz.querySelector<HTMLElement>('.ed-pista')!;
  nodo.textContent = t;
  nodo.hidden = !t;
}
