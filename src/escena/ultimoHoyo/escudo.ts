/* El escudo que rodea a la copa: una pared baja de vidrio de color, con el hueco por donde se puede entrar */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TAU } from '../../comun/numeros';
import { ALTO_ESCUDO, anguloDelHueco, type Escudo } from '../../fisica/defensas';

/** Se rehace la forma solo si el hueco cambió más que esto, en radianes */
const CAMBIO = 0.03;

/** El medio del hueco queda mirando a +x. Una pared de adentro, una de afuera y la tapa */
function forma({ radio, grosor, hueco }: Escudo): THREE.BufferGeometry {
  const largo = TAU - 2 * hueco;
  const pared = (r: number) =>
    new THREE.CylinderGeometry(r, r, ALTO_ESCUDO, 56, 1, true, hueco + Math.PI / 2, largo).translate(
      0,
      ALTO_ESCUDO / 2,
      0
    );
  const tapa = new THREE.RingGeometry(radio - grosor, radio + grosor, 56, 1, hueco, largo)
    .rotateX(-Math.PI / 2)
    .translate(0, ALTO_ESCUDO, 0);
  return mergeGeometries([pared(radio + grosor), pared(radio - grosor), tapa]);
}

export class Escudo3D {
  readonly raiz: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private hueco = -1;

  constructor(color: string) {
    this.raiz = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.7,
        roughness: 0.4,
        side: THREE.DoubleSide
      })
    );
  }

  actualizar(escudo: Escudo, reloj: number) {
    const { raiz } = this;
    raiz.visible = escudo.hueco < Math.PI - CAMBIO;
    if (!raiz.visible) {
      return;
    }

    if (Math.abs(escudo.hueco - this.hueco) > CAMBIO) {
      this.hueco = escudo.hueco;
      raiz.geometry.dispose();
      raiz.geometry = forma(escudo);
    }

    raiz.position.set(escudo.x, escudo.y, escudo.z);
    raiz.rotation.y = anguloDelHueco(escudo, reloj);
  }
}
