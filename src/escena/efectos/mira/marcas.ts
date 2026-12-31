/* Las piezas que marcan el camino: puntas blancas, bolitas, sus sombras y el aro de donde cae el tiro */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../../comun/numeros';
import type { V3 } from '../../../comun/tipos';

const { sin, cos, atan2, hypot, PI } = Math;
/** Hasta tres miras a la vez */
const MIRAS = 3;
/** Puntas y sombras: van de a pares */
const MAX_PUNTAS = 96;
const MAX_BOLITAS = MIRAS * 40;
const POR_ARO = 14;
const INVISIBLE = 1e-4;

/** Triángulo macizo con la base hundida, acostado y mirando a +x */
function gPunta() {
  const forma = new THREE.Shape();
  forma.moveTo(-0.1, 0.23);
  forma.lineTo(0.14, 0);
  forma.lineTo(-0.1, -0.23);
  forma.lineTo(-0.055, 0);
  return new THREE.ExtrudeGeometry(forma, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.015,
    bevelSegments: 2
  }).rotateX(-PI / 2);
}

export class Marcas {
  private puntas = new THREE.InstancedMesh(gPunta(), new THREE.MeshBasicMaterial(), MAX_PUNTAS);
  private sombras = new THREE.InstancedMesh(
    gPunta().scale(1.5, 0.3, 1.3),
    new THREE.MeshBasicMaterial({ color: '#0b1430', transparent: true, opacity: 0.42, depthWrite: false }),
    MAX_PUNTAS
  );
  private aros = new THREE.InstancedMesh(
    new RoundedBoxGeometry(0.2, 0.05, 0.09, 2, 0.015),
    new THREE.MeshBasicMaterial(),
    MIRAS * POR_ARO
  );
  private bolitas = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.1, 14, 10),
    new THREE.MeshBasicMaterial(),
    MAX_BOLITAS
  );
  /** cuántas van en este cuadro */
  private van = { puntas: 0, bolitas: 0, aros: 0 };
  // para no crear objetos nuevos en cada cuadro
  private ayuda = new THREE.Object3D();
  private color = new THREE.Color();
  private matriz = new THREE.Matrix4();
  private tamano = new THREE.Vector3();
  private ejes = { x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3() };

  constructor(raiz: THREE.Object3D) {
    for (const malla of [this.sombras, this.puntas, this.aros, this.bolitas]) {
      malla.frustumCulled = false;
      raiz.add(malla);
    }

    this.sombras.renderOrder = 3;
  }

  empezar() {
    this.van = { puntas: 0, bolitas: 0, aros: 0 };
  }

  /** Una punta en p, mirando hacia d. `sombra`: a qué altura cae */
  punta(punto: V3, d: V3, tamano: number, luz: number, sombra: number) {
    const i = this.van.puntas;
    if (i >= MAX_PUNTAS) {
      return;
    }

    const { x, y, z } = this.ejes;
    x.set(d.x, d.y, d.z).normalize();
    z.set(-x.z, 0, x.x).normalize();
    y.crossVectors(z, x);
    this.matriz
      .makeBasis(x, y, z)
      .setPosition(punto.x, punto.y, punto.z)
      .scale(this.tamano.setScalar(tamano));
    this.puntas.setMatrixAt(i, this.matriz);
    this.puntas.setColorAt(i, this.color.setScalar(luz));
    const largo = hypot(d.x, d.z) || 1;
    this.ayuda.position.set(punto.x, sombra, punto.z);
    this.ayuda.rotation.set(0, atan2(-d.z / largo, d.x / largo), 0);
    this.ayuda.scale.setScalar(tamano);
    this.ayuda.updateMatrix();
    this.sombras.setMatrixAt(i, this.ayuda.matrix);
    this.van.puntas++;
  }

  /** Una bolita del arco, con su sombra redonda en el piso para leer la altura. Sin piso (NaN) no hay sombra */
  bolita(punto: V3, tamano: number, luz: number, piso: number) {
    if (this.van.bolitas >= MAX_BOLITAS) {
      return;
    }

    const { ayuda, van } = this;
    ayuda.position.set(punto.x, punto.y, punto.z);
    ayuda.rotation.set(0, 0, 0);
    ayuda.scale.setScalar(tamano);
    ayuda.updateMatrix();
    this.bolitas.setMatrixAt(van.bolitas, ayuda.matrix);
    this.bolitas.setColorAt(van.bolitas, this.color.setScalar(luz));
    van.bolitas++;
    if (piso < punto.y - 0.3 && van.puntas < MAX_PUNTAS) {
      // la sombra ocupa el lugar de una punta, que queda escondida
      this.puntas.setMatrixAt(van.puntas, this.matriz.makeScale(INVISIBLE, INVISIBLE, INVISIBLE));
      this.puntas.setColorAt(van.puntas, this.color);
      ayuda.position.y = piso + 0.02;
      ayuda.scale.set(tamano * 0.55, 1, tamano * 0.55);
      ayuda.updateMatrix();
      this.sombras.setMatrixAt(van.puntas, ayuda.matrix);
      van.puntas++;
    }
  }

  /** Un aro que gira en el piso, donde cae el tiro */
  aro(centro: V3, radio: number, giro: number, color: THREE.Color) {
    const { ayuda, van } = this;
    for (let i = 0; i < POR_ARO; i++) {
      const angulo = (i / POR_ARO) * TAU - giro;
      ayuda.position.set(centro.x + cos(angulo) * radio, centro.y, centro.z - sin(angulo) * radio);
      ayuda.rotation.set(0, angulo + PI / 2, 0);
      ayuda.scale.setScalar(1);
      ayuda.updateMatrix();
      this.aros.setMatrixAt(van.aros, ayuda.matrix);
      this.aros.setColorAt(van.aros, color);
      van.aros++;
    }
  }

  terminar() {
    const { van } = this;
    mostrar(this.puntas, van.puntas);
    mostrar(this.sombras, van.puntas);
    mostrar(this.bolitas, van.bolitas);
    mostrar(this.aros, van.aros);
  }
}

function mostrar(malla: THREE.InstancedMesh, cuantas: number) {
  malla.count = cuantas;
  if (cuantas) {
    malla.instanceMatrix.needsUpdate = true;
    if (malla.instanceColor) {
      malla.instanceColor.needsUpdate = true;
    }
  }
}
