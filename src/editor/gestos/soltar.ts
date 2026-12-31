/* Al levantar el dedo o soltar el botón del mouse: termina el gesto */

import { acomodarPasos } from '../../mapas/alBorde';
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

  const gesto = ed.gesto;
  ed.gesto = null;
  if (gesto && !ed.dedos.size) {
    terminarGesto(ed, gesto, cortado);
    revisarLuego(ed);
  }
}
/** Vuelve a buscar qué falta o qué está mal, un ratito después del último cambio */
export function revisarLuego(ed: Editor) {
  clearTimeout(ed.esperaAvisos);
  ed.esperaAvisos = window.setTimeout(() => revisarHoyo(ed), 150);
}

function terminarGesto(ed: Editor, gesto: Gesto, cortado: boolean) {
  switch (gesto.tipo) {
    case 'mover':
      soltarPiezas(ed, gesto, cortado);
      break;
    case 'manija':
      ed.armadoPendiente = 0;
      if (gesto.movio) {
        soltarManija(ed, gesto);
      }

      break;
    case 'dibujo':
      if (!cortado) {
        agregarTrazo(ed, gesto.puntos, gesto.altura);
      }

      break;
    case 'goma':
      if (gesto.borradas) {
        avisarCambio(ed);
      }

      break;
    case 'pared':
      if (gesto.vistos.size) {
        avisarCambio(ed);
      }

      break;
    case 'toque':
      // tocar una de varias elegidas deja elegida solo esa
      if (!cortado && gesto.yaElegida && ed.seleccion.size > 1 && !gesto.pieza.gru) {
        ed.seleccion.clear();
        elegirPieza(ed, gesto.pieza);
      }

      break;
    case 'marco':
      elegirLoDelMarco(ed, gesto);
      break;
  }
}

/** Todo lo que se tiró de la manija cuenta como un solo cambio para deshacer. Si terminó tapando un hoyo, vuelve a lo último que no tapaba */
function soltarManija(ed: Editor, gesto: GestoManija) {
  acomodarPasos(ed.hoyo);
  mirarSiTapa(ed, gesto);
  if (gesto.tapaUnHoyo) {
    ed.hoyo.piezas = JSON.parse(gesto.sinTapar ?? gesto.antes);
    marcarQueNoTapa(ed);
  }

  if (JSON.stringify(ed.hoyo.piezas) !== gesto.antes) {
    const cambiadas = ed.hoyo.piezas;
    ed.hoyo.piezas = JSON.parse(gesto.antes);
    const antes = copiaDelHoyo(ed);
    ed.hoyo.piezas = cambiadas;
    despejarHoyos(ed, foto(JSON.parse(gesto.antes)));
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
function elegirLoDelMarco(ed: Editor, gesto: GestoMarco) {
  const [x0, x1] = [Math.min(gesto.x, gesto.x1), Math.max(gesto.x, gesto.x1)];
  const [y0, y1] = [Math.min(gesto.y, gesto.y1), Math.max(gesto.y, gesto.y1)];
  if (!gesto.suma) {
    ed.seleccion.clear();
  }

  if (x1 - x0 > 5) {
    const adentro = (pieza: Pieza) =>
      puntosEnPantalla(ed, pieza).every(({ x, y, z }) => z < 1 && x > x0 && x < x1 && y > y0 && y < y1);
    for (const pieza of ed.hoyo.piezas.filter(otra => !otra.fija && adentro(otra))) {
      for (const otra of conSuGrupo(ed, pieza)) {
        ed.seleccion.add(otra.i);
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
const puntosEnPantalla = (ed: Editor, pieza: Pieza) =>
  esCamino(pieza)
    ? caras(pieza).flatMap(cara => cara.puntos.map(([x, v], i) => enPantalla(ed, x, v, cara.alturas[i])))
    : [enPantalla(ed, pieza.x, pieza.v, altoDePieza(ed, pieza))];
