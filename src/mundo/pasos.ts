/* Pasos: bordes pintados que llevan a otra isla */

import type { DatosHoyo } from '../canchas/tipos';
import { alturaLista } from './suelo';
import type { Paso } from './tipos';

/** De dónde a dónde va un borde pintado */
type Puntas = [x0: number, v0: number, x1: number, v1: number];

/** Un paso apoyado sobre el borde que va de (x0, v0) a (x1, v1). Nada si ahí no hay un borde al vacío */
function pasoEnBorde(piso: number[], [x0, v0, x1, v1]: Puntas): Paso | null {
  const largo = Math.hypot(x1 - x0, v1 - v0);
  const x = (x0 + x1) / 2;
  const z = -(v0 + v1) / 2;
  if (largo < 0.3) {
    return null;
  }

  const tx = (x1 - x0) / largo;
  const tz = -(v1 - v0) / largo;
  const altura = (aLoLargo: number, afuera: number) =>
    alturaLista(piso, x + tx * aLoLargo + -tz * afuera, z + tz * aLoLargo + tx * afuera);
  // de qué lado está el piso
  const deUnLado = altura(0, 0.1);
  const delOtro = altura(0, -0.1);
  let lado = 0;
  if (!Number.isNaN(deUnLado) && !(delOtro >= deUnLado - 3.2)) {
    lado = -1;
  } else if (!Number.isNaN(delOtro) && !(deUnLado >= delOtro - 3.2)) {
    lado = 1;
  }

  const y = altura(0, -0.06 * lado);
  if (!lado || Number.isNaN(y)) {
    return null;
  }

  const punta = (s: number) => {
    const suya = altura(s, -0.06 * lado);
    return Number.isNaN(suya) ? y : suya;
  };

  const nx = -tz * lado;
  const nz = tx * lado;
  const alturaA = punta(-(largo / 2 - 0.08));
  const alturaB = punta(largo / 2 - 0.08);
  return {
    a: { x: x0, y: alturaA, z: -v0 },
    b: { x: x1, y: alturaB, z: -v1 },
    x,
    y: (alturaA + alturaB) / 2,
    z,
    nx,
    nz,
    tx: -nz,
    tz: nx,
    largo,
    sube: ((alturaB - alturaA) / largo) * (-nz * tx + nx * tz),
    pareja: 0,
    color: 0
  };
}
/** Uno que no está sobre ningún borde, para verlo en el creador mientras se lo lleva. Mira hacia la izquierda del que
    camina de la primera punta a la segunda */
function pasoSuelto(piso: number[], [x0, v0, x1, v1]: Puntas): Paso {
  const largo = Math.hypot(x1 - x0, v1 - v0) || 1;
  const x = (x0 + x1) / 2;
  const z = -(v0 + v1) / 2;
  const altura = alturaLista(piso, x, z);
  const y = Number.isNaN(altura) ? 0 : altura;
  const nx = -(v1 - v0) / largo;
  const nz = -(x1 - x0) / largo;
  return {
    a: { x: x0, y, z: -v0 },
    b: { x: x1, y, z: -v1 },
    x,
    y,
    z,
    nx,
    nz,
    tx: -nz,
    tz: nx,
    largo,
    sube: 0,
    pareja: 0,
    color: 0
  };
}
/** Los bordes pintados, de a dos: por donde entra una pelota sale por el gemelo */
export function armarPasos(datos: DatosHoyo, piso: number[], blando: boolean): Paso[] {
  const pasos: Paso[] = [];
  const esBorrador = datos.falta !== undefined;
  const armar = (puntas: Puntas) =>
    pasoEnBorde(piso, puntas) ?? (esBorrador ? pasoSuelto(piso, puntas) : null);
  (datos.pasos || []).forEach(([ax0, av0, ax1, av1, bx0, bv0, bx1, bv1, color], i) => {
    const a = armar([ax0, av0, ax1, av1]);
    const b = armar([bx0, bv0, bx1, bv1]);
    if (a && b) {
      a.pareja = pasos.length + 1;
      b.pareja = pasos.length;
      a.color = b.color = color ?? i;
      pasos.push(a, b);
    } else if (!blando) {
      throw new Error(`${datos.nombre}: el paso ${i + 1} no está sobre un borde`);
    }
  });
  return pasos;
}
/** Dónde aparece del lado de q lo que cruzó el borde p a la altura s y ya entró n: se gira como un cuerpo rígido, para que salir de frente sea entrar de frente */
export const cruzar = (entra: Paso, sale: Paso, aLoLargo: number, pasada: number) => {
  const delOtroLado = (-aLoLargo * sale.largo) / entra.largo;
  return {
    x: sale.x + sale.tx * delOtroLado - sale.nx * pasada,
    z: sale.z + sale.tz * delOtroLado - sale.nz * pasada
  };
};
/** Cuánto gira la dirección al pasar de p a q: coseno y seno sobre (x, z) */
export const giroPaso = (entra: Paso, sale: Paso): [number, number] => [
  -(entra.nx * sale.nx + entra.nz * sale.nz),
  -(entra.nx * sale.nz - entra.nz * sale.nx)
];
