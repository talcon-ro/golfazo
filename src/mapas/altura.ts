/* A qué altura queda lo que se apoya sobre una pieza */

import type { Piso } from '../canchas/tipos';
import { adentro, triangular } from '../mundo/geometria';
import { alturaLista } from '../mundo/suelo';
import { caras, type Cara } from './caras';
import { esCamino } from './piezas';
import type { Pieza } from './tipos';

export const enCara = (c: Cara, x: number, v: number) =>
  adentro(
    c.puntos.map(q => ({ x: q[0], z: q[1] })),
    x,
    v
  );
/** Altura de un polígono en un punto; afuera, la de la prolongación del borde más cercano */
export const alturaCara = (c: Cara, x: number, v: number) => {
  if (new Set(c.alturas).size === 1) {
    return c.alturas[0];
  }

  const y = alturaDe([{ p: c.puntos.flat(), h: c.alturas }], x, v);
  if (!Number.isNaN(y)) {
    return y;
  }

  let a = 0;
  let b = 0;
  c.puntos.forEach((q, i) => {
    const w = 1 / (0.001 + (q[0] - x) ** 2 + (q[1] - v) ** 2);
    a += w;
    b += w * c.alturas[i];
  });
  return b / a;
};
/** Altura del piso en un punto, la más alta si hay varios; NaN si no hay */
export function alturaDe(P: Piso[], x: number, v: number): number {
  let r = NaN;
  for (const q of P) {
    const V = q.h.map((y, i) => ({ x: q.p[i * 2], y, z: -q.p[i * 2 + 1] }));
    if (!adentro(V, x, -v)) {
      continue;
    }

    let A = 0;
    V.forEach((a, i) => {
      const b = V[(i + 1) % V.length];
      A += a.x * -b.z + b.x * a.z;
    });
    if (A < 0) {
      V.reverse();
    }

    const l: number[] = [];
    for (const i of triangular(V)) {
      l.push(V[i].x, V[i].y, V[i].z);
    }

    const y = alturaLista(l, x, -v);
    if (!Number.isNaN(y) && !(y < r)) {
      r = y;
    }
  }

  return r;
}
/** Altura del camino de una lista de piezas en un punto */
export const pisoEn = (l: Pieza[], x: number, v: number) =>
  alturaDe(
    l.filter(esCamino).flatMap(p => caras(p).map(c => ({ p: c.puntos.flat(), h: c.alturas }))),
    x,
    v
  );
/** Lo que está apoyado en estas piezas y en ninguna otra más alta */
export const encima = (C: Pieza[], l: Pieza[]) => {
  const s = new Set(C.map(p => p.i));
  const R = l.filter(p => esCamino(p) && !s.has(p.i));
  return l
    .filter(p => !esCamino(p) && !s.has(p.i) && p.t !== 'viento' && p.t !== 'torre' && p.t !== 'gente')
    .filter(p => {
      const y = pisoEn(C, p.x, p.v);
      if (Number.isNaN(y)) {
        return false;
      }

      const z = pisoEn(R, p.x, p.v);
      return !(z > y + 0.01);
    });
};
