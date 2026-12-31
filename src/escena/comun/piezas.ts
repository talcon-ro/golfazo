/* Los modelos se arman con piezas: una forma, un color y dónde va. Después se funden en una sola malla */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';

/** Tres números: x, y, z */
export type Trio = [number, number, number];
export const trio = (x: number, y: number, z: number): Trio => [x, y, z];

/** Una forma con su color y su lugar dentro del modelo */
export interface Pieza {
  forma: THREE.BufferGeometry;
  color: THREE.ColorRepresentation;
  lugar?: Trio;
  /** en radianes */
  giro?: Trio;
  escala?: Trio | number;
}

/* ---- formas ---- */

export const caja = (ancho: number, alto: number, largo: number) => new THREE.BoxGeometry(ancho, alto, largo);
export const cilindro = (radioArriba: number, radioAbajo: number, alto: number, gajos = 10) =>
  new THREE.CylinderGeometry(radioArriba, radioAbajo, alto, gajos);
export const cono = (radio: number, alto: number, gajos = 8) => new THREE.ConeGeometry(radio, alto, gajos);
/** detalle: cuántas veces se parten sus caras. Con 0 es un dado de 20 caras */
export const bola = (radio: number, detalle = 1) => new THREE.IcosahedronGeometry(radio, detalle);

/* ---- repetir ---- */

/** Una cada tanto, dando la vuelta */
export const enRonda = (cuantas: number, armar: (angulo: number, i: number) => Pieza | Pieza[]): Pieza[] =>
  Array.from({ length: cuantas }, (_, i) => armar((i * TAU) / cuantas, i)).flat();

/** Una de cada lado: lado vale -1 y 1 */
export const aLosLados = (armar: (lado: 1 | -1) => Pieza | Pieza[]): Pieza[] =>
  ([-1, 1] as const).flatMap(lado => armar(lado));

/* ---- mover ---- */

/** Las corre a todas juntas */
export const trasladar = (piezas: Pieza[], x: number, y: number, z: number): Pieza[] =>
  piezas.map(pieza => {
    const [px, py, pz] = pieza.lugar ?? [0, 0, 0];
    return { ...pieza, lugar: [px + x, py + y, pz + z] };
  });

/** Acuesta algo que estaba parado mirando a +z: queda mirando para arriba */
export const acostar = (piezas: Pieza[]): Pieza[] =>
  piezas.map(({ forma, color, lugar = [0, 0, 0], giro, escala }) => ({
    forma: forma.clone().rotateX(-Math.PI / 2),
    color,
    lugar: [lugar[0], lugar[2], -lugar[1]],
    giro: giro && [0, giro[2], 0],
    escala
  }));

/* ---- fundir ---- */

const matrizDe = ({ lugar = [0, 0, 0], giro = [0, 0, 0], escala = 1 }: Pieza) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...lugar),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)),
    typeof escala === 'number' ? new THREE.Vector3(escala, escala, escala) : new THREE.Vector3(...escala)
  );

/** Gira todo el grupo alrededor del eje vertical */
export const girar = (piezas: Pieza[], angulo: number): Pieza[] =>
  piezas.map(pieza => ({
    forma: pieza.forma.clone().applyMatrix4(matrizDe(pieza)).rotateY(angulo),
    color: pieza.color
  }));

/** Una geometría a partir de sus listas de puntos y colores, de a tres números */
export function geometriaDe(puntos: number[], colores: number[]): THREE.BufferGeometry {
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3));
  geometria.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  geometria.computeVertexNormals();
  return geometria;
}

/** Une piezas en una sola geometría con color por vértice. liso: conserva las normales redondeadas de cada pieza */
export function fundir(piezas: Pieza[], liso = false): THREE.BufferGeometry {
  const puntos: number[] = [];
  const colores: number[] = [];
  const normales: number[] = [];
  const v = new THREE.Vector3();
  for (const pieza of piezas) {
    const suelta = pieza.forma.index ? pieza.forma.toNonIndexed() : pieza.forma;
    const { position, normal } = suelta.attributes;
    const matriz = matrizDe(pieza);
    const paraNormales = new THREE.Matrix3().getNormalMatrix(matriz);
    const { r, g, b } = new THREE.Color(pieza.color);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matriz);
      puntos.push(v.x, v.y, v.z);
      colores.push(r, g, b);
      if (liso) {
        v.fromBufferAttribute(normal, i).applyMatrix3(paraNormales).normalize();
        normales.push(v.x, v.y, v.z);
      }
    }

    pieza.forma.dispose();
  }

  const fundida = geometriaDe(puntos, colores);
  if (liso) {
    fundida.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  }

  return fundida;
}
