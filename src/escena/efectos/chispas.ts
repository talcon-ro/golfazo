/* Partículas en una sola malla instanciada: cubitos y papelitos, o la forma que se le pase (parada, mirando a la cámara) */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';

const { sin, cos, min, max, sqrt, random } = Math;
const SIN_PISO = -1e9;

/** Cómo sale un puñado de chispas. Lo que no se pone usa el valor de siempre */
export interface Emision {
  p: V3;
  colores: string[];
  /** hacia los costados */
  velocidad?: number;
  sube?: number;
  /** segundos que duran */
  vida?: number;
  gravedad?: number;
  tamano?: number;
  /** hasta qué distancia de `p` pueden nacer */
  radio?: number;
  /** empujón extra */
  dir?: V3;
  /** altura en la que rebotan */
  piso?: number;
  /** más de 1: brilla */
  luz?: number;
  /** papelitos: finitos, y caen planeando */
  papel?: boolean;
}

interface Chispa {
  lugar: V3;
  velocidad: V3;
  t: number;
  vida: number;
  gravedad: number;
  tamano: number;
  giroX: number;
  giroY: number;
  /** cuánto gira por segundo */
  rapidez: number;
  piso: number;
  papel: boolean;
}

/** Un montón de partículas que se reusan: cuando no hay más, la nueva ocupa el lugar de la más vieja */
export class Chispas {
  readonly malla: THREE.InstancedMesh;
  /** giro de la cámara, para la forma parada */
  giro = 0;
  private lista: (Chispa | null)[];
  private ultima = 0;
  private ayuda = new THREE.Object3D();
  private color = new THREE.Color();

  constructor(
    private cuantas = 760,
    private forma?: THREE.BufferGeometry
  ) {
    this.lista = Array(cuantas).fill(null);
    this.malla = new THREE.InstancedMesh(
      forma ?? new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial(),
      cuantas
    );
    this.malla.frustumCulled = false;
    this.malla.visible = false;
    for (let i = 0; i < cuantas; i++) {
      this.esconder(i);
      this.malla.setColorAt(i, this.color.set('#ffffff'));
    }
  }

  private esconder(i: number) {
    this.lista[i] = null;
    this.ayuda.scale.setScalar(0);
    this.ayuda.updateMatrix();
    this.malla.setMatrixAt(i, this.ayuda.matrix);
  }

  limpiar() {
    for (let i = 0; i < this.cuantas; i++) {
      this.esconder(i);
    }

    this.malla.instanceMatrix.needsUpdate = true;
  }

  emitir(cuantas: number, emision: Emision) {
    const { colores, luz = 1 } = emision;
    for (let k = 0; k < cuantas; k++) {
      // si no queda lugar, la nueva pisa a la más vieja
      this.ultima = (this.ultima + 1) % this.cuantas;
      this.lista[this.ultima] = nuevaChispa(emision);
      this.color.set(colores[(random() * colores.length) | 0]).multiplyScalar(luz * (0.8 + random() * 0.3));
      this.malla.setColorAt(this.ultima, this.color);
    }

    this.malla.instanceColor!.needsUpdate = true;
    this.malla.visible = true;
  }

  actualizar(dt: number) {
    let hubo = false;
    this.lista.forEach((chispa, i) => {
      if (!chispa) {
        return;
      }

      hubo = true;
      chispa.t += dt;
      if (chispa.t >= chispa.vida) {
        this.esconder(i);
        return;
      }

      mover(chispa, dt);
      if (this.forma) {
        this.acomodarParada(chispa);
      } else {
        this.acomodarCubito(chispa);
      }

      this.ayuda.updateMatrix();
      this.malla.setMatrixAt(i, this.ayuda.matrix);
    });
    // sin ninguna viva no se dibuja: escondidas también cuestan
    this.malla.visible = hubo;
    if (hubo) {
      this.malla.instanceMatrix.needsUpdate = true;
    }
  }

  private acomodarCubito({ lugar, t, vida, tamano, giroX, giroY, rapidez, papel }: Chispa) {
    const { position, rotation, scale } = this.ayuda;
    const lado = tamano * min(1, (1 - t / vida) * 2.5);
    position.set(lugar.x, lugar.y, lugar.z);
    rotation.set(giroX + t * rapidez, giroY + t * rapidez * 0.7, 0);
    scale.set(lado, lado * (papel ? 0.12 : 1), lado * (papel ? 0.6 : 1));
  }

  /** Mira a la cámara y se hamaca */
  private acomodarParada({ lugar, t, vida, tamano, giroX, giroY }: Chispa) {
    const { position, rotation, scale } = this.ayuda;
    const vaiven = t * 2.4 + giroX;
    const aparece = min(1, t * 7) * min(1, (1 - t / vida) * 2.2);
    const late = 1 + sin(t * 9 + giroY) * 0.1;
    position.set(lugar.x + sin(vaiven) * 0.09, lugar.y, lugar.z);
    rotation.set(0, this.giro + sin(vaiven) * 0.45, sin(vaiven * 1.3) * 0.28, 'YXZ');
    scale.setScalar(max(1e-4, tamano * aparece * late));
  }
}

function nuevaChispa(emision: Emision): Chispa {
  const { p: punto, velocidad = 3, sube = 3, vida = 0.7, gravedad = 12, tamano = 0.1, radio = 0 } = emision;
  const { dir, piso = SIN_PISO, papel = false } = emision;
  const angulo = random() * TAU;
  const rapidez = velocidad * (0.35 + random() * 0.65);
  const lejos = radio * sqrt(random());
  return {
    lugar: { x: punto.x + cos(angulo) * lejos, y: punto.y, z: punto.z + sin(angulo) * lejos },
    velocidad: {
      x: cos(angulo) * rapidez + (dir?.x ?? 0),
      y: sube * (0.5 + random() * 0.7) + (dir?.y ?? 0),
      z: sin(angulo) * rapidez + (dir?.z ?? 0)
    },
    t: 0,
    vida: vida * (0.7 + random() * 0.6),
    gravedad,
    tamano: tamano * (0.6 + random() * 0.8),
    giroX: random() * 6,
    giroY: random() * 6,
    rapidez: 4 + random() * 9,
    piso,
    papel
  };
}

function mover({ lugar, velocidad: v, gravedad, papel, piso, t, giroX }: Chispa, dt: number) {
  v.y -= gravedad * dt;
  if (papel) {
    v.x *= 1 - dt * 1.6;
    v.z *= 1 - dt * 1.6;
    v.y = max(v.y, -2.2);
    v.x += sin(t * 5 + giroX) * dt * 2;
  }

  lugar.x += v.x * dt;
  lugar.y += v.y * dt;
  lugar.z += v.z * dt;
  if (lugar.y < piso) {
    lugar.y = piso;
    v.y *= -0.3;
    v.x *= 0.6;
    v.z *= 0.6;
  }
}
