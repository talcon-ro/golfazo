/* Las hojas de los árboles y los pastos. No son bolas: son láminas pintadas que siempre miran a la cámara, muchas por copa.
   Acá se arma su geometría; cómo se ven está en matHojas.ts */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Trio } from '../comun/piezas';

/** Los casilleros de la lámina de plantas, en orden */
const DIBUJOS = ['hoja', 'hojita', 'flor', 'petalo', 'pasto', 'pastito', 'florcitas', 'juncos'] as const;
type Dibujo = (typeof DIBUJOS)[number];
const COLUMNAS = 4;
const FILAS = 2;

/** De qué color es a la luz y a la sombra */
export type Tonos = [luz: string, sombra: string];

/** Una copa: láminas repartidas en un óvalo */
export interface Copa {
  centro: Trio;
  radio: Trio;
  cuantas: number;
  /** el alto de cada lámina */
  tamano: number;
  dibujos: Dibujo[];
  tonos: Tonos;
}
/** Un penacho parado en el suelo. lugar: el medio de su base */
export interface Penacho {
  lugar: Trio;
  ancho: number;
  alto: number;
  dibujo: Dibujo;
  tonos: Tonos;
}

const esCopa = (planta: Copa | Penacho): planta is Copa => 'centro' in planta;

/** Las listas que llegan al shader. position: el centro de la lámina, igual en sus cuatro esquinas. esquina: hacia dónde
    y cuánto se corre cada una; su tercer número es 0 si es de una copa, 1 si nace del suelo y no puede volcarse, y 2 si
    además tiene florcitas: ahí solo las flores llevan el color de la luz */
class Laminas {
  private listas = {
    position: [3, [] as number[]],
    normal: [3, [] as number[]],
    color: [3, [] as number[]],
    sombra: [3, [] as number[]],
    uv: [2, [] as number[]],
    esquina: [3, [] as number[]]
  } as const;

  poner(
    centro: THREE.Vector3,
    normal: THREE.Vector3,
    medidas: { ancho: number; alto: number; giro: number; parada: boolean },
    dibujo: Dibujo,
    [luz, sombra]: THREE.Color[]
  ) {
    const { ancho, alto, giro, parada } = medidas;
    const cual = DIBUJOS.indexOf(dibujo);
    const columna = cual % COLUMNAS;
    const fila = Math.floor(cual / COLUMNAS);
    const [c, s] = [Math.cos(giro), Math.sin(giro)];
    const tipo = +parada + +(dibujo === 'florcitas');
    const ESQUINAS = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1]
    ];
    const { listas } = this;
    for (const [x, y] of ESQUINAS) {
      const [px, py] = [(x * ancho) / 2, parada ? ((y + 1) / 2) * alto : (y * alto) / 2];
      listas.position[1].push(centro.x, centro.y, centro.z);
      listas.normal[1].push(normal.x, normal.y, normal.z);
      listas.color[1].push(luz.r, luz.g, luz.b);
      listas.sombra[1].push(sombra.r, sombra.g, sombra.b);
      listas.uv[1].push((columna + (x + 1) / 2) / COLUMNAS, 1 - (fila + (1 - y) / 2) / FILAS);
      listas.esquina[1].push(px * c - py * s, px * s + py * c, tipo);
    }
  }

  geometria(): THREE.BufferGeometry {
    const geometria = new THREE.BufferGeometry();
    for (const [nombre, [de, lista]] of Object.entries(this.listas)) {
      geometria.setAttribute(nombre, new THREE.Float32BufferAttribute(lista, de));
    }

    return geometria;
  }
}

/** Junta copas y penachos en una sola geometría */
export function geometriaDeHojas(plantas: (Copa | Penacho)[], semilla = 1): THREE.BufferGeometry {
  const tirar = azar(semilla * 131 + 17);
  const laminas = new Laminas();
  for (const planta of plantas) {
    const tonos = planta.tonos.map(color => new THREE.Color(color));
    if (esCopa(planta)) {
      ponerCopa(laminas, planta, tonos, tirar);
    } else {
      const { lugar, ancho, alto, dibujo } = planta;
      const medidas = { ancho, alto, giro: 0, parada: true };
      laminas.poner(new THREE.Vector3(...lugar), new THREE.Vector3(0, 1, 0), medidas, dibujo, tonos);
    }
  }

  return laminas.geometria();
}

/** En espiral, de arriba para abajo: así quedan parejas. Cada una se aclara o se oscurece un poco */
function ponerCopa(
  laminas: Laminas,
  { centro, radio, cuantas, tamano, dibujos }: Copa,
  [luz, sombra]: THREE.Color[],
  tirar: () => number
) {
  const medio = new THREE.Vector3(...centro);
  for (let i = 0; i < cuantas; i++) {
    const y = 1 - ((i + 0.5) / cuantas) * 1.86;
    const a = i * 2.399963 + tirar() * 0.5;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const normal = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const adentro = 0.62 + tirar() * 0.24;
    const lugar = normal
      .clone()
      .multiply(new THREE.Vector3(...radio))
      .multiplyScalar(adentro)
      .add(medio);
    const alto = tamano * (0.8 + tirar() * 0.4);
    const claridad = 0.92 + tirar() * 0.16;
    laminas.poner(
      lugar,
      normal,
      { ancho: alto, alto, giro: (tirar() - 0.5) * TAU * 0.16, parada: false },
      dibujos[i % dibujos.length],
      [luz.clone().multiplyScalar(claridad), sombra]
    );
  }
}
