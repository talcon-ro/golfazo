/* Hacia dónde conviene mirar desde un lugar para ver el camino al hoyo */

import { copaCerca } from '../../mundo/suelo';
import type { Mundo } from '../../mundo/tipos';

/** cuánto camino mira hacia adelante */
const ADELANTE = 7;

/** Distancia al hoyo por el camino real, desde una celda del mapa de navegación */
const alHoyo = ({ columnas: nx, filas: nz, distancias: d }: Mundo['nav'], i: number, j: number) =>
  i < 0 || j < 0 || i >= nx || j >= nz ? Infinity : d[j * nx + i];

/** La celda de un punto. Si cae afuera del piso, una de al lado que tenga camino */
function celdaDe(nav: Mundo['nav'], p: { x: number; z: number }): [number, number] {
  let i = Math.round((p.x - nav.x0) / nav.lado);
  let j = Math.round((p.z - nav.z0) / nav.lado);
  for (let r = 1; r < 5 && alHoyo(nav, i, j) === Infinity; r++) {
    for (let a = -r; a <= r; a++) {
      for (let b = -r; b <= r; b++) {
        if (alHoyo(nav, i + a, j + b) < alHoyo(nav, i, j)) {
          i += a;
          j += b;
        }
      }
    }
  }

  return [i, j];
}

/** De las celdas de alrededor, la que más acerca al hoyo. Si ninguna acerca, la misma */
function siguiente(nav: Mundo['nav'], [i, j]: [number, number]): [number, number] {
  let mejor: [number, number] = [i, j];
  let menor = alHoyo(nav, i, j);
  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      const d = alHoyo(nav, i + a, j + b);
      if (d < menor) {
        menor = d;
        mejor = [i + a, j + b];
      }
    }
  }

  return mejor;
}

const haciaPunto = (desde: { x: number; z: number }, hasta: { x: number; z: number }) =>
  Math.atan2(-(hasta.z - desde.z), hasta.x - desde.x);

/** Hacia dónde conviene mirar desde un punto: sigue el camino real al hoyo unas unidades */
export function rumbo(mundo: Mundo, p: { x: number; z: number }): number {
  const { nav } = mundo;
  const inicio = celdaDe(nav, p);
  let celda = inicio;
  let recorrido = 0;
  while (recorrido < ADELANTE && alHoyo(nav, ...celda) > 0.1) {
    const otra = siguiente(nav, celda);
    if (otra[0] === celda[0] && otra[1] === celda[1]) {
      break;
    }

    recorrido += Math.hypot(otra[0] - celda[0], otra[1] - celda[1]) * nav.lado;
    celda = otra;
  }

  const [i, j] = [celda[0] - inicio[0], celda[1] - inicio[1]];
  if (Math.hypot(i, j) * nav.lado >= 0.6) {
    return Math.atan2(-j, i);
  }

  // el camino se corta acá: se sigue saltando, o ya está el hoyo
  const salto = mundo.trampolines.find(t => Math.hypot(t.x - p.x, t.z - p.z) < 3);
  return haciaPunto(p, salto ? salto.destino : copaCerca(mundo, p));
}
