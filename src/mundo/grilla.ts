/* Una cuadrícula con los lugares donde entra la pelota */

import { MEDIDAS } from '../configuracion/medidas';
import { distSeg, enCaja } from './geometria';
import { yTri } from './suelo';
import type { Mundo } from './tipos';

/* ---------- mapa de distancias al hoyo ---------- */
export const PASO = 0.4;
/** Una cuadrícula sobre la cancha. En `y`, la altura de cada celda donde entra la pelota (NaN donde no) */
export class Grilla {
  constructor(
    readonly x0: number,
    readonly z0: number,
    readonly columnas: number,
    readonly filas: number,
    readonly y: Float32Array
  ) {}

  static de(m: Mundo) {
    const nx = Math.ceil((m.caja.x1 - m.caja.x0) / PASO) + 1;
    const nz = Math.ceil((m.caja.z1 - m.caja.z0) / PASO) + 1;
    return new Grilla(m.caja.x0, m.caja.z0, nx, nz, new Float32Array(nx * nz).fill(NaN));
  }

  copia() {
    return new Grilla(this.x0, this.z0, this.columnas, this.filas, this.y.slice());
  }

  x(i: number) {
    return this.x0 + (i % this.columnas) * PASO;
  }

  z(i: number) {
    return this.z0 + ((i / this.columnas) | 0) * PASO;
  }

  hay(i: number) {
    return !Number.isNaN(this.y[i]);
  }

  celda(x: number, z: number) {
    const i = Math.max(0, Math.min(this.columnas - 1, Math.round((x - this.x0) / PASO)));
    const j = Math.max(0, Math.min(this.filas - 1, Math.round((z - this.z0) / PASO)));
    return j * this.columnas + i;
  }

  /** Recorre las celdas de un rectángulo */
  cada(xa: number, za: number, xb: number, zb: number, f: (k: number, x: number, z: number) => void) {
    const { x0, z0, columnas: nx, filas: nz } = this;
    const i0 = Math.max(0, Math.ceil((xa - x0) / PASO));
    const i1 = Math.min(nx - 1, Math.floor((xb - x0) / PASO));
    const j1 = Math.min(nz - 1, Math.floor((zb - z0) / PASO));
    for (let j = Math.max(0, Math.ceil((za - z0) / PASO)); j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        f(j * nx + i, x0 + i * PASO, z0 + j * PASO);
      }
    }
  }

  /** Celdas donde entra la pelota a menos de r de un punto */
  cercanas(x: number, z: number, r: number): number[] {
    const { columnas: nx, filas: nz } = this;
    const l: number[] = [];
    const a = Math.ceil(r / PASO) + 1;
    const c = this.celda(x, z);
    const ci = c % nx;
    const cj = (c / nx) | 0;
    for (let j = Math.max(0, cj - a); j <= Math.min(nz - 1, cj + a); j++) {
      for (let i = Math.max(0, ci - a); i <= Math.min(nx - 1, ci + a); i++) {
        const k = j * nx + i;
        if (this.hay(k) && Math.hypot(this.x(k) - x, this.z(k) - z) < r) {
          l.push(k);
        }
      }
    }

    return l;
  }

  /** La celda con piso más cercana a un punto */
  firme(x: number, z: number) {
    let mejor = this.celda(x, z);
    let min = Infinity;
    for (const k of this.cercanas(x, z, 1.3)) {
      const e = Math.hypot(this.x(k) - x, this.z(k) - z);
      if (e < min) {
        min = e;
        mejor = k;
      }
    }

    return mejor;
  }
}
const grillas = new WeakMap<Mundo, Grilla>();
/** La cuadrícula de un mundo, sin los lugares donde la pelota no entra */
export function grillaDe(m: Mundo): Grilla {
  const ya = grillas.get(m);
  if (ya) {
    return ya;
  }

  const g = Grilla.de(m);
  marcarPisos(g, m);
  sacarParedes(g, m);
  sacarCajas(g, m);
  sacarBumpers(g, m);
  grillas.set(m, g);
  return g;
}
export const MARGEN = MEDIDAS.RADIO_PELOTA + 0.04;
function marcarPisos(g: Grilla, m: Mundo) {
  const t = m.piso;
  for (let k = 0; k < t.length; k += 9) {
    g.cada(
      Math.min(t[k], t[k + 3], t[k + 6]),
      Math.min(t[k + 2], t[k + 5], t[k + 8]),
      Math.max(t[k], t[k + 3], t[k + 6]),
      Math.max(t[k + 2], t[k + 5], t[k + 8]),
      (i, x, z) => {
        const h = yTri(t, k, x, z);
        // con dos pisos encimados vale el de arriba
        if (!Number.isNaN(h) && !(h <= g.y[i])) {
          g.y[i] = h;
        }
      }
    );
  }
}
function sacarParedes(g: Grilla, m: Mundo) {
  for (const w of m.paredes) {
    for (let i = 0; i < w.adentroX.length - (w.cerrada ? 0 : 1); i++) {
      const j = (i + 1) % w.adentroX.length;
      const a = w.adentroX[i];
      const b = w.adentroZ[i];
      const c = w.adentroX[j];
      const e = w.adentroZ[j];
      g.cada(
        Math.min(a, c) - MARGEN,
        Math.min(b, e) - MARGEN,
        Math.max(a, c) + MARGEN,
        Math.max(b, e) + MARGEN,
        (k, x, z) => {
          if (Math.abs(w.alturas[i] - g.y[k]) < 1 && distSeg(x, z, a, b, c, e) < MEDIDAS.RADIO_PELOTA * 0.9) {
            g.y[k] = NaN;
          }
        }
      );
    }
  }
}
function sacarCajas(g: Grilla, m: Mundo) {
  for (const c of m.cajas) {
    const r = Math.hypot(c.ancho, c.largo) / 2 + MARGEN;
    g.cada(c.x - r, c.z - r, c.x + r, c.z + r, (k, x, z) => {
      const [u, w] = enCaja(c, x, z);
      if (
        Math.hypot(Math.max(0, Math.abs(u) - c.ancho / 2), Math.max(0, Math.abs(w) - c.largo / 2)) < MARGEN
      ) {
        g.y[k] = NaN;
      }
    });
  }
}
function sacarBumpers(g: Grilla, m: Mundo) {
  const r = MEDIDAS.RADIO_BUMPER + MARGEN;
  for (const b of m.bumpers) {
    g.cada(b.x - r, b.z - r, b.x + r, b.z + r, (k, x, z) => {
      if (Math.hypot(x - b.x, z - b.z) < r) {
        g.y[k] = NaN;
      }
    });
  }
}
