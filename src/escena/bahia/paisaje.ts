/* Bahía Burbuja: el mundo optimista de los 2000. Mar transparente, islas, una ciudad de vidrio con molinos de viento y burbujas con peces adentro. Todo dibujado por código */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import { fundir, type Pieza } from '../comun/piezas';
import { matBurbuja } from './burbuja';
import { destello } from './destello';
import { edificios } from './edificios';
import { islas } from './islas';
import { matMar, NIVEL_MAR } from './mar';
import { brillante } from './materiales';
import { aspasMolino, EJE, mastil } from './molino';
import { peces } from './peces';
import { esfera } from './piezas';
import { nenufar } from './plantas';

const { sin, cos, min, max, atan2, sqrt, pow, round, PI } = Math;
/** Las burbujitas suben desde el mar hasta esta altura y vuelven a empezar */
const TECHO = 20;
const BURBUJITAS = 90;
const COLINAS = 13;
/** Hacia dónde quedan las tres islas de la ciudad (ángulo) y cuán lejos */
const CIUDADES = [
  [-0.62, 1],
  [0.5, 1.12],
  [2.2, 1.2]
];

/** La cancha que hay en el medio, y qué lugares están ocupados */
export interface Zona {
  centro: { x: number; y: number; z: number };
  radio: number;
  caja: { x0: number; x1: number; z0: number; z1: number };
  libre: (x: number, z: number, radio: number) => boolean;
  /** se pondría adelante de un hoyo */
  tapa: (x: number, z: number) => boolean;
  ocupar: (x: number, z: number, radio: number) => void;
  /** los dos colores del cielo: arriba y en el horizonte */
  cielo: { arriba: THREE.IUniform; abajo: THREE.IUniform };
}

interface Lugar {
  x: number;
  y: number;
  z: number;
}

interface Puesto extends Lugar {
  giro: number;
  tamano: number;
}

interface Burbuja extends Lugar {
  radio: number;
  fase: number;
}

interface Pez {
  /** el centro de la vuelta que da nadando */
  centro: Lugar;
  /** la burbuja donde vive; sin ella, nada en el mar */
  burbuja?: Burbuja;
  radio: number;
  fase: number;
  rapidez: number;
  tamano: number;
}

export class Paisaje {
  readonly raiz = new THREE.Group();
  private ayuda = new THREE.Object3D();
  private azar: () => number;
  private burbujitas: { malla: THREE.InstancedMesh; lista: (Burbuja & { sube: number })[] };
  private burbujas: { malla: THREE.InstancedMesh; lista: Burbuja[] };
  private aspas: { malla: THREE.InstancedMesh; lista: (Puesto & { fase: number })[] };
  private hojas: { malla: THREE.InstancedMesh; lista: Puesto[] };
  private cardumenes: { malla: THREE.InstancedMesh; lista: Pez[] }[];

  /** cuanto: cuánto paisaje. Con 0 queda solo el mar */
  constructor(
    private zona: Zona,
    semilla: number,
    private cuanto = 1
  ) {
    this.azar = azar(semilla * 31 + 77);
    this.ponerMar();
    const material = brillante();
    this.ponerIslas(material);
    this.hojas = this.ponerHojas();
    this.ponerColinas();
    const ciudades = this.ponerCiudades(material);
    this.aspas = this.ponerMolinos(ciudades, material);
    this.burbujas = this.ponerBurbujas();
    this.burbujitas = this.ponerBurbujitas();
    this.cardumenes = peces().map((piezas, k) => this.ponerPeces(piezas, k, material));
    if (cuanto) {
      this.raiz.add(destello());
    }
  }

  /* ---- buscar lugar ---- */

  private entre(desde: number, hasta: number) {
    return desde + this.azar() * (hasta - desde);
  }

  /** Lugares del mar, al azar, sin tapar la cancha ni tocarse. borde: hasta qué distancia de la cancha */
  private lugares(cuantos: number, radio: number, borde: number): Lugar[] {
    const { caja, libre, tapa, ocupar } = this.zona;
    const lista: Lugar[] = [];
    const n = round(cuantos * this.cuanto);
    for (let i = 0; i < 400 && lista.length < n; i++) {
      const x = this.entre(caja.x0 - borde, caja.x1 + borde);
      const z = this.entre(caja.z0 - borde, caja.z1 + borde);
      if (libre(x, z, radio) && !tapa(x, z)) {
        ocupar(x, z, radio);
        lista.push({ x, y: NIVEL_MAR, z });
      }
    }

    return lista;
  }

