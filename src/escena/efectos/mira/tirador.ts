/* El tirador: el aro se aleja al estirar y la banda lo une a la pelota */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { hayLugar } from './camino';
import { alturaCerca, type Cuadro } from './cuadro';
import type { Apunte } from './fuerza';

const { sin, cos, max, hypot, atan2, exp, PI } = Math;
const GROSOR = 0.07;

function gAro() {
  const forma = new THREE.Shape();
  forma.absarc(0, 0, 0.37, 0, TAU, false);
  const agujero = new THREE.Path();
  agujero.absarc(0, 0, 0.215, 0, TAU, true);
  forma.holes.push(agujero);
  return new THREE.ExtrudeGeometry(forma, {
    depth: GROSOR,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 40
  })
    .rotateX(-PI / 2)
    .translate(0, -GROSOR / 2, 0);
}

/** Banda de largo 1: angosta en la pelota (x = 1) y ancha en el aro (x = 0) */
function gBanda() {
  const forma = new THREE.Shape();
  forma.moveTo(0, 0.21);
  forma.quadraticCurveTo(0.32, 0.115, 1, 0.125);
  forma.lineTo(1, -0.125);
  forma.quadraticCurveTo(0.32, -0.115, 0, -0.21);
  return new THREE.ExtrudeGeometry(forma, { depth: GROSOR, bevelEnabled: false, curveSegments: 14 })
    .rotateX(-PI / 2)
    .translate(0, -GROSOR / 2, 0);
}

/** Se dibuja siempre por delante de los muros, como en la mano */
function matTirador() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.05 });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\ngl_Position.z = gl_Position.z * .04 - gl_Position.w * .96;'
    );
  };

  return material;
}

export class Tirador {
  readonly raiz = new THREE.Group();
  private material = matTirador();
  private aro: THREE.Mesh;
  private banda: THREE.Mesh;
  /** cuánto se levantó para no chocar */
  private sube = 0;
  /** cuánto salió, de 0 a 1 */
  private sale = 0;

  constructor(aro: THREE.BufferGeometry, banda: THREE.BufferGeometry) {
    this.aro = new THREE.Mesh(aro, this.material);
    this.banda = new THREE.Mesh(banda, this.material);
    this.aro.castShadow = true;
    this.banda.castShadow = true;
    this.raiz.add(this.aro, this.banda);
  }

  /** Los que hagan falta, con las mismas formas */
  static varios(cuantos: number): Tirador[] {
    const aro = gAro();
    const banda = gBanda();
    return Array.from({ length: cuantos }, () => new Tirador(aro, banda));
  }

  ocultar() {
    this.raiz.visible = false;
  }

  actualizar(cuadro: Cuadro, { jala }: Apunte) {
    const { p: punto, radio, fuerza, tira, dt, color, base } = cuadro;
    this.material.color.copy(color);
    this.material.emissive.copy(color);
    this.material.emissiveIntensity = 0.16 + fuerza * 0.32;
    this.sale = tira ? this.sale + (1 - this.sale) * (1 - exp(-dt * 16)) : 0;
    this.raiz.visible = this.sale > 0.02;

    const lejos = radio + (0.52 + fuerza * 2.05) * this.sale;
    const dx = -cos(jala);
    const dz = sin(jala);
    const x = punto.x + dx * lejos;
    const z = punto.z + dz * lejos;
    this.sube += ((hayLugar(cuadro, x, z, dx, dz) ? 0 : 0.46) - this.sube) * 0.16;
    const y = max(alturaCerca(cuadro, x, z), base - 0.1) + 0.13 + this.sube;
    const yPelota = punto.y - radio * 0.25;
    this.raiz.position.set(x, y, z);
    this.raiz.rotation.set(0, jala, atan2(yPelota - y, lejos), 'YZX');

    const tamano = (0.45 + 0.55 * this.sale) * (1 + fuerza * 0.1);
    const largo = hypot(lejos, y - yPelota);
    this.banda.position.set(0.3 * tamano, 0, 0);
    this.banda.scale.set(max(0.05, largo - 0.3 * tamano - radio * 0.8), 1, 1 - fuerza * 0.25);
    this.aro.scale.setScalar(tamano);
  }
}
