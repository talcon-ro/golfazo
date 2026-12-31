/* Un mismo mecanismo repetido en todos los hoyos se dibuja de una sola vez: es lo que mantiene fluido el juego */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import type { Mundo } from '../../mundo/tipos';
import type { Lugar } from './repartir';

export interface Repetido<T> {
  /** en qué hoyo está, y cuál es entre los de su tipo */
  hoyo: number;
  indice: number;
  dato: T;
  /** dónde quedó ese hoyo en la cancha armada */
  origen: V3;
}

/** Junta de todos los hoyos los mecanismos de un tipo */
export const deTodos = <T>(lugares: Lugar[], cuales: (mundo: Mundo) => T[]): Repetido<T>[] =>
  lugares.flatMap(({ mundo, origen }, hoyo) =>
    cuales(mundo).map((dato, indice) => ({ hoyo, indice, dato, origen }))
  );

export class Serie<T> {
  malla: THREE.InstancedMesh;
  /** cuánto le queda a cada uno del golpe que recibió: de 1 a 0 */
  pulso: number[];
  private ayuda = new THREE.Object3D();

  constructor(
    geometria: THREE.BufferGeometry,
    material: THREE.Material,
    public lista: Repetido<T>[],
    padre: THREE.Group,
    sombra = true
  ) {
    this.malla = new THREE.InstancedMesh(geometria, material, Math.max(1, lista.length));
    this.malla.count = lista.length;
    this.malla.frustumCulled = false;
    this.malla.castShadow = sombra;
    this.malla.receiveShadow = true;
    this.pulso = lista.map(() => 0);
    padre.add(this.malla);
  }

  /** Ubica uno: la función recibe un objeto vacío y le pone posición, giro y tamaño */
  poner(i: number, ubicar: (objeto: THREE.Object3D) => void) {
    const o = this.ayuda;
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    ubicar(o);
    o.updateMatrix();
    this.malla.setMatrixAt(i, o.matrix);
    this.malla.instanceMatrix.needsUpdate = true;
  }

  golpear(hoyo: number, indice: number) {
    const i = this.lista.findIndex(x => x.hoyo === hoyo && x.indice === indice);
    if (i >= 0) {
      this.pulso[i] = 1;
    }
  }

  /** Va apagando los golpes recibidos */
  calmar(dt: number, velocidad = 3) {
    this.pulso.forEach((p, i) => {
      if (p > 0) {
        this.pulso[i] = Math.max(0, p - dt * velocidad);
      }
    });
  }
}
