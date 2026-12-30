/* Borrar piezas */

import { aviso } from '../interfaz/avisos';
import { esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import type { Editor } from './editor';

/** Lo que en modo fácil no puede faltar, y qué se dice si se quiere borrar lo último que queda */
const IMPRESCINDIBLES: { es: (p: Pieza) => boolean; motivo: string }[] = [
  { es: p => p.t === 'salida', motivo: 'La salida tiene que estar: movela en vez de borrarla.' },
  { es: p => p.t === 'hoyo', motivo: 'El hoyo tiene que estar: movelo en vez de borrarlo.' },
  { es: esCamino, motivo: 'Ese es el último pedazo de camino.' }
];

/** En modo fácil siempre quedan una salida, un hoyo y un pedazo de camino */
export function sePuedeQuitar(ed: Editor, l: Pieza[]): boolean {
  if (!ed.facil) {
    return true;
  }

  const seVan = new Set(l.map(p => p.i));
  const quedan = ed.hoyo.piezas.filter(p => !seVan.has(p.i));
  const falta = IMPRESCINDIBLES.find(({ es }) => l.some(es) && !quedan.some(es));
  if (falta && performance.now() - ed.ultimoAviso > 1500) {
    ed.ultimoAviso = performance.now();
    aviso(falta.motivo);
  }

  return !falta;
}
/** Un portal se va con su pareja */
export function quitarPiezas(ed: Editor, l = ed.elegidas) {
  if (!l.length || !sePuedeQuitar(ed, l)) {
    return;
  }

  const seVan = new Set(l.map(p => p.i));
  const parejas = new Set(l.filter(p => p.t === 'portal').map(p => p.par));
  ed.hacer(() => {
    ed.hoyo.piezas = ed.hoyo.piezas.filter(p => !seVan.has(p.i) && !(p.t === 'portal' && parejas.has(p.par)));
    ed.seleccion.clear();
  });
  sonar('caida', 0.5);
}
