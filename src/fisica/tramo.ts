/* Lo que comparten las partes de un paso, y las cuentas que se repiten */

import type { V3 } from '../comun/tipos';
import type { Mundo } from '../mundo/tipos';
import type { Entorno } from './entorno';
import type { Bola, Evento } from './tipos';

/** A quién se le cuenta lo que va pasando */
export type Aviso = (evento: Evento) => void;
/** Para cuando a nadie le interesa */
export const nada: Aviso = () => {};
/** Lo que las partes de un paso se van pasando entre ellas */
export interface Tramo {
  mundo: Mundo;
  bola: Bola;
  entorno: Entorno;
  aviso: Aviso;
  /** es más grande que el hoyo: no entra */
  esXL: boolean;
  /** cuánto más alto queda el centro de una XL que el de una pelota normal */
  deMas: number;
  /** dónde estaba antes de este tramo */
  antesX: number;
  antesZ: number;
  /** sobre qué copa está (-1: ninguna) */
  copa: number;
  /** está apoyada en el piso */
  tocaPiso: boolean;
  /** cuán derecho está el piso más inclinado que toca: 1 = plano */
  derecho: number;
  /** tocó algo que no es el piso */
  tocaAlgo: boolean;
  /** hacia dónde empuja la pared que está tocando (0, 0: ninguna) */
  paredX: number;
  paredZ: number;
}
/** Le saca a la velocidad `cuanto` veces lo que va contra el choque: 1 = queda pegada, 2 = rebota igual */
export function rebotar(v: V3, vn: number, cuanto: number, nx: number, nz: number) {
  v.x -= cuanto * vn * nx;
  v.z -= cuanto * vn * nz;
}
/** La deja sin velocidad */
export const parar = (v: V3) => {
  v.x = v.y = v.z = 0;
};
/** Gira un vector en planta */
export function girar(vector: V3, coseno: number, seno: number) {
  const x = vector.x;
  vector.x = x * coseno - vector.z * seno;
  vector.z = x * seno + vector.z * coseno;
}
