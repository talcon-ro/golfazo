/* A qué altura queda lo que se apoya sobre una pieza */

import type { Piso } from '../canchas/tipos';
import { adentro, enTriangulos } from '../mundo/geometria';
import { alturaLista } from '../mundo/suelo';
import { caras, type Cara } from './caras';
import { apoyoDe, esCamino } from './piezas';
import type { Pieza, Tipo } from './tipos';

/** ¿(x, v) cae adentro de la cara? */
export const enCara = (cara: Cara, x: number, v: number) =>
  adentro(
    cara.puntos.map(punta => ({ x: punta[0], z: punta[1] })),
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

  // cuanto más cerca está cada punta, más pesa su altura
  let pesos = 0;
  let suma = 0;
  cara.puntos.forEach((punta, i) => {
    const peso = 1 / (0.001 + (punta[0] - x) ** 2 + (punta[1] - v) ** 2);
    pesos += peso;
    suma += peso * cara.alturas[i];
  });
  return suma / pesos;
};
/** Altura del piso en un punto, la más alta si hay varios; NaN si no hay */
export function alturaDe(pisos: Piso[], x: number, v: number): number {
  let masAlta = NaN;
  for (const piso of pisos) {
    const contorno = piso.h.map((y, i) => ({ x: piso.p[i * 2], y, z: -piso.p[i * 2 + 1] }));
    if (!adentro(contorno, x, -v)) {
      continue;
    }

    const y = alturaLista(enTriangulos(contorno), x, -v);
    if (!Number.isNaN(y) && !(y < masAlta)) {
      masAlta = y;
    }
  }

  return masAlta;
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
/** Lo que está apoyado en estos caminos y en ningún otro más alto */
export function encima(caminos: Pieza[], piezas: Pieza[]): Pieza[] {
  const elegidos = new Set(caminos.map(pieza => pieza.i));
  const otros = piezas.filter(pieza => esCamino(pieza) && !elegidos.has(pieza.i));
  const seApoya = (pieza: Pieza) =>
    !esCamino(pieza) && !elegidos.has(pieza.i) && !NO_SE_APOYAN.includes(pieza.t);
  return piezas.filter(seApoya).filter(pieza => {
    const apoyo = apoyoDe(pieza);
    const altura = pisoEn(caminos, ...apoyo);
    const hayOtroMasAlto = pisoEn(otros, ...apoyo) > altura + 0.01;
    return !Number.isNaN(altura) && !hayOtroMasAlto;
  });
}
/** Van alrededor de la cancha o no ocupan lugar */
const NO_SE_APOYAN: Tipo[] = ['viento', 'torre', 'gente'];
