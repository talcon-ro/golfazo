/* Bahía Burbuja: el futuro como se lo imaginaba en 2006. Vidrio, agua, cielo celeste y pasto que brilla. Un mundo por
   hoyo: la hoja con rocío, el acuario, el reproductor de música, la ciudad verde, el globo de vidrio y la aurora.
   Casi todo es redondo: acá arriba están las funciones para armar pisos curvos, y abajo, los hoyos */

import { GRADO, TAU } from '../comun/numeros';
import type { DatosHoyo, Piso } from './tipos';
import { ASPECTO, hoyo as H, type Trazo } from './trazo';

type Punto = [x: number, v: number];
type Movil = NonNullable<DatosHoyo['moviles']>[number];

/** Las ruedas son de esta cantidad de gajos. El gajo 0 empieza a la derecha y se cuentan hacia adelante */
const GAJOS = 24;
const GRADOS_POR_GAJO = 360 / GAJOS;

const redondear = (n: number) => Math.round(n * 1000) / 1000;
/** Un punto de una circunferencia. angulo: en radianes, desde la derecha y hacia adelante */
const enElBorde = ([x, v]: Punto, radio: number, angulo: number): Punto => [
  redondear(x + radio * Math.cos(angulo)),
  redondear(v + radio * Math.sin(angulo))
];
/** Donde empieza un gajo */
const puntaDeGajo = (centro: Punto, radio: number, gajo: number) =>
  enElBorde(centro, radio, (gajo * TAU) / GAJOS);

/** Piso redondo y plano */
const rueda = (centro: Punto, radio: number, altura = 0, color?: string): Piso[] =>
  Array.from({ length: GAJOS }, (_, i) => ({
    p: [...centro, ...puntaDeGajo(centro, radio, i), ...puntaDeGajo(centro, radio, i + 1)],
    h: [altura, altura, altura],
    c: color
  }));
/** Lo que rodea a una rueda, entre dos radios. alturaAdentro: si es distinta de cero, queda en pendiente */
const anillo = (
  centro: Punto,
  radioAdentro: number,
  radioAfuera: number,
  alturaAdentro: number,
  color: string
): Piso[] =>
  Array.from({ length: GAJOS }, (_, i) => ({
    p: [
      ...puntaDeGajo(centro, radioAdentro, i),
      ...puntaDeGajo(centro, radioAfuera, i),
      ...puntaDeGajo(centro, radioAfuera, i + 1),
      ...puntaDeGajo(centro, radioAdentro, i + 1)
    ],
    h: [alturaAdentro, 0, 0, alturaAdentro],
    c: color
  }));
/** Une un camino recto, que termina en vFinal, con la rueda que tiene adelante: rellena entre el borde recto y el curvo.
    Llega a los gajos que van de `desde` hasta `hasta` */
const cuello = (
  centro: Punto,
  radio: number,
  vFinal: number,
  [desde, hasta]: [number, number],
  altura = 0
): Piso[] =>
  Array.from({ length: hasta - desde }, (_, i) => {
    const izquierda = puntaDeGajo(centro, radio, desde + i);
    const derecha = puntaDeGajo(centro, radio, desde + i + 1);
    return {
      p: [izquierda[0], vFinal, derecha[0], vFinal, ...derecha, ...izquierda],
      h: [altura, altura, altura, altura],
      c: undefined
    };
  });
/** Puentecito curvo sin paredes entre dos filas de puntos. Arranca a la altura cero */
function puente(trazo: Trazo, derecha: Punto[], izquierda: Punto[], alturaFinal: number) {
  const tramos = derecha.length - 1;
  for (let i = 0; i < tramos; i++) {
    const antes = redondear((alturaFinal * i) / tramos);
    const despues = redondear((alturaFinal * (i + 1)) / tramos);
    trazo.crudo({
      p: [...izquierda[i], ...derecha[i], ...derecha[i + 1], ...izquierda[i + 1]],
      h: [antes, antes, despues, despues]
    });
    for (const costado of [derecha, izquierda]) {
      trazo.datos.abiertos!.push([...costado[i], ...costado[i + 1]]);
    }
  }
}
/** Saca la pared del borde de una rueda, en tantos gajos desde ese */
function abrirRueda(trazo: Trazo, centro: Punto, radio: number, desde: number, gajos: number) {
  const punta = (gajo: number) => enElBorde(centro, radio, gajo * GRADOS_POR_GAJO * GRADO);
  for (let gajo = desde; gajo < desde + gajos; gajo++) {
    trazo.datos.abiertos!.push([...punta(gajo), ...punta(gajo + 1)]);
  }
}

