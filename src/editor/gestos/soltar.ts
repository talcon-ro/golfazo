/* Al levantar el dedo o soltar el botón del mouse: termina el gesto */

import { caras } from '../../mapas/caras';
import { esCamino } from '../../mapas/piezas';
import { foto } from '../../mapas/tapar';
import type { Pieza } from '../../mapas/tipos';
import { sonar } from '../../sonido/sonar';
import { altoDePieza, revisarHoyo } from '../armar';
import { mirarSiTapa, soltarPiezas } from '../arrastrar';
import { enPantalla } from '../camara';
import { avisarCambio, copiaDelHoyo, despejarHoyos, marcarQueNoTapa } from '../cambios';
import type { Editor } from '../editor';
import { conSuGrupo, elegirHerramienta, elegirPieza } from '../elegir';
import { ponerAlDia } from '../paneles';
import type { Gesto, GestoManija, GestoMarco } from '../tipos';
import { agregarTrazo } from '../trazo';

/** cortado: el navegador interrumpió el gesto, así que no cuenta como soltar */
export function alSoltar(ed: Editor, e: PointerEvent, cortado = false) {
  ed.dedos.delete(e.pointerId);
  if (ed.dedos.size < 2) {
    ed.pinza = null;
  }

  if (e.pointerType !== 'mouse') {
    ed.cursor = null;
  }

  const g = ed.gesto;
  ed.gesto = null;
  if (g && !ed.dedos.size) {
    terminarGesto(ed, g, cortado);
    revisarLuego(ed);
  }
}
/** Vuelve a buscar qué falta o qué está mal, un ratito después del último cambio */
export function revisarLuego(ed: Editor) {
  clearTimeout(ed.esperaAvisos);
  ed.esperaAvisos = window.setTimeout(() => revisarHoyo(ed), 150);
}

function terminarGesto(ed: Editor, g: Gesto, cortado: boolean) {
  switch (g.tipo) {
    case 'mover':
      soltarPiezas(ed, g, cortado);
      break;
    case 'manija':
      ed.armadoPendiente = 0;
      if (g.movio) {
        soltarManija(ed, g);
      }

      break;
    case 'dibujo':
      if (!cortado) {
        agregarTrazo(ed, g.puntos, g.altura);
      }

      break;
    case 'goma':
      if (g.borradas) {
        avisarCambio(ed);
      }

      break;
    case 'pared':
      if (g.vistos.size) {
        avisarCambio(ed);
      }

      break;
    case 'toque':
      // tocar una de varias elegidas deja elegida solo esa
      if (!cortado && g.yaElegida && ed.seleccion.size > 1 && !g.pieza.gru) {
        ed.seleccion.clear();
        elegirPieza(ed, g.pieza);
      }

      break;
    case 'marco':
      elegirLoDelMarco(ed, g);
      break;
  }
}

/** Todo lo que se tiró de la manija cuenta como un solo cambio para deshacer. Si terminó tapando un hoyo, vuelve a lo último que no tapaba */
function soltarManija(ed: Editor, g: GestoManija) {
  mirarSiTapa(ed, g);
  if (g.tapaUnHoyo) {
    ed.hoyo.piezas = JSON.parse(g.sinTapar ?? g.antes);
    marcarQueNoTapa(ed);
  }

  if (JSON.stringify(ed.hoyo.piezas) !== g.antes) {
    const cambiadas = ed.hoyo.piezas;
    ed.hoyo.piezas = JSON.parse(g.antes);
    const antes = copiaDelHoyo(ed);
    ed.hoyo.piezas = cambiadas;
    despejarHoyos(ed, foto(JSON.parse(g.antes)));
    if (ed.pasado.at(-1) !== antes) {
      ed.pasado.push(antes);
    }

    ed.futuro = [];
    ed.ultimaClave = '';
  }

  avisarCambio(ed);
  sonar('bloque', 0.5);
}

/** Elige lo que quedó entero adentro del marco, con el resto de su grupo, y vuelve a la mano */
function elegirLoDelMarco(ed: Editor, g: GestoMarco) {
  const [x0, x1] = [Math.min(g.x, g.x1), Math.max(g.x, g.x1)];
  const [y0, y1] = [Math.min(g.y, g.y1), Math.max(g.y, g.y1)];
  if (!g.suma) {
    ed.seleccion.clear();
  }

  if (x1 - x0 > 5) {
    const adentro = (p: Pieza) =>
      puntosEnPantalla(ed, p).every(({ x, y, z }) => z < 1 && x > x0 && x < x1 && y > y0 && y < y1);
    for (const p of ed.hoyo.piezas.filter(q => !q.fija && adentro(q))) {
      for (const q of conSuGrupo(ed, p)) {
        ed.seleccion.add(q.i);
      }
    }
  }

  if (ed.seleccion.size) {
    const elegidas = new Set(ed.seleccion);
    elegirHerramienta(ed, 'mano');
    ed.seleccion = elegidas;
  }

  ponerAlDia(ed);
}
const puntosEnPantalla = (ed: Editor, p: Pieza) =>
  esCamino(p)
    ? caras(p).flatMap(cara => cara.puntos.map(([x, v], i) => enPantalla(ed, x, v, cara.alturas[i])))
    : [enPantalla(ed, p.x, p.v, altoDePieza(ed, p))];
