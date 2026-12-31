/* Colores, medidas y piezas que comparten todas las partes del podio */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { azar } from '../../comun/azar';
import { clamp } from '../../comun/numeros';
import type { Tema } from '../../configuracion/colores/tema';
import { matColor } from '../comun/colores';
import type { Pieza } from '../comun/piezas';
import { matCancha } from '../materiales/cancha';

export type Terna = [number, number, number];

export const TINTA = '#2a1f45';
export const BLANCO = '#ffffff';
/** Izquierda y derecha, para lo que va de a dos */
export const LADOS = [-1, 1] as const;
/** Altura de cada torre: la del 1.º, la del 2.º y la del 3.º */
export const ALTO_TORRE = [2.45, 1.72, 1.12];
/** El hoyo gigante de donde salen todos */
export const HOYO = { z: 3.05, radio: 0.86 };

/** Mezcla dos colores: 0 da el primero y 1 el segundo */
export const tenir = (a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, cuanto: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), cuanto);
/** El color escrito como en CSS: #rrggbb */
export const aTexto = (c: THREE.Color) => '#' + c.getHexString();

/** Bloque de cantos redondeados */
export const bloque = (x: number, y: number, z: number, radio = 0.06, pasos = 2) =>
  new RoundedBoxGeometry(x, y, z, pasos, radio);

/** Arranca y frena despacio, de 0 a 1 */
export const suave = (t: number) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

/** De 0 a 1, pasándose un poquito antes de quedar en su lugar */
export const conRebote = (t: number) => {
  const k = clamp(t, 0, 1) - 1;
  return 1 + k * k * (2.4 * k + 1.4);
};

/** Le pone a una geometría lo que pide el material de la cancha (sin moco, sin hielo y sin agujero) */
export function dePista(geometria: THREE.BufferGeometry): THREE.BufferGeometry {
  const { count } = geometria.attributes.position;
  const aux = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    aux[i * 4 + 1] = 1e5;
    aux[i * 4 + 2] = 1e5;
  }

  geometria.setAttribute('aux', new THREE.BufferAttribute(aux, 4));
  geometria.setAttribute('ih', new THREE.BufferAttribute(new Float32Array(count).fill(-9), 1));
  return geometria;
}

/** De qué está hecha una pared, con los mismos números que usa la cancha (cancha/paredes.ts) */
export const CLASE = { muro: 3, casa: 4 };

/** Le cuenta al material cuánto falta hasta el borde de arriba, para que en Colina Sakura pinte las piedras o las ventanas.
    arriba: la altura de ese borde en cada punto */
export function comoPared(
  geometria: THREE.BufferGeometry,
  clase: number,
  arriba: (x: number, z: number) => number
): THREE.BufferGeometry {
  const { position, normal, aux } = dePista(geometria).attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [position.getX(i), position.getZ(i)];
    const deCostado = Math.abs(normal.getX(i)) > 0.7;
    aux.setXYZW(i, 0, deCostado ? z : x, position.getY(i) - arriba(x, z), clase);
  }

  return geometria;
}

/** Borde gordo y claro alrededor de un rectángulo, como el de todas las torres */
export const borde = (
  ancho: number,
  largo: number,
  y: number,
  c: THREE.ColorRepresentation,
  { grosor = 0.26, alto = 0.24 } = {}
): Pieza[] => [
  ...LADOS.map((lado): Pieza => ({
    forma: bloque(ancho + 0.04, alto, grosor),
    color: c,
    lugar: [0, y, lado * (largo / 2 - grosor / 2)]
  })),
  ...LADOS.map((lado): Pieza => ({
    forma: bloque(grosor, alto, largo - grosor),
    color: c,
    lugar: [lado * (ancho / 2 - grosor / 2), y, 0]
  }))
];

/** Los colores, los materiales y el sorteo con los que se arma todo */
export interface Taller {
  tema: Tema;
  /** el color de las paredes, bien aclarado: bordes y detalles */
  claro: string;
  azar: () => number;
  liso: THREE.Material;
  pared: THREE.Material;
  piso: THREE.Material;
}

/** Lo que usan todas las partes del podio para armarse. Con la misma semilla sale igual */
export const nuevoTaller = (tema: Tema, semilla: number): Taller => ({
  tema,
  claro: aTexto(tenir(tema.pared, '#ffffff', 0.66)),
  azar: azar(semilla * 71 + 3),
  liso: matColor({ roughness: 0.42 }),
  pared: matCancha('pared', { roughness: 0.5 }),
  piso: matCancha('piso', { roughness: 0.46 })
});

/** Malla que da y recibe sombra, ya puesta en su lugar */
export function malla(donde: THREE.Object3D, geometria: THREE.BufferGeometry, material: THREE.Material) {
  const nueva = new THREE.Mesh(geometria, material);
  nueva.castShadow = true;
  nueva.receiveShadow = true;
  donde.add(nueva);
  return nueva;
}
