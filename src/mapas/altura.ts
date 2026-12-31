/* A qué altura queda lo que se apoya sobre una pieza */

import type { Piso } from '../canchas/tipos';
import { adentro, triangular } from '../mundo/geometria';
import { alturaLista } from '../mundo/suelo';
import { caras, type Cara } from './caras';
import { esCamino } from './piezas';
import type { Pieza } from './tipos';

/** ¿(x, v) cae adentro de la cara? */
export const enCara = (cara: Cara, x: number, v: number) =>
  adentro(
    cara.puntos.map(q => ({ x: q[0], z: q[1] })),
    x,
    v
  );
/** Altura de un polígono en un punto; afuera, la de la prolongación del borde más cercano */
export const alturaCara = (cara: Cara, x: number, v: number) => {
  if (new Set(cara.alturas).size === 1) {
    return cara.alturas[0];
  }

  const y = alturaDe([{ p: cara.puntos.flat(), h: cara.alturas }], x, v);
  if (!Number.isNaN(y)) {
    return y;
  }

  let a = 0;
  let b = 0;
  cara.puntos.forEach((q, i) => {
    const w = 1 / (0.001 + (q[0] - x) ** 2 + (q[1] - v) ** 2);
    a += w;
    b += w * cara.alturas[i];
  });
  return b / a;
};
/** Altura del piso en un punto, la más alta si hay varios; NaN si no hay */
export function alturaDe(P: Piso[], x: number, v: number): number {
  let r = NaN;
  for (const piso of P) {
    const V = piso.h.map((y, i) => ({ x: piso.p[i * 2], y, z: -piso.p[i * 2 + 1] }));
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
export const pisoEn = (piezas: Pieza[], x: number, v: number) =>
  alturaDe(
    piezas
      .filter(esCamino)
      .flatMap(pieza => caras(pieza).map(cara => ({ p: cara.puntos.flat(), h: cara.alturas }))),
    x,
    v
  );
/** Lo que está apoyado en estas piezas y en ninguna otra más alta */
export const encima = (C: Pieza[], piezas: Pieza[]) => {
  const s = new Set(C.map(pieza => pieza.i));
  const R = piezas.filter(pieza => esCamino(pieza) && !s.has(pieza.i));
  return piezas
    .filter(
      pieza =>
        !esCamino(pieza) &&
        !s.has(pieza.i) &&
        pieza.t !== 'viento' &&
        pieza.t !== 'torre' &&
        pieza.t !== 'gente'
    )
    .filter(pieza => {
      const y = pisoEn(C, pieza.x, pieza.v);
      if (Number.isNaN(y)) {
        return false;
      }

      const z = pisoEn(R, pieza.x, pieza.v);
      return !(z > y + 0.01);
    });
};
