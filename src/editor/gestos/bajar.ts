/* Al apoyar el dedo o el botón del mouse sobre el hoyo: qué gesto empieza */

import { GRADO } from '../../comun/numeros';
import type { Pieza } from '../../mapas/tipos';
import { altoDePieza, armarHoyo } from '../armar';
import { soltarPiezas } from '../arrastrar';
import { enPantalla, puntoDelHoyo } from '../camara';
import { copiaDelHoyo } from '../cambios';
import { asaDebajo, bordeDebajo, piezaDebajo } from '../debajo';
import type { Editor } from '../editor';
import { elegirPieza } from '../elegir';
import { ponerVertice } from '../manijas/vertices';
import { ponerAlDia } from '../paneles';
import { type Manija, type Herramienta } from '../tipos';
import { borrarDebajo, cambiarPared, empezarTrazo } from '../trazo';
import { medirPinza } from './pinza';

interface Toque {
  x: number;
  y: number;
  /** es un dedo: hay que ser más generoso con la puntería */
  dedo: boolean;
  /** con Shift, Ctrl o Cmd se suma a lo que ya está elegido */
  suma: boolean;
  /** con Alt se pueden elegir también las piezas trabadas */
  conTrabadas: boolean;
}

export function alBajar(ed: Editor, e: PointerEvent) {
  const { clientX: x, clientY: y } = e;
  ed.lienzo.setPointerCapture(e.pointerId);
  ed.dedos.set(e.pointerId, { x, y });
  if (ed.previa) {
    ed.gesto = { tipo: 'camara', orbita: true };
    return;
  }

  (document.activeElement as HTMLElement | null)?.blur?.();
  ed.cursor = { x, y };
  if (ed.dedos.size > 1) {
    if (ed.dedos.size === 2) {
      empezarPinza(ed);
    }

    return;
  }

  const [medio, derecho] = [e.button === 1, e.button === 2];
  if (medio || derecho || ed.espacio) {
    ed.gesto = { tipo: 'camara', orbita: derecho };
  } else if (!e.button) {
    CON_CADA_HERRAMIENTA[ed.herramienta](ed, {
      x,
      y,
      dedo: e.pointerType !== 'mouse',
      suma: e.shiftKey || e.ctrlKey || e.metaKey,
      conTrabadas: e.altKey
    });
  }
}

/** El segundo dedo corta lo que estaba haciendo el primero */
function empezarPinza(ed: Editor) {
  const gesto = ed.gesto;
  ed.gesto = null;
  if (gesto?.tipo === 'mover') {
    soltarPiezas(ed, gesto, true);
  } else if (gesto?.tipo === 'manija') {
    armarHoyo(ed);
  }

  ed.pinza = medirPinza(ed);
}

const CON_CADA_HERRAMIENTA: Record<Herramienta, (ed: Editor, toque: Toque) => void> = {
  dibujo: (ed, { x, y }) => {
    const h = empezarTrazo(ed, x, y);
    const lugar = puntoDelHoyo(ed, x, y, h);
    if (lugar) {
      ed.gesto = { tipo: 'dibujo', puntos: [lugar], altura: h };
    }
  },
  goma: (ed, { x, y, dedo }) => {
    ed.gesto = { tipo: 'goma', borradas: 0 };
    borrarDebajo(ed, x, y, dedo);
  },
  pared: (ed, { x, y }) => {
    const borde = bordeDebajo(ed, x, y);
    if (borde) {
      ed.gesto = { tipo: 'pared', pone: borde.abierto, vistos: new Set() };
      cambiarPared(ed, borde);
    } else {
      ed.gesto = { tipo: 'camara', orbita: false };
    }
  },
  marco: elegirVarias,
  mano: (ed, toque) => {
    const manija = asaDebajo(ed, toque.x, toque.y, toque.dedo);
    const pieza = ed.una;
    if (manija && pieza) {
      agarrarManija(ed, pieza, manija, toque);
    } else if (!ed.facil && toque.suma) {
      elegirVarias(ed, toque);
    } else {
      tocarPieza(ed, toque);
    }
  }
};

function elegirVarias(ed: Editor, { x, y, dedo, suma, conTrabadas }: Toque) {
  const pieza = suma ? piezaDebajo(ed, x, y, dedo, conTrabadas) : null;
  if (pieza) {
    elegirPieza(ed, pieza, true);
  } else {
    ed.gesto = { tipo: 'marco', x, y, x1: x, y1: y, suma };
  }
}
/** Tocar afuera de todo suelta lo elegido y mueve la vista */
function tocarPieza(ed: Editor, { x, y, dedo, conTrabadas }: Toque) {
  const pieza = piezaDebajo(ed, x, y, dedo, conTrabadas);
  if (pieza) {
    const ya = ed.seleccion.has(pieza.i);
    ed.gesto = { tipo: 'toque', pieza, x, y, yaElegida: ya };
    if (!ya) {
      elegirPieza(ed, pieza);
    }

    return;
  }

  ed.gesto = { tipo: 'camara', orbita: false };
  if (ed.seleccion.size) {
    ed.seleccion.clear();
    ed.puntoElegido = -1;
    ponerAlDia(ed);
  }
}

function agarrarManija(ed: Editor, pieza: Pieza, manija: Manija, { x, y }: Toque) {
  const esMas = manija.nombre[0] === 'm';
  const k = esMas ? agregarVertice(ed, pieza, +manija.nombre.slice(1)) : manija.nombre;
  if (!esMas && /^v\d/.test(k)) {
    ed.puntoElegido = +k.slice(1);
    ponerAlDia(ed);
  }

  const alto = altoDePieza(ed, pieza);
  const abajo = enPantalla(ed, pieza.x, pieza.v, alto);
  const unMetroArriba = enPantalla(ed, pieza.x, pieza.v, alto + 1);
  const [x0, v0] = puntoDelHoyo(ed, x, y, manija.h) ?? [pieza.x, pieza.v];
  ed.gesto = {
    tipo: 'manija',
    manija: k,
    antes: JSON.stringify(ed.hoyo.piezas),
    pieza: pieza.i,
    altura: manija.h,
    y,
    pixelesPorMetro: Math.max(9, Math.hypot(unMetroArriba.x - abajo.x, unMetroArriba.y - abajo.y)),
    anguloInicial: Math.atan2(v0 - pieza.v, x0 - pieza.x) / GRADO,
    x0: x,
    movio: esMas
  };
}
/** Tocar el "+" de un borde crea una punta y la deja agarrada. Devuelve su manija */
function agregarVertice(ed: Editor, pieza: Pieza, borde: number): string {
  ed.pasado.push(copiaDelHoyo(ed));
  ed.futuro = [];
  ponerVertice(pieza, borde);
  ed.puntoElegido = borde + 1;
  return 'v' + ed.puntoElegido;
}
