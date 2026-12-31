/* La bandera de la última O, como la de la cancha: palo grueso y paño con cola de golondrina, que acá flamea */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, TAU } from '../../comun/numeros';
import type { Animo } from './letra';
import { LA_BANDERA } from './medidas';
import { Resorte } from './resorte';

const { sin, abs, min, max } = Math;
const TINTA = '#1b1430';
/** Cuántos cuadraditos tiene el paño, a lo largo y a lo alto */
const COLUMNAS = 14;
const FILAS = 4;
const DIBUJO = { ancho: 280, alto: 224 };

function gPano(): THREE.BufferGeometry {
  const lugares: number[] = [];
  const uv: number[] = [];
  const triangulos: number[] = [];
  for (let j = 0; j <= FILAS; j++) {
    for (let i = 0; i <= COLUMNAS; i++) {
      const u = i / COLUMNAS;
      const v = j / FILAS;
      const cola = 1 - 0.2 * (1 - abs(v * 2 - 1));
      lugares.push(u * cola * 0.7, v * 0.56, 0);
      uv.push(u, v);
      if (i < COLUMNAS && j < FILAS) {
        const a = j * (COLUMNAS + 1) + i;
        const arriba = a + COLUMNAS + 1;
        triangulos.push(a, a + 1, arriba + 1, a, arriba + 1, arriba);
      }
    }
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(lugares, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometria.setIndex(triangulos);
  geometria.computeVertexNormals();
  return geometria;
}

export class Bandera {
  readonly grupo = new THREE.Group();
  private palo = new Resorte(0, 260, 5);
  private pano: THREE.Mesh;
  /** dónde está cada punto del paño cuando está quieto */
  private quieto: Float32Array;
  private lienzo = document.createElement('canvas');
  private textura: THREE.CanvasTexture;
  private texto = '1';
  private color = '#d76f73';
  /** 0 mientras no apareció */
  private crece = 1;

  /** hondo: cuánto baja el palo adentro del hoyo */
  constructor(hondo: number) {
    this.lienzo.width = DIBUJO.ancho;
    this.lienzo.height = DIBUJO.alto;
    this.textura = new THREE.CanvasTexture(this.lienzo);
    this.textura.colorSpace = THREE.SRGBColorSpace;
    this.textura.anisotropy = 4;
    const palo = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 1.62, 0.055, 2, 0.016).translate(0, 0.81 - hondo, 0),
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.4,
        emissive: '#ffffff',
        emissiveIntensity: 0.3
      })
    );
    this.pano = new THREE.Mesh(
      gPano(),
      new THREE.MeshStandardMaterial({
        map: this.textura,
        side: THREE.DoubleSide,
        roughness: 0.6,
        emissive: '#ffffff',
        emissiveMap: this.textura,
        emissiveIntensity: 0.5
      })
    );
    this.pano.position.set(0.022, 0.64, 0);
    this.quieto = Float32Array.from(this.pano.geometry.attributes.position.array);
    for (const malla of [palo, this.pano]) {
      malla.castShadow = true;
      malla.userData.letra = LA_BANDERA;
    }

    this.grupo.add(palo, this.pano);
  }

  /** Número (o dibujo) del paño */
  escribir(texto: string) {
    this.texto = texto;
    this.pintar();
    this.sacudir(5);
  }

  pintarDe(color: string) {
    this.color = color;
    this.pintar();
  }

  pintar() {
    const { ancho, alto } = DIBUJO;
    const lapiz = this.lienzo.getContext('2d')!;
    lapiz.fillStyle = '#ffffff';
    lapiz.fillRect(0, 0, ancho, alto);
    lapiz.fillStyle = this.color;
    lapiz.fillRect(0, 17, ancho - 22, alto - 34);
    lapiz.beginPath();
    lapiz.arc(112, alto / 2, 70, 0, TAU);
    lapiz.fillStyle = '#ffffff';
    lapiz.fill();
    lapiz.fillStyle = TINTA;
    lapiz.font = `900 ${this.texto.length > 1 ? 78 : 108}px Bungee, Rubik, sans-serif`;
    lapiz.textAlign = 'center';
    lapiz.textBaseline = 'middle';
    lapiz.fillText(this.texto, 112, alto / 2 + 7);
    this.textura.needsUpdate = true;
  }

  esconder() {
    this.crece = 0;
    this.grupo.scale.setScalar(0.001);
  }

  aparecer() {
    this.crece = 1;
    this.sacudir(9);
  }

  sacudir(fuerza = 12) {
    this.palo.velocidad += fuerza;
  }

  actualizar(dt: number, t: number, { dormido, vivo }: Animo) {
    const { grupo, palo } = this;
    palo.paso(dt);
    const tamano = grupo.scale.x + (this.crece - grupo.scale.x) * min(1, dt * 9);
    grupo.scale.setScalar(max(0.001, tamano));
    grupo.rotation.set(0, 0, clamp(palo.valor, -0.5, 0.5) * 0.5 + sin(t * 1.3) * 0.012 * vivo);
    const viento = (0.055 + min(0.06, abs(palo.velocidad) * 0.006)) * (vivo || 0.5);
    this.flamear(t * (dormido ? 2.4 : 6.2), viento);
  }

  /** Cuanto más lejos del palo, más ondea */
  private flamear(avance: number, viento: number) {
    const puntos = this.pano.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < puntos.count; i++) {
      const x = this.quieto[i * 3];
      const y = this.quieto[i * 3 + 1];
      const suelto = min(1, x / 0.45);
      const onda = x * 8.5 - avance + y * 1.4;
      puntos.setXYZ(i, x * 0.985, y + sin(onda * 0.8) * 0.018 * suelto, sin(onda) * viento * suelto);
    }

    puntos.needsUpdate = true;
    this.pano.geometry.computeVertexNormals();
  }
}
