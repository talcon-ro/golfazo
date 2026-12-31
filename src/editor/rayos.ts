/* Contra qué pieza choca una línea que sale de la cámara */

import { giro } from './tipos';

/** ¿(x, v) está adentro del contorno P? */
export const dentroDe = (puntos: number[][], x: number, v: number) => {
  let r = false;
  for (let i = 0, j = puntos.length - 1; i < puntos.length; j = i++) {
    if (
      puntos[i][1] > v !== puntos[j][1] > v &&
      x < ((puntos[j][0] - puntos[i][0]) * (v - puntos[i][1])) / (puntos[j][1] - puntos[i][1]) + puntos[i][0]
    ) {
      r = !r;
    }
  }

  return r;
};
type V = { x: number; y: number; z: number };
/** A qué distancia choca una línea (sale de o, va hacia d) con el triángulo que empieza en l[i] */
export function rayoTri(o: V, d: V, l: number[], i: number): number {
  const ax = l[i];
  const ay = l[i + 1];
  const az = l[i + 2];
  const e1x = l[i + 3] - ax;
  const e1y = l[i + 4] - ay;
  const e1z = l[i + 5] - az;
  const e2x = l[i + 6] - ax;
  const e2y = l[i + 7] - ay;
  const e2z = l[i + 8] - az;
  const px = d.y * e2z - d.z * e2y;
  const py = d.z * e2x - d.x * e2z;
  const pz = d.x * e2y - d.y * e2x;
  const D = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(D) < 1e-9) {
    return Infinity;
  }

  const tx = o.x - ax;
  const ty = o.y - ay;
  const tz = o.z - az;
  const u = (tx * px + ty * py + tz * pz) / D;
  if (u < 0 || u > 1) {
    return Infinity;
  }

  const qx = ty * e1z - tz * e1y;
  const qy = tz * e1x - tx * e1z;
  const qz = tx * e1y - ty * e1x;
  const w = (d.x * qx + d.y * qy + d.z * qz) / D;
  if (w < 0 || u + w > 1) {
    return Infinity;
  }

  const t = (e2x * qx + e2y * qy + e2z * qz) / D;
  return t > 0 ? t : Infinity;
}
/** Una caja apoyada en la cancha: centro (x, v), piso h, giro g y sus medidas desde el centro */
export interface CajaGirada {
  x: number;
  v: number;
  h: number;
  g: number;
  medioAncho: number;
  medioLargo: number;
  desde: number;
  hasta: number;
}
/** A cuántos metros choca un rayo con la caja. Infinity si no la toca */
export function rayoCaja(ojo: V, haciaDonde: V, caja: CajaGirada): number {
  const [ol, os] = giro(ojo.x - caja.x, -ojo.z - caja.v, caja.g);
  const [dl, ds] = giro(haciaDonde.x, -haciaDonde.z, caja.g);
  let entra = 0;
  let sale = Infinity;
  for (const [origen, avance, min, max] of [
    [ol, dl, -caja.medioAncho, caja.medioAncho],
    [os, ds, -caja.medioLargo, caja.medioLargo],
    [ojo.y - caja.h, haciaDonde.y, caja.desde, caja.hasta]
  ]) {
    if (Math.abs(avance) < 1e-9) {
      // va paralelo a esas dos caras: si está afuera, nunca entra
      if (origen < min || origen > max) {
        return Infinity;
      }
    } else {
      const una = (min - origen) / avance;
      const otra = (max - origen) / avance;
      entra = Math.max(entra, Math.min(una, otra));
      sale = Math.min(sale, Math.max(una, otra));
    }
  }

  return entra <= sale ? entra : Infinity;
}
