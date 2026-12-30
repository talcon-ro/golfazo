/* A qué altura está el piso en cada lugar */

import { Mat } from './malla';
import type { Copa, Mundo } from './tipos';

/** El hoyo más cercano a un punto: un mapa puede tener varios */
export const copaCerca = (m: Mundo, p: { x: number; z: number }): Copa => {
  let c = m.hoyos[0];
  let d = Infinity;
  for (const h of m.hoyos) {
    const q = Math.hypot(h.x - p.x, h.z - p.z);
    if (q < d) {
      d = q;
      c = h;
    }
  }

  return c;
};
/** Altura del triángulo que empieza en i en (x, z), o NaN si cae afuera */
export function yTri(t: ArrayLike<number>, i: number, x: number, z: number): number {
  const ax = t[i];
  const ay = t[i + 1];
  const az = t[i + 2];
  const bx = t[i + 3];
  const by = t[i + 4];
  const bz = t[i + 5];
  const cx = t[i + 6];
  const cy = t[i + 7];
  const cz = t[i + 8];
  const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
  const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
  const w = 1 - u - v;
  return u >= -1e-6 && v >= -1e-6 && w >= -1e-6 ? u * ay + v * by + w * cy : NaN;
}
export function alturaLista(piso: ArrayLike<number>, x: number, z: number): number {
  let m = NaN;
  for (let i = 0; i < piso.length; i += 9) {
    const y = yTri(piso, i, x, z);
    if (!Number.isNaN(y) && !(y <= m)) {
      m = y;
    }
  }

  return m;
}
/** Piso más alto en (x, z), opcionalmente por debajo de yMax. NaN = vacío */
export function suelo(m: Mundo, x: number, z: number, yMax = Infinity): number {
  const i = Math.floor(x - m.celdasX);
  const j = Math.floor(z - m.celdasZ);
  let r = NaN;
  if (i < 0 || j < 0 || i >= m.columnas || j >= m.filas) {
    return r;
  }

  for (const k of m.celdas[j * m.columnas + i]) {
    if (m.materiales[k] === Mat.PISO) {
      const y = yTri(m.triangulos, k * 9, x, z);
      if (y <= yMax && !(y <= r)) {
        r = y;
      }
    }
  }

  return r;
}
