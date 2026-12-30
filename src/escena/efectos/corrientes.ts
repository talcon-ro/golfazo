/* Aire de los ventiladores: líneas blancas partidas que avanzan ondulando, animadas en el shader */
import * as THREE from 'three';
import { UNIFORMES } from '../materiales/uniformes';

/** Una zona de viento */
export interface Corriente {
  x: number;
  y: number;
  z: number;
  /** hacia dónde sopla */
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  fuerza: number;
}

/** Pedacitos de cada línea */
const PEDAZOS = 13;

/** k: qué pedazo de la línea es. org: origen y largo. dir: dirección, costado y altura. az: números al azar */
const vertices = (enteras: boolean) => `
  attribute float k;
  attribute vec4 org, dir, az;
  uniform float uT;
  varying float vA;
  void main() {
    float L = org.w, T = fract(az.x + uT * az.y / (L + 3.)), s = T * (L + 3.) - k * .215;
    float y = dir.w + sin(s * 1.35 + az.x * 40.) * .15, l = dir.z + sin(s * .85 + az.x * 17.) * .2;
    float raya = ${enteras ? '.62' : 'step(.3, fract(sin(k * 12.9898 + az.x * 78.233) * 43758.5))'};
    vA = step(0., s) * smoothstep(0., .8, L - s) * smoothstep(0., .7, s) * raya;
    vec3 a = vec3(dir.x, 0., dir.y), b = vec3(-dir.y, 0., dir.x);
    vec3 p = org.xyz + a * (s + position.x * .185) + b * l + vec3(0., y, 0.) + (b * .6 + vec3(0., .75, 0.)) * position.y * .026;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;

const pixeles = (suave: boolean) => `
  varying float vA;
  void main() {
    if (vA < .02) discard;
    gl_FragColor = vec4(vec3(${suave ? '1.' : '1.2'}), vA * ${suave ? '.55' : '.9'});
  }`;

/** Las líneas, sin lugar todavía: lo ponen los atributos de cada una */
function gLineas(): THREE.InstancedBufferGeometry {
  const esquinas: number[] = [];
  const pedazo: number[] = [];
  const triangulos: number[] = [];
  for (let i = 0; i < PEDAZOS; i++) {
    const b = i * 4;
    esquinas.push(0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0);
    pedazo.push(i, i, i, i);
    triangulos.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }

  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(esquinas, 3));
  g.setAttribute('k', new THREE.Float32BufferAttribute(pedazo, 1));
  g.setIndex(triangulos);
  g.instanceCount = 0;
  return g;
}

/** Un número de 0 a 1 que depende de los dos: siempre el mismo para la misma línea */
const alAzar = (i: number, semilla: number) => {
  const s = Math.sin((i + 1) * semilla) * 43758.5;
  return s - Math.floor(s);
};

export class Corrientes {
  readonly malla: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private origenes: THREE.InstancedBufferAttribute;
  private direcciones: THREE.InstancedBufferAttribute;
  private azares: THREE.InstancedBufferAttribute;
  private lineas: number;

  /**
   * maximo: cuántas corrientes entran.
   * suave: para el poder Viento, que cubre todo el hoyo y no tiene que tapar el juego.
   * enteras: líneas sin cortes de píxel
   */
  constructor(maximo: number, { suave = false, enteras = false } = {}) {
    this.lineas = suave ? 6 : 9;
    const atributo = () => new THREE.InstancedBufferAttribute(new Float32Array(maximo * this.lineas * 4), 4);
    this.origenes = atributo();
    this.direcciones = atributo();
    this.azares = atributo();
    const g = gLineas();
    g.setAttribute('org', this.origenes);
    g.setAttribute('dir', this.direcciones);
    g.setAttribute('az', this.azares);
    this.malla = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uT: UNIFORMES.uT },
        vertexShader: vertices(enteras),
        fragmentShader: pixeles(suave)
      })
    );
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 3;
  }

  poner(corrientes: Corriente[]) {
    let i = 0;
    for (const { x, y, z, dx, dz, largo, ancho, fuerza } of corrientes) {
      for (let q = 0; q < this.lineas; q++) {
        const costado = ((q + alAzar(i, 3.1)) / this.lineas - 0.5) * ancho * 0.92;
        this.origenes.setXYZW(i, x, y, z, largo);
        this.direcciones.setXYZW(i, dx, dz, costado, 0.22 + alAzar(i, 7.7) * 0.85);
        this.azares.setXYZW(i, alAzar(i, 12.9), 3.4 + fuerza * 0.55 + alAzar(i, 5.3) * 1.6, 0, 0);
        i++;
      }
    }

    this.malla.geometry.instanceCount = i;
    this.malla.visible = i > 0;
    for (const atributo of [this.origenes, this.direcciones, this.azares]) {
      atributo.needsUpdate = true;
    }
  }
}
