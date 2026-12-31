/* Los pisos fantasma de la cancha: no se ven, salvo donde anda una pelota. Recuerda por dónde pasó cada una un ratito */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { HUELLAS, matFantasma, type DatosFantasma } from '../materiales/fantasma';

/** Cada cuántos metros deja una huella la pelota que rueda */
const PASO = 0.8;
/** Segundos que tarda en borrarse una huella */
const DURA = 1.8;

/** La huella que acompaña a una pelota, y dónde empezó a seguirla */
interface Acompana {
  huella: THREE.Vector3;
  x: number;
  z: number;
}

export class PisoFantasma {
  private readonly datos: DatosFantasma;
  /** una por pelota */
  private acompanan: Acompana[] = [];

  /** aLaVista: para editar un mapa hay que verlo entero */
  constructor(geometria: THREE.BufferGeometry, aLaVista: boolean, padre: THREE.Object3D) {
    this.datos = {
      uHuellas: { value: Array.from({ length: HUELLAS }, () => new THREE.Vector3()) },
      uALaVista: { value: aLaVista ? 1 : 0 }
    };
    const malla = new THREE.Mesh(geometria, matFantasma(this.datos));
    malla.receiveShadow = true;
    padre.add(malla);
  }

  /** pelotas: dónde se ve cada una, en el hoyo que se juega. origen: dónde quedó ese hoyo en la cancha armada */
  actualizar(dt: number, pelotas: V3[], origen: V3) {
    for (const huella of this.datos.uHuellas.value) {
      huella.z = Math.max(0, huella.z - dt / DURA);
    }

    pelotas.forEach((pelota, i) => {
      const x = pelota.x + origen.x;
      const z = pelota.z + origen.z;
      const suya = this.acompanan[i];
      if (!suya || Math.hypot(suya.x - x, suya.z - z) > PASO) {
        // la que venía con ella queda atrás, borrándose
        this.acompanan[i] = { huella: this.laMasBorrada(), x, z };
      }

      this.acompanan[i].huella.set(x, z, 1);
    });
  }

  private laMasBorrada() {
    return this.datos.uHuellas.value.reduce((menor, huella) => (huella.z < menor.z ? huella : menor));
  }
}
