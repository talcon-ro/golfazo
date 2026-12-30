/* Las piezas de la Serpentina: farol, aleta, borla, cabeza, lengua y moño */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { caja, cilindro, fundir, type Pieza } from '../comun/piezas';

const { sin, cos, PI } = Math;
type Terna = [number, number, number];
const BLANCO = '#ffffff';
const NEGRO = '#17131f';
const DORADO = '#ffc928';
const LADOS = [-1, 1];

const esfera = (radio: number, a: number, b: number) => new THREE.SphereGeometry(radio, a, b);
/** Los números de 0 a n-1 */
const hasta = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Farol de papel, con los pliegues de dos colores */
export function gFarol(color: string, otro: string) {
  const pliegues: Pieza[] = [0.7, 0.98, 1.08, 0.98, 0.7].map((radio, i) => ({
    forma: new THREE.TorusGeometry(radio * 0.82, 0.2, 8, 20),
    color: i % 2 ? otro : color,
    lugar: [(i - 2) * 0.27, 0, 0],
    giro: [0, PI / 2, 0]
  }));
  const bordes: Pieza[] = LADOS.map(lado => ({
    forma: new THREE.TorusGeometry(0.62, 0.1, 8, 20),
    color: '#3a3252',
    lugar: [lado * 0.69, 0, 0],
    giro: [0, PI / 2, 0]
  }));
  const centro: Pieza = {
    forma: cilindro(0.8, 0.8, 1.3, 16),
    color: color,
    lugar: [0, 0, 0],
    giro: [0, 0, PI / 2]
  };
  return fundir([...pliegues, centro, ...bordes], true);
}

/** Borla que cuelga de cada farol: tapita, cuenta y flecos */
export function gBorla(color: string) {
  const flecos: Pieza[] = hasta(7).map(i => {
    const angulo = (i * TAU) / 7;
    return {
      forma: cilindro(0.03, 0.045, 0.5, 5),
      color: i % 2 ? color : BLANCO,
      lugar: [cos(angulo) * 0.09, -0.63, sin(angulo) * 0.09],
      giro: [sin(angulo) * 0.16, 0, -cos(angulo) * 0.16]
    };
  });
  return fundir(
    [
      { forma: cilindro(0.16, 0.24, 0.14, 12), color: DORADO, lugar: [0, -0.08, 0] },
      { forma: esfera(0.13, 12, 9), color: BLANCO, lugar: [0, -0.24, 0] },
      { forma: cilindro(0.13, 0.1, 0.1, 10), color: DORADO, lugar: [0, -0.36, 0] },
      ...flecos
    ],
    true
  );
}

/** Aleta en abanico */
export function gAleta(color: string, otro: string) {
  return fundir(
    hasta(5).map(i => {
      const angulo = -0.7 + i * 0.35;
      return {
        forma: caja(0.3, 0.05, 1.5),
        color: i % 2 ? otro : color,
        lugar: [sin(angulo) * 0.85, 0, cos(angulo) * 0.85] as Terna,
        giro: [0, angulo, 0] as Terna
      };
    })
  );
}

/** Ojos grandes con brillo */
const ojos = (): Pieza[] =>
  LADOS.flatMap((lado): Pieza[] => [
    { forma: esfera(0.36, 16, 12), color: BLANCO, lugar: [0.42 + 0.5, 0.62, lado * 0.52] },
    { forma: esfera(0.17, 12, 10), color: NEGRO, lugar: [0.7 + 0.5, 0.68, lado * 0.56] },
    { forma: esfera(0.06, 8, 6), color: BLANCO, lugar: [0.84 + 0.5, 0.76, lado * 0.52] }
  ]);

