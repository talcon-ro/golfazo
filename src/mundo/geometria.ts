/* Cuentas en planta: distancias, lo que está adentro y cortar un polígono en triángulos */

import type { V3 } from '../comun/tipos';

export const area2 = (p: V3[]) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    a += p[i].x * -q.z - q.x * -p[i].z;
  }

  return a;
};
/** ¿(x, z) está adentro del contorno? */
export const adentro = (P: { x: number; z: number }[], x: number, z: number): boolean => {
  let r = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if (P[i].z > z !== P[j].z > z && x < ((P[j].x - P[i].x) * (z - P[i].z)) / (P[j].z - P[i].z) + P[i].x) {
      r = !r;
    }
  }

  return r;
};
/** Triangulación por orejas en planta (los contornos son simples y chicos) */
export function triangular(p: { x: number; z: number }[]): number[] {
  const idx = p.map((_, i) => i);
  const res: number[] = [];
  const cr = (a: number, b: number, c: number) =>
    (p[b].x - p[a].x) * -(p[c].z - p[a].z) + (p[b].z - p[a].z) * (p[c].x - p[a].x);
  let guarda = 0;
  while (idx.length > 3 && guarda++ < 500) {
    let ok = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length];
      const b = idx[i];
      const c = idx[(i + 1) % idx.length];
      if (cr(a, b, c) <= 1e-9) {
        continue;
      }

      if (
        idx.some(
          k =>
            k !== a &&
            k !== b &&
            k !== c &&
            cr(a, b, k) >= -1e-9 &&
            cr(b, c, k) >= -1e-9 &&
            cr(c, a, k) >= -1e-9
        )
      ) {
        continue;
      }

      res.push(a, b, c);
      idx.splice(i, 1);
      ok = true;
      break;
    }

    if (!ok) {
      break;
    }
  }

  if (idx.length === 3) {
    res.push(idx[0], idx[1], idx[2]);
  }

  return res;
}
/** Metros de un punto (x, z) al tramo que va de a hasta b */
export const distSeg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax;
  const dz = bz - az;
  const l = dx * dx + dz * dz;
  const t = l ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)) : 0;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
/** Punto del mundo en coordenadas propias de una caja (u = ancho, w = largo) */
export const enCaja = (c: { x: number; z: number; giro: number }, x: number, z: number): [number, number] => {
  const dx = x - c.x;
  const dz = z - c.z;
  const seno = Math.sin(c.giro);
  const coseno = Math.cos(c.giro);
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
