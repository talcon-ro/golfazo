/* Estela de baldositas de luz: la pelota las enciende al pasar y se apagan solas */
import * as THREE from 'three';
import { clamp } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { UNIFORMES } from '../materiales/uniformes';

const { round, hypot, ceil, random } = Math;
const CUANTAS = 1100;
/** Tamaño de cada baldosita */
const PASO = 0.19;
/** Segundos antes de poder encender la misma otra vez */
const DESCANSO = 0.3;
/** Para medir la inclinación del piso */
const AL_LADO = 0.06;
const APAGADA = -99;

/** Altura del piso en un punto. NaN donde no hay */
export type Altura = (x: number, z: number) => number;

const VERTICES = `
  attribute vec2 nace, inc;
  attribute vec3 col, en;
  uniform float uT;
  varying vec3 vC;
  varying float vA;
  void main() {
    float e = (uT - nace.x) / nace.y;
    vA = e < 0. ? 0. : smoothstep(0., .04, e) * (1. - smoothstep(.35, 1., e));
    vC = col * (1. + 1.6 * (1. - smoothstep(0., .22, e)));
    vec3 p = position * (.72 + .28 * vA);
    p.y += p.x * inc.x + p.z * inc.y;
    gl_Position = vA <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p + en, 1.);
  }`;
const PIXELES = `
  uniform float uV;
  varying vec3 vC;
  varying float vA;
  void main() {
    gl_FragColor = vec4(vC * uV, vA * .92);
  }`;

const atributo = (porBaldosa: number) =>
  new THREE.InstancedBufferAttribute(new Float32Array(CUANTAS * porBaldosa), porBaldosa).setUsage(
    THREE.DynamicDrawUsage
  );

/** Cómo es una baldosita que se enciende */
interface Luz {
  color: string;
  brillo: number;
  vida: number;
  demora?: number;
}

/** La estela de todas las pelotas, en una sola malla */
export class Estela {
  readonly malla: THREE.Mesh;
  private ultima = 0;
  /** cuándo se enciende y cuánto dura */
  private nace = atributo(2);
  private colores = atributo(3);
  private lugares = atributo(3);
  private inclinacion = atributo(2);
  /** cuándo se encendió cada una, por su lugar */
  private encendidas = new Map<string, number>();
  /** dónde estaba cada pelota */
  private antes = new Map<number, V3>();
  private color = new THREE.Color();
  private uV = { value: 1 };

  constructor() {
    const baldosa = new THREE.PlaneGeometry(0.168, 0.168).rotateX(-Math.PI / 2);
    const g = new THREE.InstancedBufferGeometry();
    g.index = baldosa.index;
    g.instanceCount = CUANTAS;
    g.setAttribute('position', baldosa.attributes.position);
    g.setAttribute('nace', this.nace);
    g.setAttribute('col', this.colores);
    g.setAttribute('en', this.lugares);
    g.setAttribute('inc', this.inclinacion);
    for (let i = 0; i < CUANTAS; i++) {
      this.nace.setXY(i, APAGADA, 1);
    }

    this.malla = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
        uniforms: { uT: UNIFORMES.uT, uV: this.uV },
        vertexShader: VERTICES,
        fragmentShader: PIXELES
      })
    );
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 2;
  }

  limpiar() {
    for (let i = 0; i < CUANTAS; i++) {
      this.nace.setX(i, APAGADA);
    }

    this.nace.needsUpdate = true;
    this.encendidas.clear();
    this.antes.clear();
  }

  /** Cuánto brillan todas */
  brillar(cuanto: number) {
    this.uV.value = cuanto;
  }

  olvidar(pelota: number) {
    this.antes.delete(pelota);
  }

  private encender(x: number, z: number, altura: Altura, { color, brillo, vida, demora = 0 }: Luz) {
    const i = round(x / PASO);
    const j = round(z / PASO);
    const clave = i + ',' + j;
    const ahora = UNIFORMES.uT.value;
    if (ahora - (this.encendidas.get(clave) ?? -9) < DESCANSO) {
      return;
    }

    const cx = i * PASO;
    const cz = j * PASO;
    const y = altura(cx, cz);
    if (Number.isNaN(y)) {
      return;
    }

    if (this.encendidas.size > 5000) {
      this.encendidas.clear();
    }

    this.encendidas.set(clave, ahora);
    this.ultima = (this.ultima + 1) % CUANTAS;
    const n = this.ultima;
    const pendiente = (alLado: number) => (Number.isNaN(alLado) ? 0 : (alLado - y) / AL_LADO);
    const { r, g, b } = this.color.set(color).multiplyScalar(brillo);
    this.nace.setXY(n, ahora + demora, vida);
    this.colores.setXYZ(n, r, g, b);
    this.lugares.setXYZ(n, cx, y + 0.014, cz);
    this.inclinacion.setXY(n, pendiente(altura(cx + AL_LADO, cz)), pendiente(altura(cx, cz + AL_LADO)));
    for (const atributos of [this.nace, this.colores, this.lugares, this.inclinacion]) {
      atributos.needsUpdate = true;
    }
  }

  /** Marca el camino de una pelota desde su posición anterior */
  pisar(
    { pelota, p: punto, radio, rapidez }: { pelota: number; p: V3; radio: number; rapidez: number },
    altura: Altura,
    color: string
  ) {
    const antes = this.antes.get(pelota);
    const y = altura(punto.x, punto.z);
    const toca = !Number.isNaN(y) && punto.y - radio - y < 0.12;
    if (!toca) {
      this.antes.delete(pelota);
      return;
    }

    this.antes.set(pelota, { ...punto });
    if (!antes || rapidez < 0.5) {
      return;
    }

    const largo = hypot(punto.x - antes.x, punto.z - antes.z);
    if (largo > 2.5) {
      return;
    }

    const fuerza = clamp(rapidez / 9, 0.12, 1);
    const ancho = radio * 1.4 + fuerza * 0.75;
    for (let s = 0; s <= largo; s += PASO * 0.7) {
      const x = antes.x + ((punto.x - antes.x) * s) / (largo || 1);
      const z = antes.z + ((punto.z - antes.z) * s) / (largo || 1);
      this.encender(x, z, altura, { color, brillo: 1.25, vida: 1.5 + random() });
      for (let k = 0; k < 2; k++) {
        if (random() < 0.2 + fuerza * 0.55) {
          this.encender(x + (random() - 0.5) * ancho, z + (random() - 0.5) * ancho, altura, {
            color,
            brillo: 0.45 + random() * 0.9,
            vida: 0.7 + random() * 1.3
          });
        }
      }
    }
  }

  /** Onda de baldosas alrededor de un punto. denso: qué proporción se enciende, de 0 a 1 */
  salpicar(p: V3, radio: number, altura: Altura, color: string, denso = 0.5) {
    const n = ceil(radio / PASO);
    for (let i = -n; i <= n; i++) {
      for (let j = -n; j <= n; j++) {
        const lejos = hypot(i, j) * PASO;
        if (lejos < radio && random() < denso * (1.1 - lejos / radio)) {
          this.encender(p.x + i * PASO, p.z + j * PASO, altura, {
            color,
            brillo: 0.7 + random() * 1.1,
            vida: 0.6 + random() * 0.9,
            demora: lejos * 0.09
          });
        }
      }
    }
  }
}
