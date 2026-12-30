/* Los triángulos con los que choca la pelota */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from './tipos';

export const enum Mat {
  PISO = 0,
  BORDE = 1,
  MURO = 2
}
/** Qué triángulos hay cerca de cada celda de 1 × 1, con g de margen */
export function repartir(
  tri: ArrayLike<number>,
  cuantos: number,
  cx: number,
  cz: number,
  nx: number,
  nz: number,
  g: number
): Int32Array[] {
  const l: number[][] = Array.from({ length: nx * nz }, () => []);
  for (let i = 0; i < cuantos; i++) {
    const k = i * 9;
    const xa = Math.min(tri[k], tri[k + 3], tri[k + 6]) - g;
    const xb = Math.max(tri[k], tri[k + 3], tri[k + 6]) + g;
    const za = Math.min(tri[k + 2], tri[k + 5], tri[k + 8]) - g;
    const zb = Math.max(tri[k + 2], tri[k + 5], tri[k + 8]) + g;
    for (let z = Math.max(0, Math.floor(za - cz)); z <= Math.min(nz - 1, Math.floor(zb - cz)); z++) {
      for (let x = Math.max(0, Math.floor(xa - cx)); x <= Math.min(nx - 1, Math.floor(xb - cx)); x++) {
        l[z * nx + x].push(i);
      }
    }
  }

  return l.map(q => Int32Array.from(q));
}
/** Las celdas que le tocan a una pelota de radio r: la XL mira más lejos */
export const celdasDe = (m: Mundo, r: number) =>
  r <= MEDIDAS.RADIO_PELOTA + 0.001
    ? m.celdas
    : (m.celdasDeXL ??= repartir(
        m.triangulos,
        m.cuantosTriangulos,
        m.celdasX,
        m.celdasZ,
        m.columnas,
        m.filas,
        MEDIDAS.RADIO_SUPER_SIZE + 0.06
      ));
/** Los triángulos con los que choca la pelota, a medida que se arma el hoyo */
export class Malla {
  readonly triangulos: number[] = [];
  readonly materiales: number[] = [];

  /** Los que no tienen superficie (dos puntas en el mismo lugar) no se guardan: confunden al choque y la pelota terminaba cayendo a través del piso */
  triangulo(m: Mat, a: V3, b: V3, c: V3) {
    const ax = b.x - a.x;
    const ay = b.y - a.y;
    const az = b.z - a.z;
    const bx = c.x - a.x;
    const by = c.y - a.y;
    const bz = c.z - a.z;
    if (Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) >= 1e-6) {
      this.triangulos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      this.materiales.push(m);
    }
  }

  cuadrado(m: Mat, a: V3, b: V3, c: V3, e: V3) {
    this.triangulo(m, a, b, c);
    this.triangulo(m, a, c, e);
  }
}
