/* Un globo que es una pelota de golf, con alguien saludando en la canasta */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { Tema } from '../../configuracion/colores/tema';
import { matColor } from '../comun/colores';
import { caja, cilindro, fundir, type Pieza } from '../comun/piezas';
import { normalesGolf } from '../pelotas/hoyuelos';
import type { Anillo, Pila } from './tipos';

const { sin, cos, PI } = Math;
const GAJOS = 8;

/** La tela, con gajos de los colores de la cancha */
function tela(tema: Tema): THREE.Mesh {
  const esfera = new THREE.SphereGeometry(2.3, 48, 32);
  const { count } = esfera.attributes.position;
  const colores = new Float32Array(count * 3);
  const [primero, segundo, tercero] = tema.bicho;
  const gajos = [primero, '#ffffff', segundo === '#ffffff' ? tercero : segundo, '#ffffff'];
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const gajo = Math.floor(esfera.attributes.uv.getX(i) * (GAJOS - 0.001));
    color.set(gajos[gajo % gajos.length]).toArray(colores, i * 3);
  }

  esfera.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.36,
    clearcoat: 0.4,
    normalMap: normalesGolf(),
    normalScale: new THREE.Vector2(1.2, 1.2)
  });
  const malla = new THREE.Mesh(esfera, material);
  malla.position.y = 4.6;
  malla.scale.set(1, 1.08, 1);
  malla.castShadow = true;
  return malla;
}

/** Un costado de la canasta: el tejido en damero, una soga y el borde */
function costado(i: number): Pieza[] {
  const angulo = (i * TAU) / 4;
  const x = cos(angulo);
  const z = sin(angulo);
  const piezas: Pieza[] = [];
  for (let u = 0; u < 4; u++) {
    for (let v = 0; v < 2; v++) {
      piezas.push({
        forma: caja(0.1, 0.27, 0.36),
        color: (u + v + i) % 2 ? '#d69a5c' : '#c07f45',
        lugar: [x * 0.72 - z * (u - 1.5) * 0.37, 0.18 + v * 0.28, z * 0.72 + x * (u - 1.5) * 0.37],
        giro: [0, -angulo, 0]
      });
    }
  }

  piezas.push(
    {
      forma: cilindro(0.05, 0.05, 1.56, 6),
      color: '#ffffff',
      lugar: [x * 0.72 - z * 0.74, 0.72, z * 0.72 + x * 0.74],
      giro: [0, 0, 0],
      escala: [1, 0.9, 1]
    },
    {
      forma: caja(0.16, 0.1, 1.62),
      color: '#fff1da',
      lugar: [x * 0.72, 0.64, z * 0.72],
      giro: [0, -angulo, 0]
    }
  );
  return piezas;
}

function canasta(tema: Tema): THREE.Mesh {
  const piezas: Pieza[] = [
    {
      forma: new THREE.CylinderGeometry(1.02, 0.62, 0.5, 24, 1, true),
      color: tema.mecanismos[0],
      lugar: [0, 2.24, 0]
    },
    {
      forma: new THREE.TorusGeometry(0.62, 0.06, 6, 24),
      color: '#ffffff',
      lugar: [0, 2, 0],
      giro: [PI / 2, 0, 0]
    },
    { forma: caja(1.5, 0.1, 1.5), color: '#7a4a2a', lugar: [0, 0.02, 0] },
    { forma: cilindro(0.13, 0.16, 0.22, 10), color: '#d8dbe6', lugar: [0, 1.98, 0] },
    ...[0, 1, 2, 3].flatMap(costado)
  ];
  const malla = new THREE.Mesh(fundir(piezas, true), matColor({ roughness: 0.5 }));
  malla.castShadow = true;
  return malla;
}

export class Globo {
  raiz = new THREE.Group();
  private angulo: number;

  constructor(
    tema: Tema,
    private semilla: number,
    /** quien va en la canasta */
    readonly pasajero: Pila,
    private anillo: Anillo
  ) {
    this.angulo = semilla * 1.7;
    this.raiz.add(tela(tema), canasta(tema));
  }

  /** `baja`: cuánto se corre todo lo que vuela para no tapar la cancha */
  navegar(dt: number, reloj: number, baja: number) {
    const { c: centro, rx, rz } = this.anillo;
    const t = reloj + this.semilla;
    this.angulo -= dt * 0.03;
    const x = centro.x + cos(this.angulo) * rx * 1.2;
    const y = 5.2 + sin(t * 0.35) * 1.3 + baja;
    const z = centro.z + sin(this.angulo) * rz * 1.2;
    this.raiz.position.set(x, y, z);
    this.raiz.rotation.set(sin(t * 0.6) * 0.04, t * 0.1, sin(t * 0.5) * 0.05);
    this.pasajero.x = x;
    this.pasajero.y = y + 0.08;
    this.pasajero.z = z;
  }
}
