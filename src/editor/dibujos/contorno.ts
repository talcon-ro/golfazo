/* El contorno de lo elegido, con lo que alcanza cada cosa: hasta dónde llega un aspa, adónde va un bloque, con quién va un portal */

import { bordes } from '../../mapas/caras';
import { aHoyo, con, esCamino } from '../../mapas/piezas';
import type { Pieza } from '../../mapas/tipos';
import { altoDePieza, alturaDelPiso } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { esCuadrada, huellaDe } from './huella';
import { dibujarLinea, ELEGIDO, puntasDelBorde, type PuntoEnPantalla } from './pincel';

export function dibujarContorno(ed: Editor, p: Pieza, color: string) {
  if (esCamino(p)) {
    for (const borde of bordes(p)) {
      dibujarLinea(ed, puntasDelBorde(ed, borde), { color, ancho: 4 });
    }

    return;
  }

  dibujarLinea(ed, contornoDe(ed, p), { color, ancho: 4, cierra: true });
  const alcance = alcanceDe(p);
  if (alcance) {
    const vuelta = redonda(ed, p, [alcance, alcance], 40, altoDePieza(ed, p) + 0.1);
    dibujarLinea(ed, vuelta, { color, ancho: 2, cierra: true, raya: [6, 8] });
  }

  if (p.t === 'movil') {
    dibujarRecorrido(ed, p);
  } else if (p.t === 'portal') {
    dibujarPareja(ed, p);
  }
}

function contornoDe(ed: Editor, p: Pieza): PuntoEnPantalla[] {
  if (p.t === 'impulso') {
    return apoyadoEnElPiso(ed, p);
  }

  const [a, b] = huellaDe(p);
  const y = altoDePieza(ed, p) + 0.05;
  if (!esCuadrada(p)) {
    return redonda(ed, p, [a, b], 28, y);
  }

  return [
    [-a, -b],
    [a, -b],
    [a, b],
    [-a, b]
  ].map(([l, s]) => enPantalla(ed, ...aHoyo(p, l, s), y));
}
const redonda = (ed: Editor, p: Pieza, [a, b]: [number, number], lados: number, y: number) =>
  Array.from({ length: lados }, (_, i) => {
    const angulo = (i * Math.PI) / (lados / 2);
    return enPantalla(ed, ...aHoyo(p, Math.cos(angulo) * a, Math.sin(angulo) * b), y);
  });
/** El contorno de un acelerador sigue la pendiente: se apoya en el piso punto por punto */
function apoyadoEnElPiso(ed: Editor, p: Pieza): PuntoEnPantalla[] {
  const [a, b] = huellaDe(p);
  const delCentro = altoDePieza(ed, p);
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
    const [x, v] = aHoyo(p, l * 0.98, s * 0.98);
    const piso = alturaDelPiso(ed, x, v);
    const esElMismoPiso = Math.abs(piso - delCentro) < 1.7 * Math.hypot(l, s);
    return enPantalla(ed, x, v, (esElMismoPiso ? piso : delCentro) + 0.05);
  });
}
/** Hasta dónde llega, en metros */
function alcanceDe(p: Pieza): number {
  switch (p.t) {
    case 'aspa':
      return con(p).la;
    case 'negro':
      return 3.2;
    case 'tornado':
      return 2.3;
    default:
      return 0;
  }
}
function dibujarRecorrido(ed: Editor, p: Pieza) {
  const { rx, rv } = con(p);
  const y = altoDePieza(ed, p) + 0.2;
  dibujarLinea(ed, [enPantalla(ed, ...aHoyo(p, -rx, -rv), y), enPantalla(ed, ...aHoyo(p, rx, rv), y)], {
    color: ELEGIDO,
    ancho: 3,
    raya: [7, 8]
  });
}
function dibujarPareja(ed: Editor, p: Pieza) {
  const otro = ed.hoyo.piezas.find(q => q.t === 'portal' && q.par === p.par && q.i !== p.i);
  if (otro) {
    const puntas = [p, otro].map(q => enPantalla(ed, q.x, q.v, altoDePieza(ed, q) + 0.6));
    dibujarLinea(ed, puntas, { color: '#ff8ad0', ancho: 3, raya: [4, 10] });
  }
}
