/* Tres luces en arco sobre el disco y un número que flota: las vidas que le quedan a un bumper puesto */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';

const { max, sin, PI } = Math;
/** Con una vida, con dos y con tres */
const COLORES = ['#d56e65', '#e5ad54', '#68be7c'];
const APAGADA = '#2a2438';
const TINTA = '#1b1430';
/** Separación entre los arcos */
const HUECO = 0.16;

const dibujados: THREE.Texture[] = [];

function dibujarNumero(n: number): THREE.Texture {
  const lienzo = document.createElement('canvas');
  lienzo.width = 128;
  lienzo.height = 128;
  const lapiz = lienzo.getContext('2d')!;
  const redondel = (radio: number, color: string) => {
    lapiz.beginPath();
    lapiz.arc(64, 64, radio, 0, TAU);
    lapiz.fillStyle = color;
    lapiz.fill();
  };

  redondel(58, TINTA);
  redondel(49, COLORES[n - 1]);
  lapiz.fillStyle = '#ffffff';
  lapiz.strokeStyle = TINTA;
  lapiz.lineWidth = 12;
  lapiz.lineJoin = 'round';
  lapiz.font = '900 76px Bungee, Rubik, sans-serif';
  lapiz.textAlign = 'center';
  lapiz.textBaseline = 'middle';
  lapiz.strokeText(String(n), 64, 70);
  lapiz.fillText(String(n), 64, 70);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

const numero = (n: number) => (dibujados[n] ??= dibujarNumero(n));

function gArco(i: number, radio: number) {
  const desde = (i * TAU) / 3 + HUECO;
  const hasta = ((i + 1) * TAU) / 3 - HUECO;
  const forma = new THREE.Shape();
  forma.absarc(0, 0, radio, desde, hasta, false);
  forma.absarc(0, 0, radio - 0.11, hasta, desde, true);
  return new THREE.ExtrudeGeometry(forma, {
    depth: 0.035,
    bevelEnabled: false,
    curveSegments: 14
  }).rotateX(-PI / 2);
}

export class Vidas {
  readonly raiz = new THREE.Group();
  private arcos: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  private cartel = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
  private quedan = -1;
  /** el número salta cuando pierde una vida: va de 1 a 0 */
  private salto = 0;

  constructor(
    private alto: number,
    radio: number
  ) {
    this.arcos = COLORES.map((_, i) => {
      const arco = new THREE.Mesh(gArco(i, radio), new THREE.MeshBasicMaterial());
      arco.position.y = alto;
      return arco;
    });
    this.raiz.add(...this.arcos, this.cartel);
  }

  poner(quedan: number, t: number, dt: number) {
    if (quedan !== this.quedan) {
      this.cambiar(quedan);
    }

    this.salto = max(0, this.salto - dt * 2.4);
    const lado = 0.42 * (1 + this.salto * 0.9);
    this.cartel.scale.set(lado, lado, 1);
    this.cartel.position.y = this.alto + 0.42 + sin(t * 2.6) * 0.04 + this.salto * 0.25;
  }

  private cambiar(quedan: number) {
    if (this.quedan > 0) {
      this.salto = 1;
    }

    this.quedan = quedan;
    this.cartel.visible = quedan > 0;
    if (quedan > 0) {
      this.cartel.material.map = numero(quedan);
      this.cartel.material.needsUpdate = true;
    }

    this.arcos.forEach(({ material }, i) => {
      const prendido = i < quedan;
      material.color.set(prendido ? COLORES[quedan - 1] : APAGADA).multiplyScalar(prendido ? 1.25 : 1);
    });
  }
}
