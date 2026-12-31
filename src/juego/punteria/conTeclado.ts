/* Apuntar con el teclado: las flechas giran la mira y la barra carga la fuerza mientras está apretada */

import { PUNTAS } from '../../escena/efectos/mira/fuerza';
import { juego, type MiraDeTeclado } from '../estado';

/** Cuánto gira cada toque de flecha, en radianes, y cuánto con Mayúsculas */
const GIRO = 0.045;
const GIRO_FINO = 0.012;

const miraActual = (): MiraDeTeclado =>
  (juego.tecla ??= { angulo: juego.escena.cam.yawActual, fuerza: 1 / PUNTAS, sube: 1, carga: false });

/** lado: 1 a la izquierda, -1 a la derecha */
export function girarMira(lado: 1 | -1, fino: boolean) {
  miraActual().angulo += lado * (fino ? GIRO_FINO : GIRO);
}
/** Se apretó la barra: la fuerza empieza a subir */
export function empezarACargar() {
  const mira = miraActual();
  if (!mira.carga) {
    mira.carga = true;
    mira.fuerza = 0;
    mira.sube = 1;
  }
}
/** La fuerza sube hasta el máximo, baja y vuelve a subir */
export function cargar(mira: MiraDeTeclado, dt: number) {
  mira.fuerza += mira.sube * dt * 0.85;
  if (mira.fuerza >= 1) {
    mira.fuerza = 1;
    mira.sube = -1;
  } else if (mira.fuerza <= 0) {
    mira.fuerza = 0;
    mira.sube = 1;
  }
}
