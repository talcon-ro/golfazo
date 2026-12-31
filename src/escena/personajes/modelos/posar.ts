/* Junta las partes de un personaje quieto en una sola pieza */

import * as THREE from 'three';
import { fundir, type Pieza, type Trio } from '../../comun/piezas';
import { PARTES, type Parte } from './partes';

/** Una parte del personaje, con su lugar y su giro */
export interface ParteEnPose {
  parte: Parte;
  color?: string;
  lugar?: Trio;
  giro?: Trio;
  escala?: number | Trio;
}

const CERO: Trio = [0, 0, 0];

/** Un personaje quieto en una sola malla, con sus colores ya aplicados */
export function posar(partes: ParteEnPose[], extra: Pieza[] = []): THREE.BufferGeometry {
  const lugares: number[] = [];
  const normales: number[] = [];
  const colores: number[] = [];
  const punto = new THREE.Vector3();
  const sumar = (geometria: THREE.BufferGeometry, matriz: THREE.Matrix4, tinte: THREE.Color) => {
    const { position, normal, color } = geometria.attributes;
    const paraNormales = new THREE.Matrix3().getNormalMatrix(matriz);
    for (let i = 0; i < position.count; i++) {
      punto.fromBufferAttribute(position, i).applyMatrix4(matriz);
      lugares.push(punto.x, punto.y, punto.z);
      punto.fromBufferAttribute(normal, i).applyMatrix3(paraNormales).normalize();
      normales.push(punto.x, punto.y, punto.z);
      colores.push(color.getX(i) * tinte.r, color.getY(i) * tinte.g, color.getZ(i) * tinte.b);
    }

    geometria.dispose();
  };

  for (const { parte: q, color: c = '#ffffff', lugar: p = CERO, giro: r = CERO, escala: s = 1 } of partes) {
    const matriz = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)
    );
    sumar(PARTES[q](), matriz, new THREE.Color(c));
  }

  if (extra.length) {
    sumar(fundir(extra, true), new THREE.Matrix4(), new THREE.Color('#ffffff'));
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(lugares, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  return g;
}
