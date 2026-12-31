/* El contorno de lo elegido, con lo que alcanza cada cosa: hasta dónde llega un aspa, adónde va un bloque, con quién va un portal */

import { bordes } from '../../mapas/caras';
import { aHoyo, con, esCamino } from '../../mapas/piezas';
import type { Pieza } from '../../mapas/tipos';
import { altoDePieza, alturaDelPiso } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { esCuadrada, huellaDe } from './huella';
import { dibujarLinea, ELEGIDO, puntasDelBorde, type PuntoEnPantalla } from './pincel';

export function dibujarContorno(ed: Editor, pieza: Pieza, color: string) {
  if (esCamino(pieza)) {
    for (const borde of bordes(pieza)) {
      dibujarLinea(ed, puntasDelBorde(ed, borde), { color, ancho: 4 });
    }

    return;
  }

  dibujarLinea(ed, contornoDe(ed, pieza), { color, ancho: 4, cierra: true });
  const alcance = alcanceDe(pieza);
  if (alcance) {
    const vuelta = redonda(ed, pieza, [alcance, alcance], 40, altoDePieza(ed, pieza) + 0.1);
    dibujarLinea(ed, vuelta, { color, ancho: 2, cierra: true, raya: [6, 8] });
  }

  if (pieza.t === 'movil') {
    dibujarRecorrido(ed, pieza);
  } else if (pieza.t === 'portal') {
    dibujarPareja(ed, pieza);
  }
}

function contornoDe(ed: Editor, pieza: Pieza): PuntoEnPantalla[] {
  if (pieza.t === 'impulso') {
    return apoyadoEnElPiso(ed, pieza);
  }

  const [a, b] = huellaDe(pieza);
  const y = altoDePieza(ed, pieza) + 0.05;
  if (!esCuadrada(pieza)) {
    return redonda(ed, pieza, [a, b], 28, y);
  }

  return [
    [-a, -b],
    [a, -b],
    [a, b],
    [-a, b]
  ].map(([l, s]) => enPantalla(ed, ...aHoyo(pieza, l, s), y));
}
const redonda = (ed: Editor, pieza: Pieza, [a, b]: [number, number], lados: number, y: number) =>
  Array.from({ length: lados }, (_, i) => {
    const angulo = (i * Math.PI) / (lados / 2);
    return enPantalla(ed, ...aHoyo(pieza, Math.cos(angulo) * a, Math.sin(angulo) * b), y);
  });
/** El contorno de un acelerador sigue la pendiente: se apoya en el piso punto por punto */
function apoyadoEnElPiso(ed: Editor, pieza: Pieza): PuntoEnPantalla[] {
  const [a, b] = huellaDe(pieza);
  const delCentro = altoDePieza(ed, pieza);
  const lados = [
    [-a, -b, a, -b],
    [a, -b, a, b],
    [a, b, -a, b],
    [-a, b, -a, -b]
  ];
  const puntos = lados.flatMap(([l0, s0, l1, s1]) =>
    Array.from({ length: 8 }, (_, k) => [l0 + ((l1 - l0) * k) / 8, s0 + ((s1 - s0) * k) / 8])
  );
  return puntos.map(([l, s]) => {
    const [x, v] = aHoyo(pieza, l * 0.98, s * 0.98);
    const piso = alturaDelPiso(ed, x, v);
    const esElMismoPiso = Math.abs(piso - delCentro) < 1.7 * Math.hypot(l, s);
    return enPantalla(ed, x, v, (esElMismoPiso ? piso : delCentro) + 0.05);
  });
}
/** Hasta dónde llega, en metros */
function alcanceDe(pieza: Pieza): number {
  switch (pieza.t) {
    case 'aspa':
      return con(pieza).la;
    case 'negro':
      return 3.2;
    case 'tornado':
      return 2.3;
    default:
      return 0;
  }
}
function dibujarRecorrido(ed: Editor, pieza: Pieza) {
  const { rx, rv } = con(pieza);
  const y = altoDePieza(ed, pieza) + 0.2;
  dibujarLinea(
    ed,
    [enPantalla(ed, ...aHoyo(pieza, -rx, -rv), y), enPantalla(ed, ...aHoyo(pieza, rx, rv), y)],
    {
      color: ELEGIDO,
      ancho: 3,
      raya: [7, 8]
    }
  );
}
function dibujarPareja(ed: Editor, pieza: Pieza) {
  const otro = ed.hoyo.piezas.find(
    otra => otra.t === 'portal' && otra.par === pieza.par && otra.i !== pieza.i
  );
  if (otro) {
    const puntas = [pieza, otro].map(otra => enPantalla(ed, otra.x, otra.v, altoDePieza(ed, otra) + 0.6));
    dibujarLinea(ed, puntas, { color: '#ff8ad0', ancho: 3, raya: [4, 10] });
  }
}
