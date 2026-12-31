/* La bandera de un hoyo que se defiende: como la del golf, pero del color de su dueño y sin número */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { corte, gPalo } from '../cancha/banderas';
import { matColor } from '../comun/colores';
import { cilindro, fundir } from '../comun/piezas';

const GROSOR = 0.07;

const gTela = (color: string) =>
  fundir([
    { forma: new THREE.ExtrudeGeometry(corte(false), { depth: GROSOR, bevelEnabled: false }), color },
    // un círculo blanco que asoma de los dos lados
    {
      forma: cilindro(0.27, 0.27, GROSOR + 0.02, 24).rotateX(Math.PI / 2),
      color: '#ffffff',
      lugar: [0.5, 0.48, GROSOR / 2]
    }
  ]);

export class Bandera3D {
  readonly raiz = new THREE.Group();

  constructor(
    color: string,
    private copa: V3
  ) {
    const material = matColor({ roughness: 0.5 });
    const tela = new THREE.Mesh(gTela(color), material);
    tela.position.set(0.05, 2.16, -GROSOR / 2);
    const palo = new THREE.Mesh(gPalo(color), material);
    palo.castShadow = tela.castShadow = true;
    this.raiz.add(palo, tela);
    this.raiz.position.set(copa.x, copa.y, copa.z);
  }

  /** ojo: dónde está la cámara; la tela siempre se ve de frente */
  actualizar(reloj: number, ojo: V3, enJuego: boolean) {
    const { raiz, copa } = this;
    raiz.visible = enJuego;
    raiz.rotation.y = Math.atan2(ojo.x - copa.x, ojo.z - copa.z) + Math.sin(reloj * 1.7 + copa.x) * 0.16;
  }
}
