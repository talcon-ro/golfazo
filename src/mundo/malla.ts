/* Los triángulos con los que choca la pelota */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from './tipos';

/** De qué es un triángulo: el piso, el costado de un piso o una pared */
export const enum Mat {
  PISO = 0,
  BORDE = 1,
  MURO = 2
}
/** Qué triángulos hay cerca de cada celda de 1 × 1, con g de margen */
export function repartir(
  triangulos: ArrayLike<number>,
  cuantos: number,
  celdasX: number,
  celdasZ: number,
  columnas: number,
  filas: number,
  margen: number
): Int32Array[] {
  const celdas: number[][] = Array.from({ length: columnas * filas }, () => []);
  for (let cual = 0; cual < cuantos; cual++) {
    const i = cual * 9;
    const xa = Math.min(triangulos[i], triangulos[i + 3], triangulos[i + 6]) - margen;
    const xb = Math.max(triangulos[i], triangulos[i + 3], triangulos[i + 6]) + margen;
    const za = Math.min(triangulos[i + 2], triangulos[i + 5], triangulos[i + 8]) - margen;
    const zb = Math.max(triangulos[i + 2], triangulos[i + 5], triangulos[i + 8]) + margen;
    for (
      let z = Math.max(0, Math.floor(za - celdasZ));
      z <= Math.min(filas - 1, Math.floor(zb - celdasZ));
      z++
    ) {
      for (
        let x = Math.max(0, Math.floor(xa - celdasX));
        x <= Math.min(columnas - 1, Math.floor(xb - celdasX));
        x++
      ) {
        celdas[z * columnas + x].push(cual);
      }
    }
  }

  return celdas.map(q => Int32Array.from(q));
}
/** Las celdas que le tocan a una pelota de radio r: la XL mira más lejos */
export const celdasDe = (mundo: Mundo, radio: number) =>
  radio <= MEDIDAS.RADIO_PELOTA + 0.001
    ? mundo.celdas
    : (mundo.celdasDeXL ??= repartir(
        mundo.triangulos,
        mundo.cuantosTriangulos,
        mundo.celdasX,
        mundo.celdasZ,
        mundo.columnas,
        mundo.filas,
        MEDIDAS.RADIO_SUPER_SIZE + 0.06
      ));
/** Los triángulos con los que choca la pelota, a medida que se arma el hoyo */
export class Malla {
  readonly triangulos: number[] = [];
  readonly materiales: number[] = [];

  /** Los que no tienen superficie (dos puntas en el mismo lugar) no se guardan: confunden al choque y la pelota terminaba cayendo a través del piso */
  triangulo(material: Mat, a: V3, b: V3, centro: V3) {
    const ax = b.x - a.x;
    const ay = b.y - a.y;
    const az = b.z - a.z;
    const bx = centro.x - a.x;
    const by = centro.y - a.y;
    const bz = centro.z - a.z;
    if (Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) >= 1e-6) {
      this.triangulos.push(a.x, a.y, a.z, b.x, b.y, b.z, centro.x, centro.y, centro.z);
      this.materiales.push(material);
    }
  }

  cuadrado(material: Mat, a: V3, b: V3, centro: V3, d: V3) {
    this.triangulo(material, a, b, centro);
    this.triangulo(material, a, centro, d);
  }
}
