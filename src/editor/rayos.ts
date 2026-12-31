/* Contra qué pieza choca una línea que sale de la cámara */

import type { V3 } from '../comun/tipos';
import { giro } from './tipos';

/** A qué distancia choca un rayo con un triángulo. Infinity si no lo toca.
    ojo: de dónde sale. haciaDonde: su dirección. puntas: nueve números a partir de `desde`: x, y, z de cada una.
    Es la cuenta de Möller y Trumbore: busca en qué parte de los dos lados que salen de la primera punta cae el choque */
export function rayoTri(ojo: V3, haciaDonde: V3, puntas: number[], desde: number): number {
  const primera = punta(puntas, desde);
  const lado1 = restar(punta(puntas, desde + 3), primera);
  const lado2 = restar(punta(puntas, desde + 6), primera);
  const cruz = cruzar(haciaDonde, lado2);
  const inclinacion = escalar(lado1, cruz);
  // va paralelo al triángulo
  if (Math.abs(inclinacion) < 1e-9) {
    return Infinity;
  }

  const alOjo = restar(ojo, primera);
  const parteDelLado1 = escalar(alOjo, cruz) / inclinacion;
  const otraCruz = cruzar(alOjo, lado1);
  const parteDelLado2 = escalar(haciaDonde, otraCruz) / inclinacion;
  const caeAdentro = parteDelLado1 >= 0 && parteDelLado2 >= 0 && parteDelLado1 + parteDelLado2 <= 1;
  const distancia = escalar(lado2, otraCruz) / inclinacion;
  return caeAdentro && distancia > 0 ? distancia : Infinity;
}
const punta = (puntas: number[], i: number): V3 => ({ x: puntas[i], y: puntas[i + 1], z: puntas[i + 2] });
const restar = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
/** Producto vectorial: una flecha que hace ángulo recto con las dos */
const cruzar = (a: V3, b: V3): V3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x
});
/** Producto escalar: cuánto apuntan para el mismo lado */
const escalar = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;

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
export function rayoCaja(ojo: V3, haciaDonde: V3, caja: CajaGirada): number {
  const [ojoAlCostado, ojoAdelante] = giro(ojo.x - caja.x, -ojo.z - caja.v, caja.g);
  const [vaAlCostado, vaAdelante] = giro(haciaDonde.x, -haciaDonde.z, caja.g);
  let entra = 0;
  let sale = Infinity;
  for (const [origen, avance, minimo, maximo] of [
    [ojoAlCostado, vaAlCostado, -caja.medioAncho, caja.medioAncho],
    [ojoAdelante, vaAdelante, -caja.medioLargo, caja.medioLargo],
    [ojo.y - caja.h, haciaDonde.y, caja.desde, caja.hasta]
  ]) {
    if (Math.abs(avance) < 1e-9) {
      // va paralelo a esas dos caras: si está afuera, nunca entra
      if (origen < minimo || origen > maximo) {
        return Infinity;
      }
    } else {
      const una = (minimo - origen) / avance;
      const otra = (maximo - origen) / avance;
      entra = Math.max(entra, Math.min(una, otra));
      sale = Math.min(sale, Math.max(una, otra));
    }
  }

  return entra <= sale ? entra : Infinity;
}
