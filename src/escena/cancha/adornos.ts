/* Los adornos ya ubicados en la cancha: casas, árboles, juguetes. Algunos se mueven */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { ADORNOS, geoAdorno, geoHojas } from '../adornos/adornos';
import { matHojas, matSinContorno, matSombraDeHojas } from '../anime/matHojas';
import { matPez, nadar } from '../anime/peces';
import { matColor } from '../comun/colores';

/** Un adorno y dónde va */
export interface Puesto extends V3 {
  id: string;
  variante: number;
  giro: number;
  escala: [number, number, number];
}

/** Un dibujo por cada adorno distinto, repetido donde haga falta */
export class AdornosPuestos {
  private vivos: { malla: THREE.InstancedMesh; lista: Puesto[]; anima: string }[] = [];
  private ayuda = new THREE.Object3D();

  constructor(lista: Puesto[], padre: THREE.Group) {
    const iguales = new Map<string, Puesto[]>();
    for (const puesto of lista) {
      const clave = `${puesto.id}:${puesto.variante % ADORNOS[puesto.id].variantes}`;
      iguales.set(clave, [...(iguales.get(clave) ?? []), puesto]);
    }

    for (const grupo of iguales.values()) {
      this.ponerGrupo(grupo, padre);
    }
  }

  private ponerGrupo(lista: Puesto[], padre: THREE.Group) {
    const { id, variante } = lista[0];
    const { plano, anima } = ADORNOS[id];
    const macizo = geoAdorno(id, variante);
    const hojas = geoHojas(id, variante);
    if (hojas) {
      // las plantas son parte del fondo: ni el tronco lleva contorno
      const copas = this.repetir(hojas, matHojas(), lista);
      copas.customDepthMaterial = matSombraDeHojas();
      copas.receiveShadow = false;
      padre.add(copas);
      if (macizo.attributes.position.count) {
        padre.add(this.repetir(macizo, matSinContorno(), lista));
      }

      return;
    }

    const sobreElPiso = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    const opciones = plano ? { roughness: 0.6, ...sobreElPiso } : { roughness: 0.5 };
    const material = anima === 'nada' ? matPez(opciones) : matColor(opciones);
    const malla = this.repetir(macizo, material, lista);
    malla.castShadow = !plano && anima !== 'vapor' && anima !== 'flota';
    padre.add(malla);
    if (anima) {
      this.vivos.push({ malla, lista, anima });
    }
  }

  /** El mismo modelo en todos esos lugares */
  private repetir(geometria: THREE.BufferGeometry, material: THREE.Material, lista: Puesto[]) {
    const malla = new THREE.InstancedMesh(geometria, material, lista.length);
    malla.frustumCulled = false;
    malla.castShadow = malla.receiveShadow = true;
    const objeto = this.ayuda;
    lista.forEach((puesto, i) => {
      objeto.position.set(puesto.x, puesto.y, puesto.z);
      objeto.rotation.set(0, puesto.giro, 0);
      objeto.scale.set(...puesto.escala);
      objeto.updateMatrix();
      malla.setMatrixAt(i, objeto.matrix);
    });
    return malla;
  }

  /** Vapor que sube, cosas que flotan, peces que nadan y ruedas que giran */
  actualizar(t: number) {
    const objeto = this.ayuda;
    for (const { malla, lista, anima } of this.vivos) {
      lista.forEach((puesto, i) => {
        objeto.position.set(puesto.x, puesto.y, puesto.z);
        objeto.rotation.set(0, puesto.giro, 0);
        let tamano = puesto.escala[0];
        if (anima === 'vapor') {
          const sube = (t * 0.16 + i * 0.37) % 1;
          objeto.position.y += sube * 5 * tamano;
          objeto.position.x += Math.sin(sube * 3 + i) * 0.7 * tamano;
          objeto.rotation.y += sube * 1.5;
          tamano *= Math.sin(Math.min(1, sube * 1.15) * Math.PI) * 1.15 + 0.001;
        } else if (anima === 'nada') {
          const lugar = nadar({ ...puesto, tamano }, t);
          objeto.position.set(lugar.x, puesto.y, lugar.z);
          objeto.rotation.y = lugar.giro;
        } else if (anima === 'flota') {
          objeto.position.y += Math.sin(t * 0.6 + i * 2) * 0.35;
          objeto.position.x += Math.sin(t * 0.11 + i * 1.7) * 1.2;
        } else {
          objeto.rotation.z = t * 0.25;
        }

        objeto.scale.setScalar(tamano);
        objeto.updateMatrix();
        malla.setMatrixAt(i, objeto.matrix);
      });
      malla.instanceMatrix.needsUpdate = true;
    }
  }
}