  /** Les da un giro y un tamaño al azar */
  private variar(lista: Lugar[], chico: number, grande: number): Puesto[] {
    return lista.map(q => ({ ...q, giro: this.azar() * TAU, tamano: this.entre(chico, grande) }));
  }

  /** Una malla con todas las copias en su lugar */
  private copias(
    piezas: Pieza[] | THREE.BufferGeometry,
    material: THREE.Material,
    lista: (Lugar & Partial<Puesto>)[],
    sombra = true
  ) {
    const forma = Array.isArray(piezas) ? fundir(piezas, true) : piezas;
    const malla = new THREE.InstancedMesh(forma, material, max(1, lista.length));
    malla.count = lista.length;
    malla.frustumCulled = false;
    malla.castShadow = sombra;
    malla.receiveShadow = sombra;
    lista.forEach(({ x, y, z, giro = 0, tamano = 1 }, i) => {
      this.ayuda.position.set(x, y, z);
      this.ayuda.rotation.set(0, giro, 0);
      this.ayuda.scale.setScalar(tamano);
      this.ayuda.updateMatrix();
      malla.setMatrixAt(i, this.ayuda.matrix);
    });
    this.raiz.add(malla);
    return malla;
  }

  /* ---- el paisaje ---- */

  private ponerMar() {
    const { centro, cielo } = this.zona;
    const agua = new THREE.Mesh(
      new THREE.CircleGeometry(300, 96).rotateX(-PI / 2),
      matMar(cielo.arriba, cielo.abajo)
    );
    agua.position.set(centro.x, NIVEL_MAR, centro.z);
    agua.renderOrder = -2;
    this.raiz.add(agua);
  }

  private ponerIslas(material: THREE.Material) {
    const puestos = this.variar(this.lugares(11, 4.2, 14), 0.85, 1.25);
    const modelos = islas();
    modelos.forEach((piezas, k) => {
      this.copias(
        piezas,
        material,
        puestos.filter((_, i) => i % modelos.length === k)
      );
    });
  }

  private ponerHojas() {
    const lista = this.variar(this.lugares(26, 1.7, 9), 0.7, 1.35);
    return { malla: this.copias(nenufar(), brillante({ roughness: 0.1 }), lista), lista };
  }

  private ponerColinas() {
    const { centro, radio } = this.zona;
    const lista = Array.from({ length: COLINAS }, (_, i) => {
      const angulo = (i / COLINAS) * TAU + this.azar() * 0.3;
      const lejos = radio + 58 + this.azar() * 46;
      return {
        x: centro.x + cos(angulo) * lejos,
        y: NIVEL_MAR - 3,
        z: centro.z + sin(angulo) * lejos,
        giro: this.azar() * TAU,
        tamano: 1 + this.azar() * 0.9
      };
    });
    this.copias(
      [
        { forma: esfera(16, 40), color: '#79c55c', escala: [1.25, 0.62, 1] },
        { forma: esfera(11, 32), color: '#8fce5e', lugar: [13, 0, 5], escala: [1.1, 0.55, 1] },
        { forma: esfera(8, 28), color: '#5eaf4d', lugar: [-13, 0, 3], escala: [1.2, 0.6, 1] }
      ],
      brillante({ roughness: 0.38 }),
      lista,
      false
    );
  }

