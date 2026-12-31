/* Una cuadrícula con los lugares donde entra la pelota. Sobre ella se mide cuánto falta para el hoyo (ver navegar.ts) */

import { MEDIDAS } from '../configuracion/medidas';
import { distanciaACaja, distSeg } from './geometria';
import { yTri } from './suelo';
import type { Mundo } from './tipos';

/** Lado de cada celda, en metros */
export const PASO = 0.4;
/** Lo que se aleja el centro de la pelota de algo macizo */
export const MARGEN = MEDIDAS.RADIO_PELOTA + 0.04;

/** Una cuadrícula sobre la cancha. Las celdas van en una sola lista, fila por fila. En `y`, la altura de cada una donde
    entra la pelota (NaN donde no) */
export class Grilla {
  constructor(
    readonly x0: number,
    readonly z0: number,
    readonly columnas: number,
    readonly filas: number,
    readonly y: Float32Array
  ) {}

  /** Una cuadrícula vacía del tamaño del mundo */
  static de({ caja }: Mundo) {
    const columnas = Math.ceil((caja.x1 - caja.x0) / PASO) + 1;
    const filas = Math.ceil((caja.z1 - caja.z0) / PASO) + 1;
    return new Grilla(caja.x0, caja.z0, columnas, filas, new Float32Array(columnas * filas).fill(NaN));
  }

  copia() {
    return new Grilla(this.x0, this.z0, this.columnas, this.filas, this.y.slice());
  }

  /** x del centro de una celda */
  x(celda: number) {
    return this.x0 + (celda % this.columnas) * PASO;
  }

  /** z del centro de una celda */
  z(celda: number) {
    return this.z0 + ((celda / this.columnas) | 0) * PASO;
  }

  /** ¿Entra la pelota en esa celda? */
  hay(celda: number) {
    return !Number.isNaN(this.y[celda]);
  }

  /** La celda que le toca a un punto. Afuera de la cancha, la del borde más cercano */
  celda(x: number, z: number) {
    const columna = Math.max(0, Math.min(this.columnas - 1, Math.round((x - this.x0) / PASO)));
    const fila = Math.max(0, Math.min(this.filas - 1, Math.round((z - this.z0) / PASO)));
    return fila * this.columnas + columna;
  }

  /** Recorre las celdas de un rectángulo, de la esquina (xa, za) a la (xb, zb) */
  cada(xa: number, za: number, xb: number, zb: number, hacer: (celda: number, x: number, z: number) => void) {
    const { x0, z0, columnas, filas } = this;
    const primeraColumna = Math.max(0, Math.ceil((xa - x0) / PASO));
    const ultimaColumna = Math.min(columnas - 1, Math.floor((xb - x0) / PASO));
    const primeraFila = Math.max(0, Math.ceil((za - z0) / PASO));
    const ultimaFila = Math.min(filas - 1, Math.floor((zb - z0) / PASO));
    for (let fila = primeraFila; fila <= ultimaFila; fila++) {
      for (let columna = primeraColumna; columna <= ultimaColumna; columna++) {
        hacer(fila * columnas + columna, x0 + columna * PASO, z0 + fila * PASO);
      }
    }
  }

  /** Celdas donde entra la pelota a menos de `radio` de un punto */
  cercanas(x: number, z: number, radio: number): number[] {
    const { columnas, filas } = this;
    const alcance = Math.ceil(radio / PASO) + 1;
    const centro = this.celda(x, z);
    const suColumna = centro % columnas;
    const suFila = (centro / columnas) | 0;
    const encontradas: number[] = [];
    for (let fila = Math.max(0, suFila - alcance); fila <= Math.min(filas - 1, suFila + alcance); fila++) {
      const hasta = Math.min(columnas - 1, suColumna + alcance);
      for (let columna = Math.max(0, suColumna - alcance); columna <= hasta; columna++) {
        const celda = fila * columnas + columna;
        if (this.hay(celda) && Math.hypot(this.x(celda) - x, this.z(celda) - z) < radio) {
          encontradas.push(celda);
        }
      }
    }

    return encontradas;
  }

