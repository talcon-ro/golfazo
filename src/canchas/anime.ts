/* Colina Sakura: un anime de seis episodios. Empieza camino a la escuela y termina abajo del gran cerezo */

import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

const PASTO = '#4f6f5a';
const VEREDA = '#6d6a7c';
const MADERA = '#7c5a4c';
const AGUA = '#3f7391';
const PIEDRA = '#5f6478';
const CREMA = '#e6d8c4';
const BERMELLON = '#c8705c';
/** El fondo del estanque */
const HONDO = -0.6;
const LILA = '#c3b4cf';

/* Las plantas anchas con esquinas cortadas, los bumpers al lado de la copa y los pasillos en zigzag siguen la idea de
   Mazemoor y Chillington, de Putt Party. Lo demás es propio. */
export const anime: DatosHoyo[] = [
  H('Camino a la escuela', 2, trazo =>
    trazo
      .colores(VEREDA, CREMA, '#8fa9c4')
      .losa(-2.4, 0, 2.4, 9)
      .planta([-2.4, 9, 2.4, 9, 6.6, 13.2, 6.6, 18, 1.8, 18])
      .planta([1.8, 18, 6.6, 18, 8.4, 20, 8.4, 25.4, 6.4, 27.4, 1.6, 27.4, 0, 25.4, 0, 20])
      .lote(
        5,
        -6.4,
        6,
        8,
        -0.2,
        3,
        ['cerezo', -1.4, 0.4, 0, 1.15],
        ['bici', 1.6, 1.4, 70, 1],
        ['petalos', 0, -1.4]
      )
      .lote(4.4, 7, 6, 6.4, -0.2, 3, ['expendedora', -0.6, -1, -120, 1.05, 1], ['poste', 1.6, 0.8, 30, 0.9])
      .lote(22.6, -4.6, 6, 7, 0.1, 3, ['cerezo', 0, 0.6, 40, 1.2, 1], ['petalos', -1.4, 1])
      .pon({
        cajas: [[3.1, 19.2, 1.3, 1.2, 1.2, 0, 20]],
        hoyos: [[4.4, 24.4]],
        bumpers: [
          [1.6, 21.6],
          [7, 22.4]
        ],
        bloques: [
          [0, 6.4],
          [4.2, 16.4]
        ]
      })
  ),
  // el puente es angosto y no tiene baranda: el que se cae al estanque sigue, pero por el camino largo
  H('El estanque de las carpas', 3, trazo =>
    trazo
      .colores(PASTO, CREMA, BERMELLON)
      .losa(-5.6, 0, 5.6, 6, 0, [2, 2])
      .pintado(MADERA, t =>
        t
          .cuesta(-1.1, 6, 1.1, 9.4, 0, 0.5)
          .losa(-1.1, 9.4, 1.1, 14.6, 0.5)
          .cuesta(-1.1, 14.6, 1.1, 18, 0.5, 0)
      )
      .pintado(AGUA, t =>
        t
          .cuesta(-5.6, 6, -1.1, 7.6, 0, HONDO)
          .cuesta(1.1, 6, 5.6, 7.6, 0, HONDO)
          .losa(-5.6, 7.6, -1.1, 14, HONDO)
          .losa(1.1, 7.6, 5.6, 14, HONDO)
          .cuesta(-5.6, 14, -1.1, 18, HONDO, 0)
          .cuesta(1.1, 14, 5.6, 18, HONDO, 0)
      )
      .losa(-5.6, 18, 5.6, 26, 0, [0, 0, 2.6, 2.6])
      // nadan en redondo, cada una a su ritmo, tres de cada lado del puente. En el agua no hay nada más: que se vean
      .adorno('carpa', 10.8, -3.35, 90, HONDO, 1.7)
      .adorno('carpa', 10.6, -3.35, 90, HONDO, 1.25, 1)
      .adorno('carpa', 11.2, -3.35, 90, HONDO, 0.9, 2)
      .adorno('carpa', 10.8, 3.35, 90, HONDO, 1.7, 2)
      .adorno('carpa', 10.6, 3.35, 90, HONDO, 1.3)
      .adorno('carpa', 11.2, 3.35, 90, HONDO, 0.9, 1)
      .lote(4, -9.4, 5.6, 7, 0.2, 3, ['cerezo', 0.4, 0.6, 0, 1.2, 2], ['linterna', 1.6, -2.2, 0, 1])
      .lote(
        12,
        9.4,
        5.6,
        7,
        0.2,
        3,
        ['bambu', 0.4, 1.4, 0, 1.1],
        ['linterna', -1.7, -1, 0, 1],
        ['bambu', 1, -1.4, 90, 1]
      )
      .pon({
        cajas: [[-1.4, 23.3, 1.3, 1.2, 1.2, 0, 20]],
        hoyos: [[1.8, 23]],
        bumpers: [
          [0, 21],
          [-3.2, 19.6],
          [3.2, 19.6],
          [3.6, 23.8],
          [1.4, 19.1]
        ],
        bloques: [
          [0, 4.4],
          [-3.4, 16.6],
          [3.4, 16.6]
        ]
      })
  ),
  // el tren cruza el camino: hay que tirar cuando pasó
  H('El paso a nivel', 3, trazo =>
    trazo
      .colores(PASTO, CREMA, '#8fa9c4')
      .losa(-2.6, 0, 2.6, 8)
      .pintado(VEREDA, t => t.losa(-7.4, 8, 7.4, 13.4))
      .losa(-2.6, 13.4, 2.6, 18)
      .planta([-2.6, 18, 2.6, 18, 5.6, 21, 5.6, 27, 3, 29.6, -3, 29.6, -5.6, 27, -5.6, 21])
      .lote(4, -6.2, 5.4, 5.6, -0.1, 3, ['pasoanivel', 1.2, 1.6, 20, 1.1], ['cerezo', -1, -0.4, 0, 1.05])
      .lote(17, 6.4, 5.4, 5.4, -0.1, 3, ['pasoanivel', -1.4, -1.6, 200, 1.1], ['poste', 0.6, 0.8, -30, 1])
      .pon({
        hoyos: [[0, 26]],
        moviles: [[-4.6, 10.7, 4.4, 1.7, 1.5, 0, 9.2, 0, 7, 0, 19]],
        bumpers: [
          [-2, 23.4],
          [2, 23.4],
          [-2.4, 27.4],
          [0.1, 23.8]
        ],
        bloques: [
          [0, 5.4],
          [5.8, 12],
          [0, 16]
        ]
      })
  ),
  H('La feria', 3, trazo =>
    trazo
      .colores(MADERA, CREMA, BERMELLON)
      .losa(-6, 0, 6, 27, 0, [2.6, 2.6, 2.6, 2.6])
      .lote(
        8,
        -9.6,
        5.4,
        8,
        0.3,
        1,
        ['farolitos', 1.6, 2, 90, 1.15],
        ['gatosuerte', 1, -1.4, 80, 1.2],
        ['farolitos', -1, 0, 70, 1.05, 1]
      )
      .lote(18, 9.6, 5.4, 8, 0.3, 0, ['farolitos', -1.6, 2, -90, 1.15, 1], ['koinobori', 0.6, -0.8, 20, 1])
      .pon({
        hoyos: [[3.2, 23.2]],
        cajas: [
          [-3.9, 7.6, 3.6, 1.6, 2.1, 0, 21],
          [3.9, 12, 3.6, 1.6, 2.1, 0, 21],
          [-3.9, 17, 3.6, 1.6, 2.1, 0, 21],
          [0.4, 20.4, 1.44, 1.36, 1.36, 0, 20],
          [2.1, 15, 1.3, 1.2, 1.2, 0, 20]
        ],
        aspas: [
          [2.6, 6.6, 4, 1.7, 7, 0],
          [-2.4, 12.4, 4, 1.7, -7, 0.5]
        ],
        bumpers: [
          [4.6, 21.4],
          [1.6, 24.6]
        ],
        bloques: [
          [0, 5],
          [4.4, 9.4],
          [0, 15.4]
        ]
      })
  ),
  // tres descansos, cada uno más alto. Las dos esquinas cortadas del medio son espejos: con una fuerte y derecha se llega
  H('Los arcos del santuario', 4, trazo =>
    trazo
      .colores(PIEDRA, BERMELLON, '#8fa9c4')
      .losa(-2.4, 0, 2.4, 4)
      .cuesta(-2.4, 4, 2.4, 8, 0, 0.6)
      .losa(-2.4, 8, 2.4, 12, 0.6)
      .cuesta(-2.4, 12, 2.4, 15, 0.6, 1.05)
      .planta([-2.4, 15, 5.9, 15, 9.6, 20.5, 9.6, 21, 2.2, 21, -2.4, 16.4], 1.05)
      .cuesta(4.8, 21, 9.6, 24, 1.05, 1.5)
      .planta([4.8, 24, 9.6, 24, 11.4, 26, 11.4, 31, 9, 33.4, 5.4, 33.4, 3, 31, 3, 26], 1.5)
      .adorno('torii', 34.6, 7.2, 0, 0, 1.3)
      .lote(
        8,
        -5.4,
        4,
        13,
        0.5,
        3,
        ['torii', 0, 4.4, 90, 0.9],
        ['torii', 0, 1.4, 90, 0.9],
        ['torii', 0, -1.6, 90, 0.9],
        ['cerezo', 0, -4.8, 0, 0.9, 2]
      )
      .lote(
        7.4,
        6.4,
        5,
        8,
        0.4,
        3,
        ['linterna', -1.4, 2.6, 0, 1.1],
        ['bambu', 0.8, 0.6, 0, 1.1],
        ['linterna', -1.4, -2.4, 0, 1.1]
      )
      .pon({
        hoyos: [[7.2, 30.6]],
        cajas: [[3.4, 16.1, 1.5, 1.5, 1, 45]],
        aspas: [
          [0, 9.6, 3, 1.5, 7, 0.3],
          [7.2, 27, 4, 1.9, 5, 0]
        ],
        impulsos: [[7.6, 21.6, 90, 2, 2.4]],
        bumpers: [
          [5, 29.4],
          [9.4, 29.4],
          [7.2, 32.4]
        ],
        bloques: [
          [-1.4, 6],
          [4.8, 19],
          [10, 27]
        ]
      })
  ),
  // el camino da la vuelta al árbol por los dos lados. Con banda a la derecha, y si el aspa deja, se sube de una
  H('El gran cerezo', 4, trazo =>
    trazo
      .colores(PASTO, LILA, BERMELLON)
      .losa(-4, 0, 4, 5, 0, [1.6, 1.6])
      .marco(
        -8,
        5,
        8,
        20,
        [-1.6, 8.9, 1.6, 8.9, 3.8, 11.1, 3.8, 13.9, 1.6, 16.1, -1.6, 16.1, -3.8, 13.9, -3.8, 11.1],
        0,
        [3, 3, 3, 3]
      )
      .pintado(MADERA, t => t.cuesta(-2.6, 20, 2.6, 23.4, 0, 0.7))
      .planta(
        [-2.6, 23.4, 2.6, 23.4, 4.4, 25.2, 4.4, 28.4, 2.6, 30.2, -2.6, 30.2, -4.4, 28.4, -4.4, 25.2],
        0.7
      )
      .lote(
        12.5,
        0,
        6,
        6,
        -0.1,
        3,
        ['cerezo', 0, 0, 0, 1.7],
        ['petalos', -1.6, -1.4],
        ['petalos', 1.4, 1.6, 60]
      )
      .pon({
        hoyos: [[-2.2, 27]],
        aspas: [
          [-5.8, 13, 3, 1.6, 6, 0],
          [5.8, 13, 3, 1.6, -6, 0.5]
        ],
        impulsos: [[0.8, 21.7, 90, 2.4, 2.4]],
        bumpers: [
          [-6.2, 7.4],
          [6.2, 7.4],
          [1.8, 26.4]
        ],
        bloques: [
          [0, 6.6],
          [-5.8, 16],
          [5.8, 16]
        ]
      })
  )
];
