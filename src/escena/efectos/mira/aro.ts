/* El aro del piso: dos vueltas de baldositas blancas alrededor de la pelota, que se van tiñendo con cada punta */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../../comun/numeros';
import { alturaCerca, type Cuadro } from './cuadro';
import { PUNTAS } from './fuerza';

const { sin, cos, round, PI } = Math;
const POR_VUELTA = 26;
const VUELTAS = 2;

export class Aro {
  readonly malla = new THREE.InstancedMesh(
    new RoundedBoxGeometry(0.17, 0.04, 0.1, 2, 0.015),
    new THREE.MeshBasicMaterial(),
    POR_VUELTA * VUELTAS
  );
  private ayuda = new THREE.Object3D();
  private color = new THREE.Color();

  constructor() {
    this.malla.frustumCulled = false;
  }

  actualizar(cuadro: Cuadro) {
    const { p: punto, radio, t, tira, enteras, color } = cuadro;
    const { ayuda, malla } = this;
    const tenidas = tira ? round((enteras / PUNTAS) * POR_VUELTA) : 0;
    for (let vuelta = 0; vuelta < VUELTAS; vuelta++) {
      const lejos = radio + 0.74 + vuelta * 0.13;
      for (let i = 0; i < POR_VUELTA; i++) {
        const angulo = ((i + vuelta * 0.5) / POR_VUELTA) * TAU + t * 0.22;
        const x = punto.x + cos(angulo) * lejos;
        const z = punto.z - sin(angulo) * lejos;
        const tenida = i < tenidas;
        // la vuelta de afuera titila
        const seVe = vuelta === 0 || sin(i * 2.4 + t * 2.2) > 0.15;
        ayuda.position.set(x, alturaCerca(cuadro, x, z) + 0.03 + (tenida ? 0.015 : 0), z);
        ayuda.rotation.set(0, angulo + PI / 2, 0);
        ayuda.scale.setScalar(seVe ? 1 - vuelta * 0.28 : 1e-4);
        ayuda.updateMatrix();
        const cual = vuelta * POR_VUELTA + i;
        malla.setMatrixAt(cual, ayuda.matrix);
        if (tenida) {
          this.color.copy(color).multiplyScalar(1.1);
        } else {
          this.color.setScalar(vuelta ? 0.7 : 0.98);
        }

        malla.setColorAt(cual, this.color);
      }
    }

    malla.instanceMatrix.needsUpdate = true;
    malla.instanceColor!.needsUpdate = true;
  }
}
