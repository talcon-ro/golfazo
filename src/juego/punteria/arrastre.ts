/* Apuntar como con una resortera: se arrastra hacia atrás desde cualquier parte y se suelta */

import { clamp, TAU } from '../../comun/numeros';
import { juego, type MiraDeArrastre } from '../estado';

/** Píxeles que se pueden mover sin que cuente como fuerza, y desde cuándo empieza a girar la mira */
const SIN_FUERZA = 12;
const SIN_GIRO = 7;
/** A esta distancia la mira ya sigue del todo al cursor. Antes, de a poco: arranca derecha y sin saltos */
const GIRO_ENTERO = 36;

/** La cámara queda fija mientras tanto */
export function empezarArrastre(e: PointerEvent) {
  const { cam } = juego.escena;
  cam.quieta();
  juego.tecla = null;
  juego.arrastre = {
    id: e.pointerId,
    x0: e.clientX,
    y0: e.clientY,
    angulo: cam.yawActual,
    fuerza: 0,
    yaw: cam.yawActual,
    inclinacion: Math.max(0.42, Math.sin(cam.pitchActual)),
    giro: 0,
    alcance: alcanceDesde(e)
  };
}
/** Cuánto hay que arrastrar para la fuerza máxima. Con el dedo, el recorrido tiene que entrar en la pantalla */
function alcanceDesde(e: PointerEvent): number {
  const lado = Math.min(innerWidth, innerHeight);
  if (e.pointerType === 'mouse') {
    return lado * 0.36;
  }

  const hastaAbajo = innerHeight - e.clientY - 14;
  return Math.min(lado * 0.42, Math.max(110, hastaAbajo));
}

/** El tiro sale para el lado contrario al arrastre, visto desde la cámara */
export function estirar(mira: MiraDeArrastre, x: number, y: number) {
  const dx = x - mira.x0;
  const dy = y - mira.y0;
  const largo = Math.hypot(dx, dy);
  mira.fuerza = clamp((largo - SIN_FUERZA) / mira.alcance, 0, 1);
  if (largo > SIN_GIRO) {
    // dividir por sen corrige la perspectiva: así el tirador sigue al cursor
    const hacia = Math.atan2(dx, dy / mira.inclinacion);
    mira.giro += porElLadoCorto(hacia - mira.giro);
  }

  mira.angulo = mira.yaw + mira.giro * suave(largo, SIN_GIRO, GIRO_ENTERO);
}
/** Un ángulo entre media vuelta para cada lado */
const porElLadoCorto = (angulo: number) => ((((angulo + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
/** 0 hasta a, 1 desde b, y una curva suave en el medio */
function suave(valor: number, a: number, b: number): number {
  const t = clamp((valor - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
