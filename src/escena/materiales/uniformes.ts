/* Datos que comparten todos los materiales de la cancha: se cambian acá una sola vez y los ven todos */
import * as THREE from 'three';

/** Cada uno es un valor que leen los shaders. Cambiando .value se enteran todos */
export const UNIFORMES = {
  /** el reloj de las animaciones, en segundos */
  uT: { value: 0 },
  /** hoyo activo */
  uHoyo: { value: 0 },
  /** cuánto moco (paredes pegajosas) y cuánto hielo hay, de 0 a 1 */
  uMoco: { value: 0 },
  uHielo: { value: 0 },
  /** 1: hay nieve arriba de las paredes y de las torres (Nochebuena) */
  uNieve: { value: 0 },
  /** 1: los cantos y el grano de bloques y baldosas. 0: lisos, para los gráficos más bajos */
  uGrano: { value: 1 },
  /** cuánto más color llevan las pelotas, para compensar lo que les saca el estilo elegido */
  uViveza: { value: 1 }
};

/** Colores del cielo del momento, arriba y abajo: los comparte el mar de la bahía. e: noche, y ahí auroras */
export const CIELO = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 } };