  /** Tres islas grandes y chatas, con nueve edificios cada una. Devuelve dónde están */
  private ponerCiudades(material: THREE.Material): Lugar[] {
    const { centro, radio } = this.zona;
    const ciudades = CIUDADES.map(([angulo, k]) => ({
      x: centro.x + sin(angulo) * (radio + 34) * k,
      y: NIVEL_MAR,
      z: centro.z - cos(angulo) * (radio + 34) * k
    }));
    this.copias(
      [
        { forma: esfera(15, 40), color: '#8ace60', lugar: [0, -1.4, 0], escala: [1.15, 0.22, 0.85] },
        { forma: esfera(15, 40), color: '#fff0c4', lugar: [0, -2.3, 0], escala: [1.27, 0.22, 0.97] }
      ],
      material,
      ciudades,
      false
    );
    const modelos = edificios();
    const puestos: Puesto[][] = modelos.map(() => []);
    ciudades.forEach((ciudad, i) => {
      for (let k = 0; k < 9; k++) {
        const angulo = k * 2.4 + i;
        const lejos = 2.6 + sqrt(k) * 3.4;
        puestos[(k + i) % modelos.length].push({
          x: ciudad.x + cos(angulo) * lejos * 1.15,
          y: NIVEL_MAR + 1.1 - lejos * 0.11,
          z: ciudad.z + sin(angulo) * lejos * 0.8,
          giro: this.azar() * TAU,
          // el del medio es el más alto
          tamano: (k ? 0.75 : 1.25) + this.azar() * 0.4
        });
      }
    });
    const vidrio = brillante({ roughness: 0.05, metalness: 0.18, envMapIntensity: 1.9 });
    modelos.forEach((piezas, k) => this.copias(piezas, vidrio, puestos[k], false));
    return ciudades;
  }

  /** Cinco sueltos en el mar y tres adelante de cada ciudad */
  private ponerMolinos(ciudades: Lugar[], material: THREE.Material) {
    const { centro } = this.zona;
    const puestos = [
      ...this.variar(this.lugares(5, 2.2, 16), 0.8, 1),
      ...ciudades.flatMap((ciudad, i) =>
        [0, 1, 2].map(k => ({
          x: ciudad.x + (k - 1) * 11 + 3 * i,
          y: NIVEL_MAR + 0.1,
          z: ciudad.z + 14 + (k % 2) * 4,
          giro: 0,
          tamano: 1.35 + this.azar() * 0.5
        }))
      )
    ].map(puesto => ({ ...puesto, giro: atan2(centro.x - puesto.x, centro.z - puesto.z) * 0.4 }));
    this.copias(mastil(), material, puestos);
    const lista = puestos.map(q => ({ ...q, fase: this.azar() * TAU }));
    return { malla: this.copias(aspasMolino(), material, puestos), lista };
  }

  /** Las grandes, que llevan peces adentro */
  private ponerBurbujas() {
    const lista = this.lugares(7, 2.6, 7).map(({ x, z }) => ({
      x,
      y: 1.6 + this.azar() * 3.4,
      z,
      radio: 1.5 + this.azar() * 0.8,
      fase: this.azar() * TAU
    }));
    const malla = this.copias(new THREE.SphereGeometry(1, 40, 28), matBurbuja('#c8f2ff', 0.1), lista, false);
    malla.renderOrder = 4;
    return { malla, lista };
  }

  /** Las que suben. Una de cada nueve es grande */
  private ponerBurbujitas() {
    const { caja } = this.zona;
    const lista = Array.from({ length: BURBUJITAS }, (_, i) => ({
      x: this.entre(caja.x0 - 12, caja.x1 + 12),
      y: this.azar() * TECHO,
      z: this.entre(caja.z0 - 12, caja.z1 + 12),
      radio: i % 9 ? 0.08 + pow(this.azar(), 2.4) * 0.42 : 0.6 + this.azar() * 0.5,
      fase: this.azar() * TAU,
      sube: 0.35 + this.azar() * 0.6
    }));
    const malla = this.copias(new THREE.SphereGeometry(1, 20, 14), matBurbuja('#e4fbff', 0.04), lista, false);
    malla.renderOrder = 5;
    return { malla, lista };
  }

  /** Una especie: dos en cada burbuja que le toca y tres en el mar */
  private ponerPeces(piezas: Pieza[], especie: number, material: THREE.Material) {
    const enBurbuja = this.burbujas.lista
      .filter((_, i) => i % 3 === especie)
      .flatMap(burbuja =>
        [0, 1].map(n => ({
          centro: { x: burbuja.x, y: (n - 0.5) * 0.5, z: burbuja.z },
          burbuja,
          radio: burbuja.radio * (0.42 + n * 0.1),
          fase: this.azar() * TAU,
          rapidez: 0.7 + this.azar() * 0.4,
          tamano: burbuja.radio * 0.42
        }))
      );
    const enElMar = this.lugares(3, 1.5, 8).map(({ x, z }) => ({
      centro: { x, y: NIVEL_MAR + 0.1, z },
      radio: 1.6 + this.azar() * 1.4,
      fase: this.azar() * TAU,
      rapidez: 0.5 + this.azar() * 0.4,
      tamano: 0.9
    }));
    const lista: Pez[] = [...enBurbuja, ...enElMar];
    const enNingunLado = lista.map(() => ({ x: 0, y: 0, z: 0 }));
    return { malla: this.copias(piezas, material, enNingunLado, false), lista };
  }

