/* Las cajas "?" que dan poderes, con cuatro chispas que les dan vueltas */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { CLASES } from '../../configuracion/poderes';
import { matBurbuja } from '../bahia/burbuja';
import { gCubo, gSignoGel, matCubo } from '../bahia/cajaPoder';
import { matGel } from '../bahia/materiales';
import { matColor } from '../comun/colores';
import { gCaja, gCajaDeLejos } from './modeloCaja';
import type { Lugar } from './repartir';
import { deTodos, Serie } from './repetidos';

/** Una chispa por familia de poderes */
const CHISPAS = [CLASES.personal.color, CLASES.dirigido.color, CLASES.grupal.color, CLASES.entorno.color];

/** Desde qué distancia de la cámara se dibujan con el modelo simple */
const LEJOS = 15;

export class Cajas {
  private cajas: Serie<V3>;
  /** las que están lejos, con un modelo más simple. Las de la bahía no tienen */
  private lejanas: Serie<V3> | null = null;
  private chispas: THREE.InstancedMesh;
  /** tamaño de cada una: 0 recién usada, 1 lista */
  private tamano: number[];
  private ayuda = new THREE.Object3D();

  constructor(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
    const aero = !!tema.aero;
    const todas = deTodos(lugares, mundo => mundo.bloques);
    if (aero) {
      this.cajas = new Serie(gSignoGel('#ea975b'), matGel(), todas, padre);
    } else {
      const material = matColor({ roughness: 0.3 });
      this.cajas = new Serie(gCaja(), material, todas, padre);
      this.lejanas = new Serie(gCajaDeLejos(), material, todas, padre);
    }

    const cuantas = this.cajas.lista.length;
    this.tamano = this.cajas.lista.map(() => 1);
    if (aero) {
      // el "?" va adentro de un cubo de vidrio
      const vidrio = new THREE.InstancedMesh(gCubo(), matCubo(), Math.max(1, cuantas));
      vidrio.instanceMatrix = this.cajas.malla.instanceMatrix;
      vidrio.count = cuantas;
      vidrio.frustumCulled = false;
      vidrio.renderOrder = 3;
      padre.add(vidrio);
    }

    this.chispas = new THREE.InstancedMesh(
      aero ? new THREE.SphereGeometry(0.062, 14, 10) : new RoundedBoxGeometry(0.085, 0.085, 0.085, 1, 0.018),
      aero ? matBurbuja('#ffffff', 0.25) : new THREE.MeshStandardMaterial({ roughness: 0.3 }),
      Math.max(1, cuantas * CHISPAS.length)
    );
    this.chispas.count = cuantas * CHISPAS.length;
    this.chispas.frustumCulled = false;
    const color = new THREE.Color();
    for (let i = 0; i < this.chispas.count; i++) {
      this.chispas.setColorAt(i, color.set(CHISPAS[i % CHISPAS.length]));
    }

    padre.add(this.chispas);
  }

  /** ojo: dónde está la cámara. usada: ¿esa caja ya se abrió y todavía no volvió? */
  actualizar(dt: number, reloj: number, ojo: V3, usada: (hoyo: number, indice: number) => boolean) {
    let cerca = 0;
    let lejos = 0;
    this.cajas.lista.forEach(({ hoyo, indice, dato: d, origen }, i) => {
      const falta = usada(hoyo, indice);
      this.tamano[i] += ((falta ? 0 : 1) - this.tamano[i]) * Math.min(1, dt * (falta ? 18 : 5));
      const tamano = this.tamano[i];
      const visible = Math.max(0.001, tamano);
      const centro = { x: d.x + origen.x, y: d.y + origen.y + 0.56, z: d.z + origen.z };
      const deLejos =
        this.lejanas && Math.hypot(centro.x - ojo.x, centro.y - ojo.y, centro.z - ojo.z) > LEJOS;
      const serie = deLejos ? this.lejanas! : this.cajas;
      serie.poner(deLejos ? lejos++ : cerca++, objeto => {
        objeto.position.set(centro.x, centro.y + Math.sin(reloj * 2 + i * 1.3) * 0.07, centro.z);
        objeto.rotation.set(Math.sin(reloj * 0.9 + i) * 0.12, reloj * 0.8 + i + (1 - tamano) * 6, 0);
        objeto.scale.setScalar(visible);
      });
      for (let n = 0; n < CHISPAS.length; n++) {
        this.ponerChispa(i, n, centro, reloj, visible);
      }
    });
    this.cajas.malla.count = cerca;
    if (this.lejanas) {
      this.lejanas.malla.count = lejos;
    }

    this.chispas.instanceMatrix.needsUpdate = true;
  }

  private ponerChispa(caja: number, n: number, centro: V3, reloj: number, tamano: number) {
    const objeto = this.ayuda;
    const vuelta = reloj * -1.5 + caja + (n * TAU) / 4;
    objeto.position.set(
      centro.x + Math.cos(vuelta) * 0.56,
      centro.y + Math.sin(reloj * 2.3 + n * 1.7 + caja) * 0.2,
      centro.z + Math.sin(vuelta) * 0.56
    );
    objeto.rotation.set(reloj * 1.7 + n, vuelta, 0);
    objeto.scale.setScalar(tamano);
    objeto.updateMatrix();
    this.chispas.setMatrixAt(caja * CHISPAS.length + n, objeto.matrix);
  }
}