  /** La celda con piso más cercana a un punto */
  firme(x: number, z: number) {
    let mejor = this.celda(x, z);
    let menor = Infinity;
    for (const celda of this.cercanas(x, z, 1.3)) {
      const distancia = Math.hypot(this.x(celda) - x, this.z(celda) - z);
      if (distancia < menor) {
        menor = distancia;
        mejor = celda;
      }
    }

    return mejor;
  }
}

/** Las ya armadas: un mundo no cambia, así que alcanza con hacerla una vez */
const grillas = new WeakMap<Mundo, Grilla>();
/** La cuadrícula de un mundo, sin los lugares donde la pelota no entra */
export function grillaDe(mundo: Mundo): Grilla {
  const hecha = grillas.get(mundo);
  if (hecha) {
    return hecha;
  }

  const grilla = Grilla.de(mundo);
  marcarPisos(grilla, mundo);
  sacarParedes(grilla, mundo);
  sacarCajas(grilla, mundo);
  sacarBumpers(grilla, mundo);
  grillas.set(mundo, grilla);
  return grilla;
}

/** El piso viene en triángulos: nueve números cada uno, x y z de cada punta */
function marcarPisos(grilla: Grilla, { piso }: Mundo) {
  for (let t = 0; t < piso.length; t += 9) {
    grilla.cada(
      Math.min(piso[t], piso[t + 3], piso[t + 6]),
      Math.min(piso[t + 2], piso[t + 5], piso[t + 8]),
      Math.max(piso[t], piso[t + 3], piso[t + 6]),
      Math.max(piso[t + 2], piso[t + 5], piso[t + 8]),
      (celda, x, z) => {
        const altura = yTri(piso, t, x, z);
        // con dos pisos encimados vale el de arriba
        if (!Number.isNaN(altura) && !(altura <= grilla.y[celda])) {
          grilla.y[celda] = altura;
        }
      }
    );
  }
}

function sacarParedes(grilla: Grilla, mundo: Mundo) {
  for (const { adentroX, adentroZ, alturas, cerrada } of mundo.paredes) {
    const tramos = adentroX.length - (cerrada ? 0 : 1);
    for (let i = 0; i < tramos; i++) {
      const siguiente = (i + 1) % adentroX.length;
      const [ax, az] = [adentroX[i], adentroZ[i]];
      const [bx, bz] = [adentroX[siguiente], adentroZ[siguiente]];
      grilla.cada(
        Math.min(ax, bx) - MARGEN,
        Math.min(az, bz) - MARGEN,
        Math.max(ax, bx) + MARGEN,
        Math.max(az, bz) + MARGEN,
        (celda, x, z) => {
          const aLaMismaAltura = Math.abs(alturas[i] - grilla.y[celda]) < 1;
          if (aLaMismaAltura && distSeg(x, z, ax, az, bx, bz) < MEDIDAS.RADIO_PELOTA * 0.9) {
            grilla.y[celda] = NaN;
          }
        }
      );
    }
  }
}

function sacarCajas(grilla: Grilla, mundo: Mundo) {
  for (const caja of mundo.cajas) {
    const alcance = Math.hypot(caja.ancho, caja.largo) / 2 + MARGEN;
    grilla.cada(caja.x - alcance, caja.z - alcance, caja.x + alcance, caja.z + alcance, (celda, x, z) => {
      if (distanciaACaja(caja, x, z) < MARGEN) {
        grilla.y[celda] = NaN;
      }
    });
  }
}

function sacarBumpers(grilla: Grilla, mundo: Mundo) {
  const alcance = MEDIDAS.RADIO_BUMPER + MARGEN;
  for (const bumper of mundo.bumpers) {
    grilla.cada(
      bumper.x - alcance,
      bumper.z - alcance,
      bumper.x + alcance,
      bumper.z + alcance,
      (celda, x, z) => {
        if (Math.hypot(x - bumper.x, z - bumper.z) < alcance) {
          grilla.y[celda] = NaN;
        }
      }
    );
  }
}
