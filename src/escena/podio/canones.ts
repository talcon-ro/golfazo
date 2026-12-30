/* Los dos cañones de papel picado, uno a cada costado */
import * as THREE from 'three';
import { cilindro, fundir, type Pieza } from '../comun/piezas';
import { BLANCO, bloque, LADOS, malla, type Taller } from './piezas';
import type { Salvas } from './tipos';

const { PI } = Math;
const X = 6.2;

interface Canon {
  lado: number;
  grupo: THREE.Group;
  tubo: THREE.Group;
  /** cuánto le queda del culatazo, de 1 a 0 */
  culatazo: number;
}

const gTubo = (color: string) =>
  fundir(
    [
      { forma: new THREE.CylinderGeometry(0.46, 0.36, 1.5, 24, 1, true), color: color, lugar: [0, 0.55, 0] },
      {
        forma: new THREE.CylinderGeometry(0.38, 0.3, 1.5, 24, 1, true),
        color: '#33203f',
        lugar: [0, 0.55, 0],
        escala: [-1, 1, 1]
      },
      ...[0.2, 0.75].map((y): Pieza => ({
        forma: new THREE.CylinderGeometry(0.375 + y * 0.07, 0.36 + y * 0.065, 0.22, 24, 1, true),
        color: BLANCO,
        lugar: [0, y, 0],
        escala: 1.02
      })),
      {
        forma: new THREE.TorusGeometry(0.44, 0.07, 8, 28),
        color: '#e8b95b',
        lugar: [0, 1.3, 0],
        giro: [PI / 2, 0, 0]
      },
      { forma: new THREE.SphereGeometry(0.38, 20, 12), color: color, lugar: [0, -0.2, 0] }
    ],
    true
  );

/** La base con sus dos ruedas */
const gCarro = (claro: string, color: string) =>
  fundir(
    [
      { forma: bloque(1, 0.5, 0.9, 0.07), color: claro, lugar: [0, 0.32, 0] },
      ...LADOS.flatMap((s): Pieza[] => [
        {
          forma: cilindro(0.42, 0.42, 0.16, 26),
          color: BLANCO,
          lugar: [s * 0.58, 0.42, 0],
          giro: [0, 0, PI / 2]
        },
        {
          forma: cilindro(0.18, 0.18, 0.2, 16),
          color: color,
          lugar: [s * 0.59, 0.42, 0],
          giro: [0, 0, PI / 2]
        }
      ])
    ],
    true
  );

export class Canones {
  private lista: Canon[];
  /** en el estilo nada cuqui no tiran papelitos */
  cargados = true;

  constructor(raiz: THREE.Object3D, { tema, claro, liso }: Taller) {
    const color = tema.mecanismos[0];
    const cano = gTubo(color);
    const carro = gCarro(claro, color);
    this.lista = LADOS.map(lado => {
      const grupo = new THREE.Group();
      const tubo = new THREE.Group();
      malla(grupo, carro, liso);
      malla(tubo, cano, liso);
      tubo.position.y = 0.72;
      tubo.rotation.z = lado * 0.42;
      grupo.add(tubo);
      grupo.position.set(lado * X, 0, 1.15);
      grupo.rotation.y = -lado * 0.35;
      raiz.add(grupo);
      return { lado, grupo, tubo, culatazo: 0 };
    });
  }

  tirarTodos(papelitos: number, salva: Salvas) {
    for (const canon of this.lista) {
      this.tirar(canon, papelitos, salva);
    }
  }

  tirarUno(papelitos: number, salva: Salvas) {
    this.tirar(this.lista[Math.random() < 0.5 ? 0 : 1], papelitos, salva);
  }

  private tirar(canon: Canon, papelitos: number, salva: Salvas) {
    if (!this.cargados) {
      return;
    }

    const { lado } = canon;
    canon.culatazo = 1;
    salva({ x: lado * 5.65, y: 1.95, z: 1.2 }, papelitos, 'canon', { x: -lado * 3.6, y: 5.5, z: 0.6 });
  }

  actualizar(dt: number) {
    for (const canon of this.lista) {
      canon.culatazo = Math.max(0, canon.culatazo - dt * 2.4);
      const fuerza = canon.culatazo * canon.culatazo;
      canon.tubo.scale.set(1 + fuerza * 0.16, 1 - fuerza * 0.3, 1 + fuerza * 0.16);
      canon.grupo.position.x = canon.lado * (X + fuerza * 0.22);
    }
  }
}
