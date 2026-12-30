/* Las Z que salen de la letra Z cuando el nombre se queda dormido */
import * as THREE from 'three';
import type { Letra } from './letra';

const CUANTAS = 3;
const TINTA = '#1b1430';

function dibujarZ(): THREE.CanvasTexture {
  const lienzo = document.createElement('canvas');
  lienzo.width = 96;
  lienzo.height = 96;
  const lapiz = lienzo.getContext('2d')!;
  lapiz.font = '900 84px Bungee, Rubik, sans-serif';
  lapiz.textAlign = 'center';
  lapiz.textBaseline = 'middle';
  lapiz.lineWidth = 12;
  lapiz.strokeStyle = TINTA;
  lapiz.lineJoin = 'round';
  lapiz.strokeText('Z', 48, 52);
  lapiz.fillStyle = '#fff';
  lapiz.fillText('Z', 48, 52);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

export class Siesta {
  private zetas: THREE.Sprite[];

  constructor(raiz: THREE.Object3D) {
    const map = dibujarZ();
    this.zetas = Array.from({ length: CUANTAS }, () => {
      const zeta = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
      zeta.visible = false;
      raiz.add(zeta);
      return zeta;
    });
  }

  actualizar(t: number, dormido: boolean, letraZ: Letra) {
    this.zetas.forEach((zeta, i) => {
      zeta.visible = dormido;
      if (dormido) {
        const k = (t * 0.33 + i / CUANTAS) % 1;
        zeta.position.set(letraZ.x.valor + 0.12 + k * 0.5 + Math.sin(k * 7) * 0.06, 0.3 + k * 1.5, -0.3);
        zeta.scale.setScalar(0.12 + k * 0.24);
        zeta.material.opacity = Math.sin(k * Math.PI);
      }
    });
  }
}
