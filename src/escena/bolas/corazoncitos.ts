/* Los corazones que giran alrededor de una pelota con Unlovaball */

import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { FISICA } from '../../configuracion/fisica';
import { gCorazon } from '../efectos/corazon';

const POR_VUELTA = 34;
const JUGADORES = 8;

/** Hasta dónde llega el rechazo de Unlovaball: corazoncitos acostados que giran, solo donde hay piso */
export class Corazoncitos {
  readonly malla = new THREE.InstancedMesh(
    gCorazon().rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial(),
    JUGADORES * POR_VUELTA
  );
  private uno = new THREE.Object3D();
  private color = new THREE.Color();

  constructor() {
    this.malla.frustumCulled = false;
    this.malla.count = 0;
  }

  /** altura: la del piso en un punto; NaN si no hay */
  poner(centros: V3[], altura: (x: number, z: number) => number, reloj: number) {
    let n = 0;
    for (const centro of centros) {
      for (let i = 0; i < POR_VUELTA; i++) {
        const angulo = (i / POR_VUELTA) * TAU + reloj * 0.5;
        const radio = FISICA.RADIO_RECHAZO * (0.97 + Math.sin(reloj * 4) * 0.03);
        const x = centro.x + Math.cos(angulo) * radio;
        const z = centro.z - Math.sin(angulo) * radio;
        const y = altura(x, z);
        if (!Number.isNaN(y)) {
          this.uno.position.set(x, y + 0.06, z);
          this.uno.rotation.set(0, angulo - Math.PI / 2, 0);
          this.uno.scale.setScalar(i % 2 ? 0.3 : 0.42);
          this.uno.updateMatrix();
          this.malla.setMatrixAt(n, this.uno.matrix);
          this.malla.setColorAt(n++, this.color.set(i % 2 ? '#e384aa' : '#d46b75'));
        }
      }
    }

    this.malla.count = n;
    if (n) {
      this.malla.instanceMatrix.needsUpdate = true;
      this.malla.instanceColor!.needsUpdate = true;
    }
  }
}
