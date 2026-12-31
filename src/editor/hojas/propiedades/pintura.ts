/* Colores, paredes y tipo de piso de lo elegido. Se ve en "Números" y también solo, en "Pintar" */

import { bordes } from '../../../mapas/caras';
import { esCamino } from '../../../mapas/piezas';
import type { Pieza } from '../../../mapas/tipos';
import type { Editor } from '../../editor';
import { E } from '../../iconos';
import { abrirHoja, cerrarHoja } from '../../paneles';
import { color } from '../campoColor';
import { boton, cuadro, llave, pon, titulo } from '../campos';

const esTorre = (pieza: Pieza) => pieza.t === 'torre';

/** que: los cambios seguidos de lo mismo cuentan como uno solo para deshacer */
function cambiar(
  ed: Editor,
  cuales: (pieza: Pieza) => boolean,
  cambio: (pieza: Pieza) => void,
  que?: string
) {
  ed.hacer(() => ed.elegidas.filter(cuales).forEach(cambio), que && que + [...ed.seleccion].join());
}

export function panelColores(ed: Editor) {
  if (ed.hojaAbierta === 'colores') {
    cerrarHoja(ed);
    return;
  }

  const panel = pintura(ed);
  const caminos = ed.elegidas.filter(esCamino);
  if (caminos.length) {
    panel.append(cuadro('ed-ops', ...tiposDePiso(ed, caminos)));
  }

  abrirHoja(ed, 'colores', 'Pintar', panel);
}
/** Hielo se combina con cualquiera. Fantasma y falso son opuestos: prender uno apaga el otro */
function tiposDePiso(ed: Editor, caminos: Pieza[]) {
  const una = (nombre: string, icono: string, cual: 'hie' | 'fan' | 'fal', apaga?: 'fan' | 'fal') =>
    llave(
      nombre,
      icono,
      caminos.every(pieza => pieza[cual]),
      si =>
        cambiar(
          ed,
          esCamino,
          pieza => {
            pon(pieza, cual, si);
            if (si && apaga) {
              pon(pieza, apaga, false);
            }
          },
          cual
        )
    );
  return [
    una('Piso de hielo', E.hielo, 'hie'),
    una('Piso fantasma', E.fantasma, 'fan', 'fal'),
    una('Piso falso', E.falso, 'fal', 'fan')
  ];
}
export function pintura(ed: Editor): HTMLElement {
  const camino = ed.elegidas.find(esCamino);
  const torre = ed.elegidas.find(esTorre);
  const { col: delHoyo } = ed.hoyo;
  return cuadro(
    'ed-pan',
    camino
      ? color({ nombre: 'Piso', valor: camino.col, base: delHoyo?.piso ?? ed.tema.piso }, c =>
          cambiar(ed, esCamino, pieza => pon(pieza, 'col', c), 'col')
        )
      : null,
    camino
      ? color({ nombre: 'Pared', valor: camino.cw, base: delHoyo?.pared ?? ed.tema.pared }, c =>
          cambiar(ed, esCamino, pieza => pon(pieza, 'cw', c), 'cw')
        )
      : null,
    torre
      ? color({ nombre: 'Torre', valor: torre.col, base: ed.tema.mono[0] }, c =>
          cambiar(ed, esTorre, pieza => pon(pieza, 'col', c), 'colt')
        )
      : null
  );
}
export function paredesYPiso(ed: Editor): HTMLElement[] {
  const ponerlas = () => cambiar(ed, esCamino, pieza => delete pieza.ab);
  const sacarlas = () =>
    cambiar(ed, esCamino, pieza => (pieza.ab = [...new Set(bordes(pieza).map(borde => borde.nombre))]));
  return [
    titulo('Paredes y piso'),
    cuadro(
      'ed-ops',
      boton(E.pared, 'Todas las paredes', ponerlas),
      boton(E.goma, 'Sin paredes', sacarlas),
      ...tiposDePiso(ed, ed.elegidas)
    ),
    pintura(ed)
  ];
}
