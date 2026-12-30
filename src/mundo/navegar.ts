/* Cuánto falta para el hoyo desde cada lugar, por el camino de la cancha */

import { CAMINO_POR_GOLPE, MEDIDAS } from '../configuracion/medidas';
import { Atajos } from './atajos';
import { ColaOrdenada } from './cola';
import { grillaDe, MARGEN, PASO } from './grilla';
import type { Mundo, Nav } from './tipos';

const VECINOS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1]
];
/** Distancia de juego de cada celda al hoyo (Dijkstra al revés, con portales, trampolines, saltos y escalones).
    `extra`: bumpers puestos por jugadores, que también cierran el paso */
export function navegar(m: Mundo, extra: { x: number; z: number }[]): Nav {
  const g = grillaDe(m).copia();
  for (const e of extra) {
    for (const k of g.cercanas(e.x, e.z, MEDIDAS.RADIO_BUMPER + MARGEN)) {
      g.y[k] = NaN;
    }
  }

  const { columnas: nx, filas: nz, y } = g;
  const atajos = new Atajos(g, m);
  const d = new Float64Array(nx * nz).fill(Infinity);
  const cola = new ColaOrdenada();
  const poner = (i: number, v: number) => {
    if (v < d[i]) {
      d[i] = v;
      cola.poner(v, i);
    }
  };

  for (const h of m.hoyos) {
    const i = g.celda(h.x, h.z);
    if (!g.hay(i)) {
      y[i] = h.y;
    }

    poner(i, h.suma * CAMINO_POR_GOLPE);
  }

  while (!cola.vacia) {
    const [v, i] = cola.sacar();
    if (v > d[i]) {
      continue;
    }

    for (const [o, c] of atajos.para(i)) {
      poner(o, v + c);
    }

    const a = i % nx;
    const b = (i / nx) | 0;
    for (const [p, q] of VECINOS) {
      const j = (b + q) * nx + a + p;
      if (a + p < 0 || a + p >= nx || b + q < 0 || b + q >= nz || !g.hay(j) || atajos.bloqueadas.has(j)) {
        continue;
      }

      const dy = y[i] - y[j]; // avanzar de j hacia i
      if (dy > 0.35 || dy < -3.3) {
        continue;
      }

      // en diagonal no se pasa por entre dos esquinas
      if (dy >= -0.35 && p && q && !(g.hay(b * nx + a + p) && g.hay((b + q) * nx + a))) {
        continue;
      }

      poner(j, v + PASO * Math.hypot(p, q) * (1 + Math.max(0, dy) * 1.5));
    }
  }

  return { x0: g.x0, z0: g.z0, columnas: nx, filas: nz, lado: PASO, distancias: d };
}
/** Metros de juego que faltan desde (x, z) hasta el hoyo */
export function distNav(n: Nav, x: number, z: number): number {
  const i = Math.round((x - n.x0) / n.lado);
  const j = Math.round((z - n.z0) / n.lado);
  let m = Infinity;
  for (let r = 0; r <= 2 && m === Infinity; r++) {
    for (let b = -r; b <= r; b++) {
      for (let a = -r; a <= r; a++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r) {
          continue;
        }

        const p = i + a;
        const q = j + b;
        if (p < 0 || q < 0 || p >= n.columnas || q >= n.filas) {
          continue;
        }

        m = Math.min(m, n.distancias[q * n.columnas + p] + r * n.lado);
      }
    }
  }

  return m;
}
