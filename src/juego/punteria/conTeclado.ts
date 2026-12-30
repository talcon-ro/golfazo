import { PUNTAS } from '../../escena/efectos/mira/fuerza';
import { juego, type MiraDeTeclado } from '../estado';

/* Apuntar con el teclado: las flechas giran la mira y la barra carga la fuerza mientras está apretada */

/** Cuánto gira cada toque de flecha, en radianes, y cuánto con Mayúsculas */
const GIRO = 0.045;
const GIRO_FINO = 0.012;

const miraActual = (): MiraDeTeclado =>
  (juego.tecla ??= { ang: juego.escena.cam.yawActual, f: 1 / PUNTAS, sube: 1, carga: false });

/** lado: 1 a la izquierda, -1 a la derecha */
export function girarMira(lado: 1 | -1, fino: boolean) {
  miraActual().ang += lado * (fino ? GIRO_FINO : GIRO);
}
export function empezarACargar() {
  const mira = miraActual();
  if (!mira.carga) {
    Object.assign(mira, { carga: true, f: 0, sube: 1 });
  }
}
/** La fuerza sube hasta el máximo, baja y vuelve a subir */
export function cargar(mira: MiraDeTeclado, dt: number) {
  mira.f += mira.sube * dt * 0.85;
  if (mira.f >= 1) {
    mira.f = 1;
    mira.sube = -1;
  } else if (mira.f <= 0) {
    mira.f = 0;
    mira.sube = 1;
  }
}