export const bahia: DatosHoyo[] = [
  H('Gota de rocío', 2, trazo => {
    trazo.colores('#58cf33', '#b9f28a').losa(-1.6, 0, 1.6, 5.4);
    // la hoja: gajos cada vez más angostos, con la punta doblada
    const gajos = 18;
    /** x del medio de la hoja, v y medio ancho, a esa parte del largo */
    const corteDeLaHoja = (gajo: number): [x: number, v: number, medio: number] => {
      const parte = gajo / gajos;
      const panza = Math.pow(Math.sin(Math.PI * parte), 0.8);
      return [1.9 * parte * parte, 5.4 + 18 * parte, 1.6 * (1 - parte) + 4.7 * panza + 0.5 * parte];
    };

    for (let gajo = 0; gajo < gajos; gajo++) {
      const [x, v, medio] = corteDeLaHoja(gajo);
      const [x2, v2, medio2] = corteDeLaHoja(gajo + 1);
      trazo.crudo({
        p: [x - medio, v, x + medio, v, x2 + medio2, v2, x2 - medio2, v2].map(redondear),
        h: [0, 0, 0, 0]
      });
    }

    trazo.pon({
      salida: [0, 1.7],
      hoyos: [[0.9, 18.8]],
      bumpers: [
        [0.1, 10.6],
        [-2.7, 13],
        [3.5, 14.4],
        [-0.4, 16.6],
        [-2.3, 16.9]
      ],
      bloques: [
        [0, 7],
        [-3.4, 10.8],
        [4.2, 11.2]
      ]
    });
  }),

  H('Ciudad brisa', 3, trazo => {
    trazo
      .colores('#62cf3c', '#dff5ff', '#4fc3f0')
      .losa(-2.2, 0, 2.2, 6.4, 2.4)
      .cuesta(-2.2, 6.4, 2.2, 12, 2.4, 0.6)
      .marco(
        -2.2,
        12,
        14,
        22.6,
        [2.4, 16.2, 4, 14.6, 8, 14.6, 9.6, 16.2, 9.6, 18.4, 8, 20, 4, 20, 2.4, 18.4],
        0.6,
        [0, 2, 0, 2]
      )
      .cuesta(9.7, 22.6, 14, 26.6, 0.6, 1.8);
    trazo.crudo(...cuello([11.85, 31.4], 4.3, 26.6, [16, 20], 1.8), ...rueda([11.85, 31.4], 4.3, 1.8)).pon({
      hoyos: [[12.2, 32]],
      ventiladores: [
        [-2.6, 21.2, 0, 9, 2.2, 6],
        [14.4, 13.4, 180, 9, 2.2, 6],
        [7, 29.2, 0, 7, 2.2, 6]
      ],
      abiertos: [
        [2.4, 16.2, 4, 14.6],
        [4, 14.6, 8, 14.6],
        [8, 14.6, 9.6, 16.2],
        [9.6, 16.2, 9.6, 18.4],
        [9.6, 18.4, 8, 20],
        [8, 20, 4, 20],
        [4, 20, 2.4, 18.4],
        [2.4, 18.4, 2.4, 16.2],
        [14, 14.6, 14, 19.6],
        [16.15, 31.4, 15.574, 33.55],
        [15.574, 33.55, 14, 35.124]
      ],
      bumpers: [
        [10.4, 32.6],
        [14.6, 33]
      ],
      bloques: [
        [0, 13.6],
        [6, 13.2],
        [6, 21.4],
        [11.9, 25]
      ],
      impulsos: [
        [0, 4.6, 90, 2.2, 1.8],
        [2, 21.4, 0, 2.2, 1.8]
      ],
      muros: [[12.9, 21.3, 14, 22.4]],
      aspas: [[12, 16.6, 3, 1.4, 5, 0]]
    });
  }),

  H('Dale play', 3, trazo => {
    trazo.colores('#1d4f7c', '#e9f4fb', '#3fd0ff').losa(-6.6, 0, -2.2, 4.4).losa(-6.6, 4.4, 6.6, 15.4);
    const centro: Punto = [0, 24.4];
    const [, medio] = centro;
    /** Una barra del ecualizador: sube y baja. fase: en qué parte del recorrido arranca, de 0 a 1 */
    const barra = (x: number, periodo: number, fase: number): Movil =>
      [...[x, 9.9, 1.2, 2.6, 0.8, 0], ...[0, 2.2, periodo, fase]] as Movil;

    trazo.crudo(
      ...cuello(centro, 7, 15.4, [16, 18]),
      ...anillo(centro, 2.9, 7, 0, '#f2f8fc'),
      ...anillo(centro, 1.7, 2.9, 0.45, '#cfe3ef'),
      ...rueda(centro, 1.7, 0.45, '#f2f8fc')
    );
    trazo.pon({
      salida: [-4.4, 1.7],
      hoyos: [centro],
      moviles: [
        barra(-6.05, 3.4, 0),
        barra(-4, 2.6, 0.3),
        barra(-1.6, 4, 0.6),
        barra(0.8, 2.9, 0.15),
        barra(3.2, 3.6, 0.45),
        barra(5.6, 3.1, 0.8)
      ],
      bumpers: [
        [3.5, 27.9],
        [-3.5, 27.9],
        [-3.5, 20.9],
        [3.5, 20.9],
        [-1.4, 18.5]
      ],
      bloques: [
        [-1.3, 14.4],
        [3.4, 14.4],
        [-4.2, 25.9],
        [4.2, 22.9]
      ],
      adornos: [
        ['mando', 0, medio - 4.8, 0, 0, 1.15, 0],
        ['mando', 4.8, medio, 0, 0, 1.15, 1],
        ['mando', -4.8, medio, 0, 0, 1.15, 2],
        ['mando', 0, medio + 4.8, 0, 0, 1.15, 3]
      ]
    });
  }),

  H('El acuario', 3, trazo =>
    trazo
      .colores('#27b6dc', '#8fe6f5', '#ff8f5a')
      .losa(-2.2, 0, 2.2, 6)
      .losa(-7, 6, 7, 11.6, 0, [1.2, 1.2, 0, 0])
      .cuesta(-7, 11.6, -4.6, 15.4, 0, 1.4)
      .losa(-7, 15.4, 7, 21, 1.4, [0, 0, 1.2, 1.2])
      .pon({
        salida: [-1.2, 1.7],
        hoyos: [[6.4, 17.6]],
        abiertos: [
          [-4.6, 11.6, 7, 11.6],
          [-4.6, 11.6, -4.6, 15.4],
          [-4.6, 15.4, 7, 15.4]
        ],
        portales: [
          [4.8, 10.3, 0, -5.4, 20, 0],
          [-5.6, 8.2, 0, 1.6, 17.4, 180]
        ],
        cajas: [
          [-3.4, 8.6, 1.3, 1.3, 0.8, 20],
          [2.2, 9.6, 1.2, 1.2, 0.8, 50],
          [3.4, 17.6, 1.2, 1.2, 0.8, 30]
        ],
        moviles: [[2.9, 7.6, 2.5, 0.8, 1, 0, 1.7, 0, 3, 0, ASPECTO.pez]],
        bumpers: [
          [-0.4, 10],
          [-3.2, 17.8],
          [0.3, 4.5]
        ],
        bloques: [
          [0, 7.4],
          [-5.8, 13.4],
          [3.4, 17]
        ]
      })
  ),

  H('Dos burbujas', 4, trazo => {
    trazo.colores('#2f9be0', '#c9f2ff', '#ffb02e').losa(-2.122, 0, 2.122, 4);
    const grande: Punto = [0, 13.2];
    const chica: Punto = [0, 29];
    const enLaGrande = (grados: number) => enElBorde(grande, 8.2, grados * GRADO);
    const enLaChica = (grados: number) => enElBorde(chica, 5, grados * GRADO);
    trazo.crudo(...cuello(grande, 8.2, 4, [17, 19]), ...rueda(grande, 8.2), ...rueda(chica, 5, 0.6));
    puente(
      trazo,
      [enLaGrande(30), [8.8, 19.6], [9.6, 22.4], [9, 25.4], [7.3, 28.7], enLaChica(15)],
      [enLaGrande(45), [6.8, 20.7], [7.3, 22.6], [6.8, 24.3], [6, 26.2], enLaChica(-15)],
      0.6
    );
    abrirRueda(trazo, grande, 8.2, 5, 2);
    abrirRueda(trazo, chica, 5, 16, 4);
    trazo.pon({
      salida: [-1, 1.7],
      hoyos: [[3, 32.2]],
      aspas: [[...grande, 3, 2.9, -9, 0]],
      trampolines: [[-2.9, 18.6, -3.6, 27, 1.8]],
      bumpers: [
        [5.4, 17.4],
        [-0.6, 28],
        [-1.6, 32]
      ],
      bloques: [
        [-4.6, 9],
        [4.6, 9],
        [6.8, 14],
        [8.2, 22.4]
      ]
    });
  }),

  H(
    'Aurora',
    5,
    trazo =>
      trazo
        .colores('#123a7a', '#9ff5e0', '#b48cff')
        .ancho(4)
        .recto(5)
        .impulso(-1.6)
        .recto(3, 1)
        .curva(32, 9)
        .cornisa()
        .curva(-32, 9)
        .cornisa(false)
        .sala(11, 11)
        .muro(-3.5, -0.7, -2.1, 0.7)
        .aspa(-7, 2.8, 4, 3, 6)
        .bumper([-9.2, -3.8], [-2, -3.8])
        .bloques([-5.4, -3.8], [-1.6, 3.8])
        .mueve(-2.8, 5.5, 90)
        .ancho(3.2)
        .recto(3, -0.8)
        .impulso(-1.4)
        .cornisa()
        .recto(7.5)
        .viento(-3.6, -4, -90, 8, 2.2, 8)
        .cornisa(false)
        .recto(1)
        .disco(6.4)
        .bumper([3, -2.8], [3.2, 2.6], [6.6, -1.5], [9, -3.4], [9, 3.4])
        .bloques([6.1, -4.6], [6.1, 4.6])
        .hoyo(10.4, 0.5)
        .pon({
          abiertos: [
            [-2.764, 20.5, -2.764, 25.5],
            [31.582, 28.644, 32.201, 26.739],
            [32.201, 26.739, 32.201, 24.737],
            [32.201, 24.737, 31.582, 22.832]
          ]
        }),
    4
  )
].map((datos, i) => ({ ...datos, suelo: [0, 3, 2, 1, 4, 5][i] })); // el dibujo de cada piso, ver escena/vidrio.ts
