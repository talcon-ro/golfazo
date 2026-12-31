/* Las partes con que se arman los adornos de Navidad: moños, bastones, coronas, luces, y el reno y el trineo enteros */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, enRonda, girar, type Pieza } from '../comun/piezas';
import { aro, bloque, enFila, esfera, pieza } from './piezas';

export const NIEVE = '#e3ebf4';
export const ROJO = '#a8423f';
export const VERDE = '#3c6e4f';
export const VERDE_OSCURO = '#2f5a45';
export const DORADO = '#d8b25c';
export const CARBON = '#33303a';
export const JENGIBRE = '#9a5f35';
/** Las lamparitas de colores */
export const LUCES = ['#f3d9a0', '#cf5a52', '#6fae7c', '#6f9fc9'];
/** Papel y cinta de cada regalo */
export const PAPELES: [papel: string, cinta: string][] = [
  [ROJO, '#ecdcae'],
  [VERDE, '#d9655c'],
  ['#d9c08a', ROJO],
  ['#4d6d9c', '#e6e2d8'],
  ['#7d5a8c', DORADO]
];

/** Estrella de cinco puntas, de frente a +z */
export const estrella = (radio: number, grosor: number): THREE.BufferGeometry => {
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radio * 0.45 : radio;
    const a = (i * TAU) / 10 + Math.PI / 2;
    forma[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }

  forma.closePath();
  return new THREE.ExtrudeGeometry(forma, { depth: grosor, bevelEnabled: false }).translate(
    0,
    0,
    -grosor / 2
  );
};

/** Moño: dos orejas, el nudo y dos puntas que caen */
export const lazo = (tamano: number, color: string, y: number, z = 0): Pieza[] => [
  ...aLosLados(lado => [
    pieza(
      aro(0.2 * tamano, 0.07 * tamano, TAU, 14, 7),
      color,
      lado * 0.23 * tamano,
      y + 0.17 * tamano,
      z,
      [0, 0, lado * 0.45],
      [1.1, 0.72, 1.5]
    ),
    pieza(
      caja(0.13 * tamano, 0.36 * tamano, 0.05 * tamano),
      color,
      lado * 0.15 * tamano,
      y - 0.03 * tamano,
      z + 0.12 * tamano,
      [0.5, 0, lado * 0.5]
    )
  ]),
  pieza(esfera(0.12 * tamano, 10, 8), color, 0, y + 0.12 * tamano, z)
];

/** Caño a rayas que pasa por esos puntos, como un caramelo */
export const caramelo = (
  puntos: [x: number, y: number][],
  radio: number,
  [uno, otro]: [string, string]
): Pieza[] =>
  puntos.slice(1).flatMap(([x, y], i): Pieza[] => {
    const [x0, y0] = puntos[i];
    const largo = Math.hypot(x - x0, y - y0);
    const color = i % 2 ? otro : uno;
    return [
      pieza(cilindro(radio, radio, largo, 12), color, (x + x0) / 2, (y + y0) / 2, 0, [
        0,
        0,
        -Math.atan2(x - x0, y - y0)
      ]),
      // las bolitas tapan las juntas donde el caño dobla
      pieza(esfera(radio, 12, 8), color, x, y, 0)
    ];
  });

/** Los puntos de un bastón: sube derecho y arriba da la vuelta */
export const formaDeBaston = (alto: number, vuelta: number): [number, number][] => [
  ...Array.from({ length: 9 }, (_, i): [number, number] => [0, ((alto - vuelta) * i) / 8]),
  ...Array.from({ length: 6 }, (_, i): [number, number] => {
    const a = ((i + 1) / 6) * Math.PI * 1.08;
    return [vuelta - vuelta * Math.cos(a), alto - vuelta + vuelta * Math.sin(a)];
  })
];

/** Lamparitas alrededor de un en espiral. Van de abajo hacia arriba */
export const espiral = (
  cuantas: number,
  vueltas: number,
  [radio0, y0]: [number, number],
  [radio1, y1]: [number, number]
): Pieza[] =>
  Array.from({ length: cuantas }, (_, i) => {
    const k = i / (cuantas - 1);
    const a = k * vueltas * TAU;
    const radio = radio0 + (radio1 - radio0) * k;
    return pieza(
      esfera(0.055, 8, 6),
      LUCES[i % LUCES.length],
      Math.cos(a) * radio,
      y0 + (y1 - y0) * k,
      Math.sin(a) * radio
    );
  });

/** Bola de nieve de un muñeco, un poco aplastada */
export const bolaDeNieve = (radio: number, y: number): Pieza =>
  pieza(esfera(radio, 20, 14), NIEVE, 0, y, 0, undefined, [1, 0.94, 1]);

/** Un borde de nieve o de glasé: una hilera de bollitos aplastados */
export const festonDeNieve = (ancho: number, y: number, z: number, bollos = 6): Pieza[] =>
  enFila(bollos, ancho / bollos, (x, i) =>
    pieza(esfera(ancho / bollos / 1.5, 10, 6), NIEVE, x, y - (i % 2) * 0.03, z, undefined, [1, 0.55, 0.7])
  );

/** Media colgada del hogar */
export const media = (x: number, y: number, z: number, color: string): Pieza[] => [
  bloque(0.2, 0.34, 0.12, color, x, y, z, 0.05),
  bloque(0.3, 0.15, 0.12, color, x + 0.07, y - 0.08, z, 0.05),
  bloque(0.25, 0.1, 0.16, NIEVE, x, y + 0.3, z, 0.04)
];

