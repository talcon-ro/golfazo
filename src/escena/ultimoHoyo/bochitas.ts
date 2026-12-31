/* Las bochitas: pelotitas con ojos que van a los saltitos por su camino. Las de cada jugador son de su color */

import * as THREE from 'three';
import { radioDeBochita } from '../../ultimoHoyo/bochitas';
import type { Bochita } from '../../ultimoHoyo/tipos';
import { matColor } from '../comun/colores';
import { aLosLados, bola, cono, fundir } from '../comun/piezas';

/** Más de estas no se dibujan: nunca hay tantas a la vez */
const MAXIMO = 90;
const TINTA = '#1d1538';

/** Miran hacia +x, para una pelotita de radio 1 */
const gOjos = () =>
  fundir(
    aLosLados(lado => [
      { forma: bola(0.36, 2), color: '#ffffff', lugar: [0.72, 0.42, lado * 0.42] },
      { forma: bola(0.19, 1), color: TINTA, lugar: [1, 0.44, lado * 0.42] }
    ])
  );
/** Solo lo llevan las grandes, que aguantan dos golpes */
const gCasco = () =>
  fundir([
    { forma: new THREE.SphereGeometry(1.06, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.34), color: '#eef0f7' },
    { forma: cono(0.24, 0.6, 8), color: '#e8bd55', lugar: [0, 1.3, 0] }
  ]);

export class Bochitas3D {
  readonly raiz = new THREE.Group();
  private cuerpos = new THREE.InstancedMesh(
    bola(1, 3),
    new THREE.MeshStandardMaterial({ roughness: 0.6 }),
    MAXIMO
  );
  private ojos = new THREE.InstancedMesh(gOjos(), matColor(), MAXIMO);
  private cascos = new THREE.InstancedMesh(gCasco(), matColor(), MAXIMO);
  private ayuda = new THREE.Object3D();
  private colores: THREE.Color[];
  /** hacia dónde mira cada una */
  private rumbos = new Map<number, number>();

  constructor(colores: string[]) {
    this.colores = colores.map(color => new THREE.Color(color));
    for (const malla of [this.cuerpos, this.ojos, this.cascos]) {
      malla.frustumCulled = false;
      malla.castShadow = malla !== this.ojos;
      malla.count = 0;
      this.raiz.add(malla);
    }
  }

  actualizar(bochitas: Bochita[], reloj: number) {
    const { ayuda, cuerpos, ojos, cascos } = this;
    const aLaVista = bochitas.slice(0, MAXIMO);
    let grandes = 0;
    aLaVista.forEach((bochita, i) => {
      const radio = radioDeBochita(bochita);
      const { p, pelea, pega, id } = bochita;
      // las que pelean o le pegan al guardián se sacuden en el lugar; las demás van a los saltitos
      const ocupada = pelea > 0 || pega !== null;
      const salto = Math.abs(Math.sin(reloj * (ocupada ? 13 : 8) + id * 1.7)) * (ocupada ? 0.05 : 0.11);
      ayuda.position.set(p.x, p.y + radio + salto, p.z);
      ayuda.rotation.set(0, this.rumboDe(bochita), 0);
      ayuda.scale.setScalar(radio);
      ayuda.updateMatrix();
      cuerpos.setMatrixAt(i, ayuda.matrix);
      cuerpos.setColorAt(i, this.colores[bochita.de]);
      ojos.setMatrixAt(i, ayuda.matrix);
      if (bochita.grande) {
        cascos.setMatrixAt(grandes++, ayuda.matrix);
      }
    });
    cuerpos.count = ojos.count = aLaVista.length;
    cascos.count = grandes;
    for (const malla of [cuerpos, ojos, cascos]) {
      malla.instanceMatrix.needsUpdate = true;
    }

    if (cuerpos.instanceColor) {
      cuerpos.instanceColor.needsUpdate = true;
    }

    this.olvidar(aLaVista);
  }

  private rumboDe({ id, p, camino, tramo }: Bochita): number {
    const hacia = camino[tramo];
    const meta = Math.atan2(-(hacia.z - p.z), hacia.x - p.x);
    const ahora = this.rumbos.get(id) ?? meta;
    const falta = Math.atan2(Math.sin(meta - ahora), Math.cos(meta - ahora));
    const rumbo = ahora + falta * 0.15;
    this.rumbos.set(id, rumbo);
    return rumbo;
  }

  private olvidar(quedan: Bochita[]) {
    if (this.rumbos.size > quedan.length + 40) {
      const siguen = new Set(quedan.map(({ id }) => id));
      for (const id of this.rumbos.keys()) {
        if (!siguen.has(id)) {
          this.rumbos.delete(id);
        }
      }
    }
  }
}
