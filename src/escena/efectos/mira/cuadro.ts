/* Lo que recibe la mira en cada cuadro y lo que comparten sus partes */
import type * as THREE from 'three';
import type { V3 } from '../../../comun/tipos';
import type { Apunte } from './fuerza';

export interface Punteria {
  /** la pelota */
  p: V3;
  radio: number;
  /** de 0 a 1 */
  fuerza: number;
  /** tiene el tirador agarrado; si no, solo queda el aro del piso */
  tira: boolean;
  /** una, o las tres de One Too Many */
  miras: Apunte[];
  /** altura del piso. NaN donde no hay */
  altura: (x: number, z: number) => number;
  /** reloj, en segundos */
  t: number;
  /** tamaño de las puntas */
  escala?: number;
}

export interface Cuadro extends Required<Punteria> {
  dt: number;
  color: THREE.Color;
  /** el piso donde está apoyada la pelota */
  base: number;
  /** puntas enteras: las que cuentan */
  enteras: number;
}

/** Lo que está mucho más arriba o más abajo es otro piso */
const OTRO_PISO = 1.6;

/** La altura cuenta como el mismo piso que el de la pelota */
export const esMismoPiso = (y: number, base: number) => !Number.isNaN(y) && Math.abs(y - base) < OTRO_PISO;

/** Altura del piso ahí o, si es otro piso o no hay, la de la pelota */
export const alturaCerca = ({ altura, base }: Cuadro, x: number, z: number) => {
  const y = altura(x, z);
  return esMismoPiso(y, base) ? y : base;
};
