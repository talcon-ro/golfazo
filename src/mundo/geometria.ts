/* Cuentas en planta: distancias, lo que está adentro y cortar un polígono en triángulos */

import type { V3 } from '../comun/tipos';

/** El doble del área de un contorno. El signo dice para qué lado se lo recorre */
export const dobleDelArea = (contorno: V3[]) => {
  let suma = 0;
  for (let i = 0; i < contorno.length; i++) {
    const siguiente = contorno[(i + 1) % contorno.length];
    suma += contorno[i].x * -siguiente.z - siguiente.x * -contorno[i].z;
  }

  return suma;
};
/** ¿(x, z) está adentro del contorno? */
export const adentro = (contorno: { x: number; z: number }[], x: number, z: number): boolean => {
  let estaAdentro = false;
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
    if (
      contorno[i].z > z !== contorno[j].z > z &&
      x <
        ((contorno[j].x - contorno[i].x) * (z - contorno[i].z)) / (contorno[j].z - contorno[i].z) +
          contorno[i].x
    ) {
      estaAdentro = !estaAdentro;
    }
  }

  return estaAdentro;
};
/** Triangulación por orejas en planta (los contornos son simples y chicos) */
function triangular(contorno: { x: number; z: number }[]): number[] {
  const quedan = contorno.map((_, i) => i);
  const triangulos: number[] = [];
  const giro = (a: number, b: number, c: number) =>
    (contorno[b].x - contorno[a].x) * -(contorno[c].z - contorno[a].z) +
    (contorno[b].z - contorno[a].z) * (contorno[c].x - contorno[a].x);
  let guarda = 0;
  while (quedan.length > 3 && guarda++ < 500) {
    let corto = false;
    for (let i = 0; i < quedan.length; i++) {
      const a = quedan[(i + quedan.length - 1) % quedan.length];
      const b = quedan[i];
      const c = quedan[(i + 1) % quedan.length];
      if (giro(a, b, c) <= 1e-9) {
        continue;
      }

      if (
        quedan.some(
          k =>
            k !== a &&
            k !== b &&
            k !== c &&
            giro(a, b, k) >= -1e-9 &&
            giro(b, c, k) >= -1e-9 &&
            giro(c, a, k) >= -1e-9
        )
      ) {
        continue;
      }

      triangulos.push(a, b, c);
      quedan.splice(i, 1);
      corto = true;
      break;
    }

    if (!corto) {
      break;
    }
  }

  if (quedan.length === 3) {
    triangulos.push(quedan[0], quedan[1], quedan[2]);
  }

  return triangulos;
}
/** El contorno cortado en triángulos: x, y, z de cada punta, todo seguido */
export function enTriangulos(contorno: V3[]): number[] {
  // `triangular` necesita que se lo recorra siempre para el mismo lado
  const derecho = dobleDelArea(contorno) < 0 ? [...contorno].reverse() : contorno;
  return triangular(derecho).flatMap(i => [derecho[i].x, derecho[i].y, derecho[i].z]);
}
/** Metros de un punto (x, z) al tramo que va de a hasta b */
export const distSeg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax;
  const dz = bz - az;
  const largo2 = dx * dx + dz * dz;
  const parte = largo2 ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / largo2)) : 0;
  return Math.hypot(x - ax - dx * parte, z - az - dz * parte);
};
/** Punto del mundo en coordenadas propias de una caja (u = ancho, w = largo) */
export const enCaja = (
  caja: { x: number; z: number; giro: number },
  x: number,
  z: number
): [number, number] => {
  const dx = x - caja.x;
  const dz = z - caja.z;
  const seno = Math.sin(caja.giro);
  const coseno = Math.cos(caja.giro);
  return [dx * coseno - dz * seno, -dx * seno - dz * coseno];
};
/** Metros en planta de un punto a una caja girada. Adentro, 0 */
export const distanciaACaja = (
  caja: { x: number; z: number; giro: number; ancho: number; largo: number },
  x: number,
  z: number
) => {
  const [u, w] = enCaja(caja, x, z);
  return Math.hypot(Math.max(0, Math.abs(u) - caja.ancho / 2), Math.max(0, Math.abs(w) - caja.largo / 2));
};
