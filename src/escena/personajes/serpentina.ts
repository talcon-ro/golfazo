/* La Serpentina: tira de faroles de papel que vuela haciendo rulos, con bonete, aletas de abanico y un espantasuegras que se desenrolla */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { matColor } from '../comun/colores';
import { soltar } from '../comun/soltar';
import { gAleta, gBorla, gCabeza, gCara, gFarol, gLengua, gMono } from './modeloSerpentina';
import type { Anillo } from './tipos';

const { sin, cos, max, min, PI } = Math;
const FAROLES = 15;
/** Distancia de la cabeza al primer farol, y de cada farol al siguiente */
const CUELLO = 2.1;
const ENTRE_FAROLES = 1.62;
const VELOCIDAD = 6.5;

export class Serpentina {
  readonly raiz = new THREE.Group();
  /** segundos de arcoíris que le quedan */
  arcoiris = 0;
  private cuerpo: THREE.InstancedMesh;
  private aletas: THREE.InstancedMesh;
  private borlas: THREE.InstancedMesh;
  private mono: THREE.Mesh;
  private cabeza = new THREE.Group();
  private lengua: THREE.Mesh;
  /** cuánto voló */
  private camino = 0;
  private prisa = 1;
  // para no crear objetos nuevos en cada cuadro
  private color = new THREE.Color();
  private lugar = new THREE.Matrix4();
  private marco = new THREE.Matrix4();
  private otra = new THREE.Matrix4();
  private giro = new THREE.Matrix4();
  private punto = new THREE.Vector3();
  private aux = new THREE.Vector3();
  private ejes = { x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3() };

  constructor(
    private anillo: Anillo,
    private colores: [string, string, string]
  ) {
    const [color, otro, acento] = colores;
    const material = matColor({ roughness: 0.4 });
    const repetida = (geometria: THREE.BufferGeometry) => {
      const malla = new THREE.InstancedMesh(geometria, material, FAROLES);
      malla.frustumCulled = false;
      return malla;
    };

    this.cuerpo = repetida(gFarol('#ffffff', '#d8d8e4'));
    this.aletas = repetida(gAleta(acento, '#ffffff'));
    this.borlas = repetida(gBorla(acento === '#ffffff' ? color : acento));
    this.pintar(i => this.color.set(i % 2 ? otro : color));
    this.lengua = new THREE.Mesh(gLengua(acento), material);
    this.lengua.position.set(1.3, -0.42, 0);
    this.mono = new THREE.Mesh(gMono(acento), material);
    this.mono.matrixAutoUpdate = false;
    this.cabeza.add(
      new THREE.Mesh(gCabeza(color, otro, acento), material),
      new THREE.Mesh(gCara(acento), material),
      this.lengua
    );
    this.raiz.add(this.cuerpo, this.aletas, this.borlas, this.mono, this.cabeza);
  }

  /** Va más rápido por un ratito */
  apurar(prisa = 4) {
    this.prisa = prisa;
  }

  /** Posiciones de la cabeza y algunos faroles, para poder tocarla */
  get puntos(): V3[] {
    return [0, 4, 8, 12].map(i => {
      const p = this.enElCamino(i ? this.camino - (CUELLO + i * ENTRE_FAROLES) : this.camino, this.aux);
      return { x: p.x, y: p.y + this.raiz.position.y, z: p.z };
    });
  }

  actualizar(dt: number, t: number) {
    if (this.arcoiris > 0) {
      this.pintarArcoiris(dt, t);
    }

    this.prisa += (1 - this.prisa) * min(1, dt * 0.8);
    this.camino += dt * VELOCIDAD * this.prisa;
    for (let i = 0; i < FAROLES; i++) {
      this.ponerFarol(i, t);
    }

    for (const malla of [this.cuerpo, this.aletas, this.borlas]) {
      malla.instanceMatrix.needsUpdate = true;
    }

    this.enmarcar(this.camino, sin(t * 2) * 0.15);
    this.marco.decompose(this.cabeza.position, this.cabeza.quaternion, this.cabeza.scale);
    this.lengua.scale.set(0.35 + max(0, sin(t * 1.4)) ** 3 * 2.8, 1, 1);
  }

  private pintar(colorDe: (i: number) => THREE.Color) {
    for (let i = 0; i < FAROLES; i++) {
      this.cuerpo.setColorAt(i, colorDe(i));
    }

    this.cuerpo.instanceColor!.needsUpdate = true;
  }

  private pintarArcoiris(dt: number, t: number) {
    this.arcoiris -= dt;
    this.prisa = max(this.prisa, 3.2);
    const sigue = this.arcoiris > 0;
    this.pintar(i =>
      sigue ? this.color.setHSL((i / FAROLES + t * 0.7) % 1, 0.95, 0.55) : this.color.set(this.colores[i % 2])
    );
  }

  /** Un farol con su borla y sus aletas; el último lleva el moño */
  private ponerFarol(i: number, t: number) {
    const { lugar, marco, otra, giro, aux } = this;
    const tamano = 1 - (i / FAROLES) * 0.62;
    this.enmarcar(this.camino - CUELLO - i * ENTRE_FAROLES, sin(t * 2 - i * 0.5) * 0.22);
    lugar.copy(marco).scale(aux.setScalar(tamano));
    this.cuerpo.setMatrixAt(i, lugar);
    giro.makeRotationZ(sin(t * 3.2 - i * 0.6) * 0.35);
    this.borlas.setMatrixAt(i, otra.makeTranslation(0, -0.98, 0).multiply(giro).premultiply(lugar));
    if (i === FAROLES - 1) {
      this.mono.matrix
        .copy(lugar)
        .multiply(otra.makeRotationY(sin(t * 4) * 0.3).setPosition(-0.95, 0, 0))
        .scale(aux.setScalar(1.7));
    }

    // una aleta para cada lado, que aletea en su momento
    const aleteo = sin(t * 5 - i * 0.7) * 0.55;
    marco.multiply(giro.makeRotationX(i % 2 ? -aleteo : PI + aleteo));
    this.aletas.setMatrixAt(i, lugar.copy(marco).scale(aux.setScalar(tamano * 0.8)));
  }

  /** Punto del recorrido a esa distancia: una vuelta a la cancha con rulos */
  private enElCamino(distancia: number, destino: THREE.Vector3) {
    const { c: centro, rx, rz } = this.anillo;
    const a = distancia / max(rx, rz);
    const rulo = sin(a * 5) * 3.6;
    return destino.set(
      centro.x + cos(a) * (rx + rulo),
      centro.y + 10 + cos(a * 5) * 3.6 + sin(a * 2) * 3,
      centro.z + sin(a) * (rz + rulo)
    );
  }

  /** Deja en `marco` la matriz de lo que va en ese punto, mirando hacia adelante y ladeado */
  private enmarcar(distancia: number, ladeo: number) {
    const { x, y, z } = this.ejes;
    this.enElCamino(distancia, this.punto);
    x.copy(this.enElCamino(distancia + 0.3, this.aux))
      .sub(this.punto)
      .normalize();
    z.set(-x.z, 0, x.x).normalize();
    y.crossVectors(z, x).normalize();
    z.crossVectors(x, y);
    const c = cos(ladeo);
    const s = sin(ladeo);
    this.aux.copy(y);
    y.multiplyScalar(c).addScaledVector(z, s);
    z.multiplyScalar(c).addScaledVector(this.aux, -s);
    this.marco.makeBasis(x, y, z).setPosition(this.punto);
  }

  soltar() {
    soltar(this.raiz);
  }
}
