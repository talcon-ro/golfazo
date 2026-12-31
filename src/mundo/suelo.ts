/* A qué altura está el piso en cada lugar */

import { adentro } from './geometria';
import { Mat } from './malla';
import type { Copa, Mundo } from './tipos';

/** El hoyo más cercano a un punto: un mapa puede tener varios */
export const copaCerca = (mundo: Mundo, p: { x: number; z: number }): Copa => {
  let cerca = mundo.hoyos[0];
  let menor = Infinity;
  for (const hoyo of mundo.hoyos) {
    const distancia = Math.hypot(hoyo.x - p.x, hoyo.z - p.z);
    if (distancia < menor) {
      menor = distancia;
      cerca = hoyo;
    }
  }

  return cerca;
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
  const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / area;
  const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / area;
  const w = 1 - u - v;
  return u >= -1e-6 && v >= -1e-6 && w >= -1e-6 ? u * ay + v * by + w * cy : NaN;
}
/** Lo mismo que suelo(), pero mirando todos los triángulos: sirve mientras el mundo todavía se está armando */
export function alturaLista(piso: ArrayLike<number>, x: number, z: number): number {
  let masAlta = NaN;
  for (let i = 0; i < piso.length; i += 9) {
    const y = yTri(piso, i, x, z);
    if (!Number.isNaN(y) && !(y <= masAlta)) {
      masAlta = y;
    }
  }

  return masAlta;
}
/** Piso más alto en (x, z), opcionalmente por debajo de yMax. NaN = vacío */
export function suelo(mundo: Mundo, x: number, z: number, yMax = Infinity): number {
  const columna = Math.floor(x - mundo.celdasX);
  const fila = Math.floor(z - mundo.celdasZ);
  let masAlta = NaN;
  if (columna < 0 || fila < 0 || columna >= mundo.columnas || fila >= mundo.filas) {
    return masAlta;
  }

  for (const triangulo of mundo.celdas[fila * mundo.columnas + columna]) {
    if (mundo.materiales[triangulo] === Mat.PISO) {
      const y = yTri(mundo.triangulos, triangulo * 9, x, z);
      if (y <= yMax && !(y <= masAlta)) {
        masAlta = y;
      }
    }
  }

  return masAlta;
}

/** Igual, pero un piso que no se ve cuenta como vacío: lo que se dibuja apoyado en el piso no puede delatar dónde hay */
export const sueloALaVista = (mundo: Mundo, x: number, z: number): number =>
  mundo.noSeVen.some(contorno => adentro(contorno, x, z)) ? NaN : suelo(mundo, x, z);
