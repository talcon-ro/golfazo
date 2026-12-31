/* Pasa los colores de la cancha a los botones y ventanas */

import type { Tema } from '../configuracion/colores/tema';
import { $ } from './dom';

/** Los colores de la cancha pasan a la interfaz: las ventanas, los botones y las torres del HUD se arman con ellos.
 * jugando: la bahía cambia toda la interfaz, pero solo en la partida; el menú queda como siempre */
export function ponerTema(t: Tema, jugando = true) {
  const { pared, piso, bandera, mecanismos: mec, interfaz: ui } = t;
  const colores = { ...ui, pared, piso, bandera, mec1: mec[0], mec2: mec[1] };
  const { style, classList } = document.documentElement;
  for (const [nombre, color] of Object.entries(colores)) {
    style.setProperty('--' + nombre, color);
  }

  classList.toggle('tinta', !!t.tinta);
  classList.toggle('aero', !!t.aero && jugando);
  $('meta[name=theme-color]').setAttribute('content', ui.barra);
}
