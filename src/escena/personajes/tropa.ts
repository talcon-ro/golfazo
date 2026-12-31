/* Dibuja muchos personajes con pocas llamadas: una malla instanciada por pieza, con un modelo completo para los que están cerca y otro liviano. La primera pasada solo cuenta cuántas piezas hacen falta */
import * as THREE from 'three';
import { matColor } from '../comun/colores';
import { soltar } from '../comun/soltar';
import { normalesGolf } from '../pelotas/hoyuelos';
import { PARTES, type Parte } from './modelos/partes';
import { conDetalle } from './modelos/piezas';
import { CARAS_DE_TELE } from './modelos/vecinos';

type Terna = [number, number, number];

/** Dónde va una pieza respecto de la que la lleva: posición, giros y tamaño */
export interface Donde {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  tamano?: number | Terna;
}

interface Malla {
  dibujo: THREE.InstancedMesh;
  puestas: number;
  cabe: number;
}

/** Dan sombra. En el modelo liviano, solo las primeras: son las más grandes */
const CON_SOMBRA: Parte[] = [
  'maceta',
  'capi',
  'capiCab',
  'cubo',
  'labio',
  'golf',
  'topo',
  'rana',
  'nube',
  'veCuerpo',
  'brazo',
  'capiPata',
  'loro',
  'zapa',
  'vePata',
  'esFarol',
  'esParaguas'
];
const GRANDES = CON_SOMBRA.slice(0, 10);
const RECIBEN_SOMBRA: Parte[] = ['capi', 'labio', 'tierra'];
const BOCAS: Parte[] = ['bSon', 'bRie', 'bMal', 'bAy'];

/** Todos los personajes de la escena */
export class Tropa {
  raiz = new THREE.Group();
  /** cuántas caras hay en total */
  caras = 0;
  /** a quien se dibuja ahora le toca el modelo liviano */
  liviano = false;
  /** a quien le toca ahora no se lo dibuja, porque no entra en la pantalla: sigue haciendo lo suyo */
  escondido = false;
  private mallas = new Map<Parte, { completa: Malla; liviana: Malla }>();
  private cuenta: Map<Parte, number> | null = new Map();
  /** las piezas que cambian de color */
  private tintas = new Set<Parte>();
  private colores = new Map<string, THREE.Color>();
  private matriz = new THREE.Matrix4();
  private giro = new THREE.Quaternion();
  private angulos = new THREE.Euler();
  private posicion = new THREE.Vector3();
  private tamano = new THREE.Vector3();
  private partes: Record<Parte, () => THREE.BufferGeometry>;

  /** deTele: con las caras de los dibujitos, para la cancha que simula serlo */
  constructor(deTele = false) {
    this.partes = deTele ? { ...PARTES, ...CARAS_DE_TELE } : PARTES;
  }

  /** Deja en `destino` la matriz de algo puesto adentro de otra cosa */
  ubicar(
    destino: THREE.Matrix4,
    padre: THREE.Matrix4,
    { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, tamano = 1 }: Donde
  ): THREE.Matrix4 {
    if (typeof tamano === 'number') {
      this.tamano.setScalar(tamano);
    } else {
      this.tamano.set(...tamano);
    }

    this.posicion.set(x, y, z);
    this.giro.setFromEuler(this.angulos.set(rx, ry, rz));
    return destino.compose(this.posicion, this.giro, this.tamano).premultiply(padre);
  }

  poner(parte: Parte, padre: THREE.Matrix4, donde: Donde = {}, color?: string) {
    if (this.cuenta) {
      this.cuenta.set(parte, (this.cuenta.get(parte) ?? 0) + 1);
      if (color) {
        this.tintas.add(parte);
      }

      return;
    }

    if (this.escondido) {
      return;
    }

    const malla = this.mallas.get(parte)?.[this.liviano ? 'liviana' : 'completa'];
    if (!malla || malla.puestas >= malla.cabe) {
      return;
    }

    const i = malla.puestas++;
    malla.dibujo.setMatrixAt(i, this.ubicar(this.matriz, padre, donde));
    if (color) {
      this.pintar(malla.dibujo.instanceColor!, i, color);
    }
  }

  /** Cambia el color solo si es otro: mandarlo a la placa de video cuesta */
  private pintar(colores: THREE.InstancedBufferAttribute, i: number, color: string) {
    let c = this.colores.get(color);
    if (!c) {
      c = new THREE.Color(color);
      this.colores.set(color, c);
    }

    const { array } = colores;
    const j = i * 3;
    const cambia =
      Math.abs(array[j] - c.r) + Math.abs(array[j + 1] - c.g) + Math.abs(array[j + 2] - c.b) > 1e-4;
    if (cambia) {
      array[j] = c.r;
      array[j + 1] = c.g;
      array[j + 2] = c.b;
      colores.needsUpdate = true;
    }
  }

  /** Termina de contar y arma las mallas. Las bocas cambian según el ánimo: hay lugar para que todos pongan la misma */
  armar() {
    const cuenta = this.cuenta!;
    this.cuenta = null;
    for (const boca of BOCAS) {
      cuenta.set(boca, this.caras);
    }

    const comun = matColor({ roughness: 0.52 });
    const deGolf = new THREE.MeshPhysicalMaterial({
      roughness: 0.34,
      clearcoat: 0.5,
      normalMap: normalesGolf(),
      normalScale: new THREE.Vector2(0.9, 0.9)
    });
    for (const [parte, cabe] of cuenta) {
      if (cabe) {
        const material = parte === 'golf' ? deGolf : comun;
        this.mallas.set(parte, {
          completa: this.malla(parte, cabe, material, true),
          liviana: this.malla(parte, cabe, material, false)
        });
      }
    }
  }

  private malla(parte: Parte, cabe: number, material: THREE.Material, completa: boolean): Malla {
    const geometria = conDetalle(completa ? 1 : 0.5, () => this.partes[parte]());
    const dibujo = new THREE.InstancedMesh(geometria, material, cabe);
    if (this.tintas.has(parte)) {
      dibujo.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cabe * 3), 3);
    }

    dibujo.frustumCulled = false;
    dibujo.castShadow = (completa ? CON_SOMBRA : GRANDES).includes(parte);
    dibujo.receiveShadow = RECIBEN_SOMBRA.includes(parte);
    dibujo.count = 0;
    dibujo.visible = false;
    this.raiz.add(dibujo);
    return { dibujo, puestas: 0, cabe };
  }

  /** Terminó el cuadro: muestra lo que se puso y queda lista para el que sigue */
  cerrar() {
    for (const { completa, liviana } of this.mallas.values()) {
      for (const malla of [completa, liviana]) {
        malla.dibujo.count = malla.puestas;
        malla.dibujo.visible = malla.puestas > 0;
        if (malla.puestas) {
          const { instanceMatrix } = malla.dibujo;
          instanceMatrix.clearUpdateRanges();
          instanceMatrix.addUpdateRange(0, malla.puestas * 16);
          instanceMatrix.needsUpdate = true;
        }

        malla.puestas = 0;
      }
    }
  }

  soltar() {
    soltar(this.raiz);
  }
}