/** Bonete a rayas, con pompón */
const bonete = (acento: string): Pieza[] => [
  ...hasta(4).map((i): Pieza => ({
    forma: cilindro(0.6 - i * 0.15, 0.6 - (i - 1) * 0.15 - (i ? 0 : 0.02), 0.36, 14),
    color: i % 2 ? BLANCO : acento,
    lugar: [-0.1 - i * 0.07, 1.25 + i * 0.35, 0],
    giro: [0, 0, 0.2]
  })),
  { forma: esfera(0.2, 12, 10), color: BLANCO, lugar: [-0.4, 2.62, 0] }
];

export const gCabeza = (color: string, otro: string, acento: string) =>
  fundir(
    [
      { forma: esfera(1.25, 24, 18), color: color, escala: [1.1, 0.95, 1] },
      {
        forma: new THREE.TorusGeometry(1.18, 0.13, 8, 28),
        color: otro,
        lugar: [-0.5, 0, 0],
        giro: [0, PI / 2, 0]
      },
      ...ojos(),
      {
        forma: new THREE.TorusGeometry(0.42, 0.08, 8, 16, PI),
        color: NEGRO,
        lugar: [1.18, -0.28, 0],
        giro: [0, PI / 2, PI]
      },
      ...bonete(acento)
    ],
    true
  );

/** Ceja, cachete, bigotes y oreja de un costado */
const costadoDeCara = (lado: number, acento: string): Pieza[] => [
  {
    forma: new THREE.CapsuleGeometry(0.075, 0.42, 4, 8),
    color: NEGRO,
    lugar: [1.02, 1.13, lado * 0.5],
    giro: [PI / 2 + lado * 0.28, 0, 0]
  },
  { forma: esfera(0.17, 12, 8), color: '#ff8fa8', lugar: [1.02, -0.02, lado * 0.82], escala: [0.5, 0.7, 1] },
  ...hasta(3).map((i): Pieza => ({
    forma: new THREE.CapsuleGeometry(0.07 - i * 0.014, 0.34, 4, 7),
    color: i % 2 ? BLANCO : acento,
    lugar: [1.05 - i * 0.26, -0.22 + i * 0.13, lado * (1.12 + i * 0.3)],
    giro: [PI / 2, 0, lado * (0.35 + i * 0.25)]
  })),
  {
    forma: new THREE.TorusGeometry(0.2, 0.085, 8, 14),
    color: acento,
    lugar: [-0.35, 0.72, lado * 0.98],
    giro: [lado * 0.5, 0, 0]
  }
];

/** Todo lo chico de la cara, y el collar de cuentas */
export function gCara(acento: string) {
  const collar = hasta(10).map((i): Pieza => ({
    forma: esfera(0.1, 8, 6),
    color: i % 2 ? DORADO : BLANCO,
    lugar: [-0.5, cos((i * TAU) / 10) * 1.27, sin((i * TAU) / 10) * 1.27]
  }));
  return fundir([...LADOS.flatMap(lado => costadoDeCara(lado, acento)), ...collar], true);
}

/** El espantasuegras: se estira a lo largo */
export const gLengua = (acento: string) =>
  fundir(
    hasta(6).map(i => ({
      forma: cilindro(0.17, 0.17, 0.17, 10),
      color: i % 2 ? BLANCO : acento,
      lugar: [i / 6 + 0.08, 0, 0] as Terna,
      giro: [0, 0, PI / 2] as Terna
    })),
    true
  );

/** El moño de la cola */
export function gMono(acento: string) {
  const mitades = LADOS.flatMap((lado): Pieza[] => [
    { forma: esfera(0.34, 12, 9), color: acento, lugar: [-0.1, lado * 0.34, 0], escala: [0.45, 1, 0.8] },
    {
      forma: caja(0.95, 0.2, 0.06),
      color: acento,
      lugar: [-0.62, lado * 0.2, 0],
      giro: [0, 0, -lado * 0.22]
    },
    {
      forma: caja(0.95, 0.06, 0.07),
      color: BLANCO,
      lugar: [-0.62, lado * 0.2, 0],
      giro: [0, 0, -lado * 0.22]
    }
  ]);
  return fundir([...mitades, { forma: esfera(0.17, 10, 8), color: BLANCO }], true);
}
