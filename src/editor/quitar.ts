/* Borrar piezas */

import { aviso } from '../interfaz/avisos';
import { esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import type { Editor } from './editor';

/** Lo que en modo fácil no puede faltar, y qué se dice si se quiere borrar lo último que queda */
const IMPRESCINDIBLES: { es: (pieza: Pieza) => boolean; motivo: string }[] = [
  { es: pieza => pieza.t === 'salida', motivo: 'La salida tiene que estar: movela en vez de borrarla.' },
  { es: pieza => pieza.t === 'hoyo', motivo: 'El hoyo tiene que estar: movelo en vez de borrarlo.' },
  { es: esCamino, motivo: 'Ese es el último pedazo de camino.' }
];

/** En modo fácil siempre quedan una salida, un hoyo y un pedazo de camino */
export function sePuedeQuitar(ed: Editor, piezas: Pieza[]): boolean {
  if (!ed.facil) {
    return true;
  }

  const seVan = new Set(piezas.map(pieza => pieza.i));
  const quedan = ed.hoyo.piezas.filter(pieza => !seVan.has(pieza.i));
  const falta = IMPRESCINDIBLES.find(({ es }) => piezas.some(es) && !quedan.some(es));
  if (falta && performance.now() - ed.ultimoAviso > 1500) {
    ed.ultimoAviso = performance.now();
    aviso(falta.motivo);
  }

  return !falta;
}
/** Un portal se va con su pareja */
export function quitarPiezas(ed: Editor, piezas = ed.elegidas) {
  if (!piezas.length || !sePuedeQuitar(ed, piezas)) {
    return;
  }

  const seVan = new Set(piezas.map(pieza => pieza.i));
  const parejas = new Set(piezas.filter(pieza => pieza.t === 'portal').map(pieza => pieza.par));
  ed.hacer(() => {
    ed.hoyo.piezas = ed.hoyo.piezas.filter(
      pieza => !seVan.has(pieza.i) && !(pieza.t === 'portal' && parejas.has(pieza.par))
    );
    ed.seleccion.clear();
  });
  sonar('caida', 0.5);
}
