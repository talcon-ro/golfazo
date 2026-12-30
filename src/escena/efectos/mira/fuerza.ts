/* La fuerza del tiro, tal como se ve: cuántas puntas y de qué color */
import type * as THREE from 'three';
import type { V3 } from '../../../comun/tipos';

/** Una mira: hacia dónde sale el tiro (dir), hacia dónde apunta el tirador (jala) y, con Chip Shot, el camino por el aire */
export interface Apunte {
  dir: number;
  jala: number;
  arco?: V3[];
}

/** Puntas blancas con la fuerza al máximo. Cada una es una décima: con menos de una entera la pelota no sale */
export const PUNTAS = 10;
export const puntas = (fuerza: number): number => Math.floor(fuerza * PUNTAS + 1e-6);

/** Amarillo → naranja → rojo */
export const colorDeFuerza = (fuerza: number, color: THREE.Color) =>
  color.setHSL(0.122 - 0.122 * fuerza ** 0.9, 1, 0.5);
