/* Junta todo el pueblo en pocas mallas, cortado en cuadrados como un mapa plegado. Así la placa de video recibe unas
   pocas órdenes por cuadro, y los cuadrados que no entran en la pantalla ni se dibujan */
import * as THREE from 'three';
import { fundir, type Pieza } from '../comun/piezas';

/** Lo que mide cada cuadrado, en metros */
const LADO = 72;
const DATOS = ['position', 'normal', 'color'] as const;

/** Dónde va una copia de un modelo, contando desde el centro. giro: en radianes */
export interface Puesto {
  x: number;
  z: number;
  giro: number;
  tamano: number;
}

/** Se le anotan copias de modelos y al final arma las mallas */
export class Porciones {
  private copias: { modelo: THREE.BufferGeometry; puestos: Puesto[] }[] = [];

  /** Anota copias del mismo modelo, una por puesto */
  sumar(piezas: Pieza[], puestos: Puesto[]) {
    if (puestos.length) {
      const modelo = fundir(piezas);
      this.copias.push({ modelo: modelo.index ? modelo.toNonIndexed() : modelo, puestos });
    }
  }

  /** Arma las mallas, una por porción */
  mallas(material: THREE.Material): THREE.Mesh[] {
    const mallas: THREE.Mesh[] = [];
    const cuales = new Set(this.copias.flatMap(({ puestos }) => puestos.map(porcionDe)));
    for (const porcion of cuales) {
      mallas.push(new THREE.Mesh(this.armar(porcion), material));
    }

    this.copias.forEach(({ modelo }) => modelo.dispose());
    return mallas;
  }

  private armar(porcion: string): THREE.BufferGeometry {
    const deAca = this.copias.map(({ modelo, puestos }) => ({
      modelo,
      puestos: puestos.filter(puesto => porcionDe(puesto) === porcion)
    }));
    const puntos = deAca.reduce(
      (suma, { modelo, puestos }) => suma + modelo.attributes.position.count * puestos.length,
      0
    );
    const listas = DATOS.map(() => new Float32Array(puntos * 3));
    let desde = 0;
    for (const { modelo, puestos } of deAca) {
      const [posiciones, normales, colores] = DATOS.map(dato => modelo.attributes[dato].array);
      for (const { x, z, giro, tamano } of puestos) {
        const c = Math.cos(giro);
        const s = Math.sin(giro);
        for (let i = 0; i < posiciones.length; i += 3) {
          const j = desde + i;
          listas[0][j] = x + (posiciones[i] * c + posiciones[i + 2] * s) * tamano;
          listas[0][j + 1] = posiciones[i + 1] * tamano;
          listas[0][j + 2] = z + (posiciones[i + 2] * c - posiciones[i] * s) * tamano;
          listas[1][j] = normales[i] * c + normales[i + 2] * s;
          listas[1][j + 1] = normales[i + 1];
          listas[1][j + 2] = normales[i + 2] * c - normales[i] * s;
        }

        listas[2].set(colores, desde);
        desde += posiciones.length;
      }
    }

    const geometria = new THREE.BufferGeometry();
    DATOS.forEach((dato, i) => geometria.setAttribute(dato, new THREE.BufferAttribute(listas[i], 3)));
    return geometria;
  }
}

/** En qué cuadrado cae */
const porcionDe = ({ x, z }: Puesto) => `${Math.round(x / LADO)},${Math.round(z / LADO)}`;
