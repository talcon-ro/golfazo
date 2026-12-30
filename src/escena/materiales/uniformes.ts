/* Datos que comparten todos los materiales de la cancha: se cambian acá una sola vez y los ven todos */
import * as THREE from 'three';

export const UNIFORMES = {
  /** el reloj de las animaciones, en segundos */
  uT: { value: 0 },
  /** hoyo activo */
  uHoyo: { value: 0 },
  /** cuánto moco (paredes pegajosas) y cuánto hielo hay, de 0 a 1 */
  uMoco: { value: 0 },
  uHielo: { value: 0 },
  /** 1 en el menú: texturas marcadas. 0 jugando */
  uPleno: { value: 0 }
};

/** Colores del cielo del momento, arriba y abajo: los comparte el mar de la bahía. e: noche, y ahí auroras */
export const CIELO = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 } };
