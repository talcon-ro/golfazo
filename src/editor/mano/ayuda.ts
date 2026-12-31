/* La mano del creador: qué forma tiene según lo que hay abajo, y la demostración para quien entra por primera vez */

import type { Editor } from '../editor';
import { PREF } from '../tipos';
import type { Gesto } from './puntero';

/** Queda guardado en el navegador cuando la persona ya arrastró una pieza */
const YA_LA_VIO = PREF + '-visto';

/** Un dedo que muestra cómo se arrastra una pieza: no hace falta leer nada */
export function demostrar(ed: Editor) {
  try {
    if (ed.facil && !localStorage.getItem(YA_LA_VIO)) {
      ed.demo.empezar();
    }
  } catch {
    // el navegador no deja guardar nada: tampoco se sabe si ya la vio, así que mejor no molestar
  }
}

export function quitarDemostracion(ed: Editor) {
  ed.demo.parar();
}

/** Ya sabe arrastrar: no se muestra nunca más */
export function yaVioLaMano(ed: Editor) {
  quitarDemostracion(ed);
  try {
    localStorage.setItem(YA_LA_VIO, '1');
  } catch {
    // el navegador no deja guardar nada
  }
}

/** Cambia la mano que hace de cursor. Con el dedo no hay cursor */
export function ponerMano(ed: Editor, e: PointerEvent) {
  if (e.pointerType === 'mouse') {
    ed.guante.poner(formaPara(ed, e.target as HTMLElement));
  }
}

function formaPara(ed: Editor, debajo: HTMLElement): Gesto {
  const { gesto } = ed;
  if (gesto?.tipo === 'mover' && gesto.enElTacho) {
    return 'tira';
  }

  if (gesto && ['camara', 'toque', 'mover', 'manija', 'ficha'].includes(gesto.tipo)) {
    return 'cierra';
  }

  if (debajo.closest?.('[data-f]')) {
    return 'lista';
  }

  const seAgarra = debajo === ed.lienzo && ed.herramienta === 'mano' && ed.lienzo.classList.contains('sobre');
  return seAgarra ? 'punta' : 'abre';
}
