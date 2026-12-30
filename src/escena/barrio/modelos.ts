/* Lo que se ve desde arriba en el barrio: casas, árboles, cercas y autos. Están lejos, así que llevan pocas caras */
import * as THREE from 'three';
import { alternar, enFila, pieza, techo } from '../adornos/piezas';
import { aLosLados, bola, caja, cilindro, cono, type Pieza } from '../comun/piezas';
import { LINEA } from './colores';

const VIDRIO = '#7fc0c6';
const MARCO = '#6b4a35';

/** pared, techo, puerta */
const CASAS: [string, string, string][] = [
  ['#dca681', '#8a5630', '#c9655a'],
  ['#d495bd', '#7c4c33', '#8a6fb8'],
  ['#c3a6dc', '#8d5a3a', '#e0b65a'],
  ['#e0cf98', '#a5543f', '#5f9a8c'],
  ['#8fb2d6', '#6a5a86', '#d9b04e'],
  ['#cfd8c2', '#7a5638', '#b7605a']
];
export const CUANTAS_CASAS = CASAS.length;

const en = (forma: THREE.BufferGeometry, color: string, x: number, y: number, z: number, giro = 0): Pieza =>
  pieza(forma, color, x, y, z, giro ? [0, giro, 0] : undefined);

const vidriera = (x: number, y: number, z: number, ancho: number, alto: number): Pieza[] => [
  en(caja(ancho + 0.24, alto + 0.24, 0.1), MARCO, x, y, z),
  en(caja(ancho, alto, 0.1), VIDRIO, x, y, z + 0.06),
  en(caja(0.09, alto, 0.1), MARCO, x, y, z + 0.08)
];

/** Una casa de los suburbios, con el frente hacia +z. Las pares son de dos pisos */
export function casaDeLejos(cual: number): Pieza[] {
  const [pared, tejas, puerta] = CASAS[cual];
  const dosPisos = cual % 2 === 0;
  const alto = dosPisos ? 4.6 : 2.7;
  return [
    en(caja(6.4, alto, 5), pared, -1.4, alto / 2, -0.6),
    // el techo cae hacia el frente y hacia atrás
    techo(6, 1.9, 7, tejas, -1.4, alto, -0.6, [0, Math.PI / 2, 0]),
    en(caja(0.8, 1.8, 0.8), alternar(['#b9694e', '#a9a4ae'], cual), -3.4, alto + 1.5, -1.6),
    en(caja(3.2, 2.5, 4.4), pared, 3.3, 1.25, 0),
    techo(3.9, 1.2, 5, tejas, 3.3, 2.5, 0),
    en(caja(2.4, 1.9, 0.12), '#e4d6c4', 3.3, 0.95, 2.22),
    ...[0.6, 1.1, 1.6].map(y => en(caja(2.3, 0.05, 0.1), MARCO, 3.3, y, 2.26)),
    en(caja(1.2, 2, 0.12), MARCO, -1.2, 1, 1.94),
    en(caja(0.9, 1.8, 0.12), puerta, -1.2, 0.9, 1.99),
    ...vidriera(-3.3, 1.4, 1.92, 1.4, 1.1),
    ...vidriera(0.7, 1.4, 1.92, 1.2, 1.1),
    ...(dosPisos ? aLosLados(lado => vidriera(-1.4 + lado * 1.7, 3.5, 1.92, 1.4, 1)) : []),
    ...rayitasDeTejas(alto)
  ];
}

/** Todavía más lejos alcanza con la pared y el techo */
export function casitaDelFondo(cual: number): Pieza[] {
  const [pared, tejas] = CASAS[cual];
  return [en(caja(8.6, 3, 4.6), pared, 0, 1.5, 0), techo(5.6, 1.9, 9.2, tejas, 0, 3, 0, [0, Math.PI / 2, 0])];
}
export const arbolDelFondo = (): Pieza[] => [
  pieza(bola(1.9, 0), '#5f8f45', 0, 2.3, 0),
  pieza(bola(1.3, 0), '#5f8f45', 1.3, 1.8, 0.3)
];

/** Trazos sueltos sobre el techo, del lado del frente */
const rayitasDeTejas = (alto: number): Pieza[] =>
  enFila(5, 1.25, (x, i) => {
    const baja = 0.25 + ((i * 2) % 5) * 0.14;
    return pieza(caja(0.55, 0.03, 0.05), LINEA, x - 1.4, alto + 1.9 * (1 - baja) + 0.02, -0.6 + 3 * baja, [
      Math.atan2(1.9, 3),
      0,
      0
    ]);
  });

/** Copas hechas de bollos, como nubes verdes */
const COPAS = ['#5f8f45', '#7da744', '#3f8a4a', '#8a8f3e'];
export const CUANTOS_ARBOLES = COPAS.length + 1;

export function arbolDeLejos(cual: number): Pieza[] {
  if (cual === COPAS.length) {
    return [
      pieza(cilindro(0.16, 0.2, 0.8, 5), '#7a5236', 0, 0.4, 0),
      ...[0, 1, 2].map(i => pieza(cono(1.35 - i * 0.35, 1.7, 8), '#2f7d5b', 0, 1.4 + i * 0.95, 0))
    ];
  }

  const copa = COPAS[cual];
  return [
    pieza(cilindro(0.2, 0.3, 1.7, 5), '#7a5236', 0, 0.85, 0),
    pieza(bola(1.35), copa, 0, 2.9, 0),
    pieza(bola(1.1), copa, 0.95, 2.4, 0.3),
    pieza(bola(1.1), copa, -0.95, 2.45, -0.2)
  ];
}

/** La sombra de un árbol es una mancha más oscura sobre el pasto, sin borde */
export const mancha = (): Pieza[] => [
  pieza(new THREE.CircleGeometry(1.7, 14).rotateX(-Math.PI / 2), '#2f9a63', 0.5, 0.02, 0.3)
];

export const mata = (): Pieza[] => [
  pieza(bola(0.7), '#86bb35', 0, 0.35, 0),
  pieza(bola(0.5), '#86bb35', 0.65, 0.25, 0.1),
  pieza(bola(0.52), '#86bb35', -0.65, 0.28, 0)
];

/** Un tramo de cerca de tablas, de un metro de largo por cada unidad */
export const cercaDeTablas = (largo: number): Pieza[] => [
  ...enFila(Math.round(largo / 1.2), 1.2, x => en(caja(1.08, 1.3, 0.1), '#c08d45', x, 0.65, 0)),
  en(caja(largo, 0.1, 0.16), '#a87432', 0, 0.9, 0)
];

const AUTOS = ['#c98ad0', '#d9763f', '#6f9fc9', '#d6c06a'];
export const CUANTOS_AUTOS = AUTOS.length;

export const autoDeLejos = (cual: number): Pieza[] => [
  en(caja(1.7, 0.7, 4.2), AUTOS[cual], 0, 0.7, 0),
  en(caja(1.5, 0.65, 2.1), VIDRIO, 0, 1.3, -0.2),
  en(caja(1.56, 0.12, 1.9), AUTOS[cual], 0, 1.66, -0.2),
  ...aLosLados(lado =>
    [-1.3, 1.3].map(z =>
      pieza(cilindro(0.36, 0.36, 0.2, 10), LINEA, lado * 0.82, 0.36, z, [0, 0, Math.PI / 2])
    )
  )
];