  /* ---- cada cuadro ---- */

  actualizar(t: number) {
    this.ayuda.rotation.set(0, 0, 0);
    this.moverBurbujas(t);
    this.girarAspas(t);
    this.cardumenes.forEach(({ malla, lista }) => this.nadar(malla, lista, t));
    this.mecerHojas(t);
  }

  /** Guarda dónde quedó una copia */
  private fijar(malla: THREE.InstancedMesh, i: number) {
    this.ayuda.updateMatrix();
    malla.setMatrixAt(i, this.ayuda.matrix);
  }

  private moverBurbujas(t: number) {
    const { ayuda, burbujas, burbujitas } = this;
    burbujitas.lista.forEach((b, i) => {
      const y = (b.y + t * b.sube) % TECHO;
      // nace chiquita y revienta arriba
      const lado = b.radio * min(1, y * 0.8, (TECHO - y) * 1.2);
      const tiembla = sin(t * 2.4 + b.fase) * 0.045;
      ayuda.position.set(
        b.x + sin(t * 0.5 + b.fase) * 0.5,
        NIVEL_MAR + y,
        b.z + cos(t * 0.37 + b.fase) * 0.4
      );
      ayuda.scale.set(lado * (1 + tiembla), lado * (1 - tiembla), lado * (1 + tiembla));
      this.fijar(burbujitas.malla, i);
    });
    burbujitas.malla.instanceMatrix.needsUpdate = true;
    burbujas.lista.forEach((b, i) => {
      const tiembla = sin(t * 1.3 + b.fase) * 0.025;
      ayuda.position.set(b.x, b.y + flota(b, t), b.z);
      ayuda.scale.set(b.radio * (1 + tiembla), b.radio * (1 - tiembla), b.radio * (1 + tiembla));
      this.fijar(burbujas.malla, i);
    });
    burbujas.malla.instanceMatrix.needsUpdate = true;
  }

  private girarAspas(t: number) {
    const { malla, lista } = this.aspas;
    lista.forEach(({ x, y, z, giro, tamano, fase }, i) => {
      this.ayuda.position.set(
        x + sin(giro) * EJE.sale * tamano,
        y + EJE.alto * tamano,
        z + cos(giro) * EJE.sale * tamano
      );
      this.ayuda.rotation.set(0, giro, t * 1.1 + fase, 'YXZ');
      this.ayuda.scale.setScalar(tamano);
      this.fijar(malla, i);
    });
    malla.instanceMatrix.needsUpdate = true;
  }

  /** Dan vueltas, moviendo la cola */
  private nadar(malla: THREE.InstancedMesh, lista: Pez[], t: number) {
    lista.forEach(({ centro, burbuja, radio, fase, rapidez, tamano }, i) => {
      const angulo = fase + t * rapidez;
      const y = burbuja
        ? burbuja.y + flota(burbuja, t) + centro.y
        : centro.y + sin(t * 0.9 + fase) * 0.35 - 0.2;
      this.ayuda.position.set(centro.x + cos(angulo) * radio, y, centro.z - sin(angulo) * radio);
      this.ayuda.rotation.set(0, angulo + PI / 2 + sin(t * 7 + fase) * 0.16, 0, 'YXZ');
      this.ayuda.scale.setScalar(tamano);
      this.fijar(malla, i);
    });
    malla.instanceMatrix.needsUpdate = true;
  }

  private mecerHojas(t: number) {
    const { malla, lista } = this.hojas;
    lista.forEach(({ x, z, giro, tamano }, i) => {
      this.ayuda.position.set(x, NIVEL_MAR + sin(t * 0.9 + x) * 0.06, z);
      this.ayuda.rotation.set(sin(t * 0.8 + z) * 0.03, giro, cos(t * 0.7 + x) * 0.03, 'YXZ');
      this.ayuda.scale.setScalar(tamano);
      this.fijar(malla, i);
    });
    malla.instanceMatrix.needsUpdate = true;
  }
}

/** Cuánto sube y baja una burbuja grande */
const flota = ({ fase }: Burbuja, t: number) => sin(t * 0.6 + fase) * 0.35;
