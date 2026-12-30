/* Formas sueltas para armar personajes. Con menos detalle se hacen más simples, para los que están lejos */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../../comun/numeros';
import { caja, type Pieza, type Trio } from '../../comun/piezas';

export const NEGRO = '#1c1626';
export const BLANCO = '#ffffff';

/** Detalle de las curvas: 1 para verlos de cerca, menos para los que están lejos */
let detalle = 1;

/** Arma algo con ese detalle */
export function conDetalle<T>(cuanto: number, armar: () => T): T {
  detalle = cuanto;
  try {
    return armar();
  } finally {
    detalle = 1;
  }
}

/** En cuántos tramos se hace una curva que de cerca lleva n */
export const tramos = (n: number, minimo: number) =>
  detalle === 1 ? n : Math.min(n, Math.max(minimo, Math.round(n * detalle)));

/** Con el detalle que toque: ver conDetalle */
export const esfera = (radio: number, gajos = 14, anillos = 10) =>
  new THREE.SphereGeometry(radio, tramos(gajos, 6), tramos(anillos, 4));

/** Caja con los cantos redondeados */
export const redondeada = (ancho: number, alto: number, largo: number, canto = 0.04, curvas = 2) =>
  detalle < 1 ? caja(ancho, alto, largo) : new RoundedBoxGeometry(ancho, alto, largo, curvas, canto);

export const capsula = (radio: number, alto: number, gajos = 9) =>
  new THREE.CapsuleGeometry(radio, alto, detalle < 1 ? 1 : 3, tramos(gajos, 5));

/** angulo: hasta dónde llega la vuelta */
export const aro = (radio: number, grosor: number, angulo = TAU, gajos = 16, caras = 6) =>
  new THREE.TorusGeometry(radio, grosor, tramos(caras, 3), tramos(gajos, 7), angulo);

/** Forma de torno: un perfil [distancia al eje, altura] que da la vuelta */
export const torno = (perfil: [number, number][], gajos = 22) =>
  new THREE.LatheGeometry(
    perfil.map(([x, y]) => new THREE.Vector2(x, y)),
    tramos(gajos, 10)
  );

/** Hoja o pétalo acostado, que sale del eje hacia ese ángulo */
export const hoja = (
  angulo: number,
  lejos: number,
  y: number,
  escala: Trio,
  color: string,
  inclina = 0,
  gajos = 10
): Pieza => ({
  forma: esfera(1, gajos, 6),
  color: color,
  lugar: [Math.cos(angulo) * lejos, y, Math.sin(angulo) * lejos],
  giro: [0, -angulo, inclina],
  escala: escala
});
