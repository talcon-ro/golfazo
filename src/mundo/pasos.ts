/* Pasos: bordes pintados que llevan a otra isla */

import type { DatosHoyo } from '../canchas/tipos';
import { alturaLista } from './suelo';
import type { Paso } from './tipos';

/** Un paso apoyado sobre el borde que va de (x0, v0) a (x1, v1). Nada si ahí no hay un borde al vacío */
function pasoEnBorde(piso: number[], x0: number, v0: number, x1: number, v1: number): Paso | null {
  const l = Math.hypot(x1 - x0, v1 - v0);
  const x = (x0 + x1) / 2;
  const z = -(v0 + v1) / 2;
  if (l < 0.3) {
    return null;
  }

  const tx = (x1 - x0) / l;
  const tz = -(v1 - v0) / l;
  const altura = (s: number, n: number) => alturaLista(piso, x + tx * s + -tz * n, z + tz * s + tx * n);
  // de qué lado está el piso
  const y1 = altura(0, 0.1);
  const y2 = altura(0, -0.1);
  let k = 0;
  if (!Number.isNaN(y1) && !(y2 >= y1 - 3.2)) {
    k = -1;
  } else if (!Number.isNaN(y2) && !(y1 >= y2 - 3.2)) {
    k = 1;
  }

  const y = altura(0, -0.06 * k);
  if (!k || Number.isNaN(y)) {
    return null;
  }

  const punta = (s: number) => {
    const h = altura(s, -0.06 * k);
    return Number.isNaN(h) ? y : h;
  };

  const nx = -tz * k;
  const nz = tx * k;
  const A = punta(-(l / 2 - 0.08));
  const B = punta(l / 2 - 0.08);
  return {
    a: { x: x0, y: A, z: -v0 },
    b: { x: x1, y: B, z: -v1 },
    x,
    y: (A + B) / 2,
    z,
    nx,
    nz,
    tx: -nz,
    tz: nx,
    largo: l,
    sube: ((B - A) / l) * (-nz * tx + nx * tz),
    pareja: 0,
    color: 0
  };
}
/** Los bordes pintados, de a dos: por donde entra una pelota sale por el gemelo */
export function armarPasos(d: DatosHoyo, piso: number[], blando: boolean): Paso[] {
  const pasos: Paso[] = [];
  (d.pasos || []).forEach((q, i) => {
    const a = pasoEnBorde(piso, q[0], q[1], q[2], q[3]);
    const b = pasoEnBorde(piso, q[4], q[5], q[6], q[7]);
    if (a && b) {
      a.pareja = pasos.length + 1;
      b.pareja = pasos.length;
      a.color = b.color = q[8] ?? i;
      pasos.push(a, b);
    } else if (!blando) {
      throw new Error(`${d.nombre}: el paso ${i + 1} no está sobre un borde`);
    }
  });
  return pasos;
}
/** Dónde aparece del lado de q lo que cruzó el borde p a la altura s y ya entró n: se gira como un cuerpo rígido, para que salir de frente sea entrar de frente */
export const cruzar = (p: Paso, q: Paso, s: number, n: number) => {
  const k = (-s * q.largo) / p.largo;
  return { x: q.x + q.tx * k - q.nx * n, z: q.z + q.tz * k - q.nz * n };
};
/** Cuánto gira la dirección al pasar de p a q: coseno y seno sobre (x, z) */
export const giroPaso = (p: Paso, q: Paso): [number, number] => [
  -(p.nx * q.nx + p.nz * q.nz),
  -(p.nx * q.nz - p.nz * q.nx)
];
