/* Lo que lleva puesto cada personaje sobre la pelota: Don Bocha, una boina y sus bigotes; Chispa, un rayo de vincha. La
   pelota rueda abajo y el disfraz queda derecho, mirando para donde va. También la burbuja de quien está protegido */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import type { IdPersonaje } from '../../configuracion/personajes';
import { matColor } from '../comun/colores';
import { aLosLados, bola, caja, cilindro, fundir, type Pieza } from '../comun/piezas';

const TINTA = '#2a2440';

/** Miran a +x, para una pelota de radio 1 */
const PIEZAS: Record<IdPersonaje, () => Pieza[]> = {
  bocha: () => [
    // la boina, caída para un costado
    { forma: bola(0.95, 3), color: '#5b4a3c', lugar: [-0.12, 0.92, 0.1], escala: [1.08, 0.34, 1.12] },
    { forma: cilindro(0.72, 0.78, 0.16, 20), color: '#47392e', lugar: [0, 0.76, 0] },
    { forma: cilindro(0.06, 0.06, 0.18, 6), color: '#47392e', lugar: [-0.12, 1.28, 0.1] },
    ...aLosLados(lado => [
      {
        forma: bola(0.24, 2),
        color: '#ffffff',
        lugar: [0.88, 0.32, lado * 0.32] as [number, number, number]
      },
      { forma: bola(0.12, 1), color: TINTA, lugar: [1.07, 0.32, lado * 0.31] as [number, number, number] },
      {
        forma: bola(0.34, 2),
        color: '#4a3b30',
        lugar: [1, -0.12, lado * 0.3] as [number, number, number],
        giro: [lado * 0.45, 0, 0] as [number, number, number],
        escala: [0.5, 0.42, 1.1] as [number, number, number]
      }
    ])
  ],
  chispa: () => [
    {
      forma: new THREE.TorusGeometry(0.98, 0.1, 8, 28).rotateX(Math.PI / 2),
      color: '#eef0f7',
      lugar: [0, 0.42, 0]
    },
    { forma: rayo(), color: '#f0c648', lugar: [0.2, 1.3, 0], giro: [0, 0, -0.18] },
    ...aLosLados(lado => [
      { forma: bola(0.27, 2), color: '#ffffff', lugar: [0.9, 0.16, lado * 0.34] as [number, number, number] },
      { forma: bola(0.14, 1), color: TINTA, lugar: [1.12, 0.18, lado * 0.33] as [number, number, number] },
      {
        forma: caja(0.1, 0.09, 0.34),
        color: TINTA,
        lugar: [1.02, 0.5, lado * 0.34] as [number, number, number],
        giro: [lado * -0.3, 0, 0] as [number, number, number]
      }
    ])
  ]
};
function rayo(): THREE.BufferGeometry {
  const puntos = [
    [0.12, 0.75],
    [-0.42, -0.08],
    [-0.08, -0.08],
    [-0.22, -0.75],
    [0.42, 0.18],
    [0.06, 0.18]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.ExtrudeGeometry(new THREE.Shape(puntos), { depth: 0.18, bevelEnabled: false }).translate(
    0,
    0,
    -0.09
  );
}

/** Con qué está protegido, y de qué color se ve la burbuja */
const BURBUJAS = { plantarse: '#e8bd55', esquive: '#86c3ce', recien: '#ffffff' };
export type Burbuja = keyof typeof BURBUJAS;

export class Disfraz {
  readonly raiz = new THREE.Group();
  private puesto: THREE.Mesh;
  private burbuja: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private rumbo: number;

  constructor(quien: IdPersonaje, rumbo: number) {
    this.rumbo = rumbo;
    this.puesto = new THREE.Mesh(fundir(PIEZAS[quien](), true), matColor({ roughness: 0.7 }));
    this.puesto.castShadow = true;
    this.burbuja = new THREE.Mesh(
      bola(1.75, 3),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false })
    );
    this.raiz.add(this.puesto, this.burbuja);
  }

  /** radio: 0 si no está en la cancha */
  actualizar(
    dt: number,
    { p, v, radio, burbuja }: { p: V3; v: V3; radio: number; burbuja: Burbuja | null },
    reloj: number
  ) {
    this.raiz.visible = radio > 0;
    if (!this.raiz.visible) {
      return;
    }

    if (Math.hypot(v.x, v.z) > 0.4) {
      const falta = Math.atan2(-v.z, v.x) - this.rumbo;
      this.rumbo += Math.atan2(Math.sin(falta), Math.cos(falta)) * Math.min(1, dt * 10);
    }

    this.raiz.position.set(p.x, p.y, p.z);
    this.raiz.scale.setScalar(radio);
    this.puesto.rotation.y = this.rumbo;
    this.burbuja.visible = !!burbuja;
    if (burbuja) {
      this.burbuja.material.color.set(BURBUJAS[burbuja]);
      this.burbuja.material.opacity = 0.24 + 0.08 * Math.sin(reloj * 9);
    }
  }
}