/** Un reno, mirando a +x. narizRoja: el que guía a los demás */
export const reno = (narizRoja: boolean): Pieza[] => {
  const pelo = '#9a6b45';
  const claro = '#d9bd96';
  return [
    pieza(esfera(0.42, 16, 12), pelo, 0, 0.95, 0, undefined, [1.45, 0.92, 0.85]),
    pieza(esfera(0.3, 12, 10), claro, 0.1, 0.84, 0, undefined, [1.4, 0.8, 0.9]),
    pieza(cilindro(0.15, 0.2, 0.62, 10), pelo, 0.56, 1.32, 0, [0, 0, -0.45]),
    pieza(esfera(0.25, 14, 10), pelo, 0.76, 1.66, 0, undefined, [1.25, 0.95, 0.9]),
    pieza(esfera(0.15, 12, 8), claro, 1.02, 1.58, 0, undefined, [1.1, 0.85, 0.95]),
    pieza(esfera(narizRoja ? 0.085 : 0.06, 10, 8), narizRoja ? '#d9483f' : CARBON, 1.17, 1.64, 0),
    pieza(esfera(0.12, 10, 8), NIEVE, -0.62, 1.1, 0),
    bloque(0.12, 0.2, 0.62, ROJO, 0.44, 1.05, 0, 0.05, [0, 0, -0.45]),
    ...aLosLados(lado => [
      ...[-0.36, 0.34].flatMap((x, i) => [
        pieza(cilindro(0.075, 0.055, 0.66, 8), pelo, x, 0.42, lado * 0.2, [0, 0, i ? -0.08 : 0.08]),
        pieza(cilindro(0.07, 0.08, 0.14, 8), CARBON, x + (i ? 0.02 : -0.02), 0.08, lado * 0.2)
      ]),
      pieza(esfera(0.045, 8, 6), CARBON, 0.92, 1.76, lado * 0.17),
      pieza(esfera(0.09, 8, 6), pelo, 0.6, 1.8, lado * 0.27, undefined, [0.7, 0.6, 1.5]),
      // la cornamenta: una rama principal y dos puntas
      pieza(cilindro(0.028, 0.038, 0.52, 6), claro, 0.64, 2.08, lado * 0.23, [lado * 0.5, 0, 0.15]),
      pieza(cilindro(0.022, 0.03, 0.3, 6), claro, 0.76, 2.12, lado * 0.28, [lado * 0.3, 0, -0.75]),
      pieza(cilindro(0.022, 0.03, 0.26, 6), claro, 0.54, 2.3, lado * 0.36, [lado * 0.5, 0, 0.8])
    ])
  ];
};

/** El trineo, mirando a +x: el cajón, los patines y la bolsa con regalos */
export const trineo = (color = ROJO): Pieza[] => [
  bloque(2, 0.5, 1.1, color, 0, 0.42, 0, 0.14),
  bloque(0.24, 0.86, 1.14, color, -0.94, 0.62, 0, 0.1, [0, 0, 0.16]),
  bloque(0.22, 0.6, 1.1, color, 0.98, 0.56, 0, 0.1, [0, 0, -0.35]),
  bloque(2.02, 0.08, 1.16, DORADO, 0, 0.86, 0, 0.04),
  bloque(0.3, 0.09, 1.2, DORADO, -1.04, 1.44, 0, 0.04, [0, 0, 0.16]),
  bloque(0.7, 0.22, 0.94, '#6d4630', 0.34, 0.86, 0, 0.08),
  pieza(esfera(0.52, 16, 12), '#8c6a46', -0.5, 1.2, 0, undefined, [0.95, 1, 0.95]),
  pieza(cilindro(0.24, 0.14, 0.22, 12), '#8c6a46', -0.5, 1.74, 0),
  bloque(0.34, 0.34, 0.34, VERDE, -0.4, 1.72, 0.12, 0.04, [0.2, 0.5, 0.2]),
  bloque(0.28, 0.28, 0.28, DORADO, -0.62, 1.74, -0.12, 0.04, [0.2, 0.2, -0.3]),
  ...aLosLados(lado => [
    pieza(caja(2.3, 0.07, 0.09), DORADO, -0.05, 0.08, lado * 0.46),
    pieza(aro(0.3, 0.045, Math.PI / 2, 8, 6), DORADO, 1.1, 0.36, lado * 0.46, [0, 0, -Math.PI / 2]),
    ...[-0.6, 0.5].map(x => pieza(cilindro(0.04, 0.04, 0.4, 6), DORADO, x, 0.27, lado * 0.46))
  ])
];

/** Corona de ramas con bolitas y moño, de frente a +z */
export function corona(radio: number, y: number, z: number): Pieza[] {
  return [
    pieza(aro(radio, radio * 0.3, TAU, 20, 8), VERDE, 0, y, z),
    ...enRonda(7, (a, i) =>
      pieza(
        esfera(radio * 0.14, 8, 6),
        i % 2 ? DORADO : ROJO,
        Math.cos(a) * radio,
        y + Math.sin(a) * radio,
        z + radio * 0.26
      )
    ),
    ...lazo(radio * 1.5, ROJO, y - radio * 1.15, z + radio * 0.25)
  ];
}

/** Algo que mira a +x queda mirando a +z, como los demás adornos */
export function deFrente(piezas: Pieza[]): Pieza[] {
  return girar(piezas, -Math.PI / 2);
}
