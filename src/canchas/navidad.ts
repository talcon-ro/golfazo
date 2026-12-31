/* Nochebuena: un paseo por la noche de Navidad, del pueblo nevado a la punta del árbol */

import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

const LADRILLO = '#94504c';
const MADERA = '#5d4335';
const PIZARRA = '#434a63';
const PINO = '#2b5240';
const ESTRELLA = '#6e5a34';
/** El aspecto de una caja que no se ve: la dibuja un adorno */
const INVISIBLE = -1;

/* Las curvas y las salas con bumpers siguen la idea de Chillington, la cancha fría de Putt Party. Lo demás es propio. */
export const navidad: DatosHoyo[] = [
  // el árbol tapa la copa desde el medio: hay que pasarle por al lado
  H('El pueblo nevado', 2, trazo =>
    trazo
      .losa(-2.4, 0, 2.4, 11)
      .losa(-7.5, 11, 7.5, 26, 0, [2.6, 2.6, 2.6, 2.6])
      .adorno('arbolito', 18.4, 0, 0, 0, 1.25)
      .adorno('copo', 14.4, -4.6, 0, 0, 0.9)
      .adorno('copo', 23, -4.4, 20, 0, 0.7, 1)
      .lote(
        6.4,
        -7.4,
        6,
        7,
        -0.3,
        0,
        ['jengibre', -0.4, 1, 60, 0.95],
        ['farolnevado', 2.2, -2.4],
        ['muneco', 1.9, 0.6, 60]
      )
      .lote(
        4.4,
        6,
        5,
        6,
        -0.3,
        1,
        ['pinonevado', 1, 1.2],
        ['regalitos', -1, -1.4, -30, 1, 1],
        ['farolnevado', -1.6, 1.6]
      )
      .lote(20, 10.4, 5, 7, 0.1, 0, ['jengibre', 0.2, 1, -80, 0.9, 1], ['muneco', -1.2, -2.4, -60, 1, 1])
      .pon({
        salida: [-1.2, 1.6],
        hoyos: [[4, 22.6]],
        cajas: [
          [0, 18.4, 2.6, 2.6, 1.4, 45, INVISIBLE],
          [-0.5, 8.5, 1.4, 1.4, 1, 20, 14],
          [3, 20.3, 1.36, 1.36, 2.3, 0, 17]
        ],
        bumpers: [
          [-3.8, 19.6],
          [6, 18],
          [1.2, 23.8]
        ],
        bloques: [
          [1, 6.5],
          [-4.6, 21.6],
          [4.6, 14.4]
        ]
      })
  ),
  // un trencito va y viene adelante de la copa
  H('El taller', 3, trazo =>
    trazo
      .colores(MADERA, '#4c7562', LADRILLO)
      .losa(-7, 0, 7, 27, 0, [2.4, 2.4, 2.4, 2.4])
      .lote(
        9,
        -9.8,
        4,
        9,
        -0.3,
        0,
        ['soldadito', 0.4, -3, 60, 1.1],
        ['regalitos', -0.2, 0.6, 60],
        ['soldadito', 0.4, 3.4, 60, 1.1, 1]
      )
      .lote(12, 9.8, 4, 9, -0.3, 2, ['trineo', -0.2, 1.6, -60, 1.1], ['regalitos', 0, -2.4, -50, 1, 2])
      .lote(30.4, 0, 8, 4.4, 0.2, 1, ['regalitos', -2, 0], ['arbolito', 1.6, 0, 0, 0.95, 1])
      .pon({
        muros: [
          [-2.4, 6, -2.4, 18],
          [2.4, 6, 2.4, 18]
        ],
        bumpers: [[-5.1, 18.6]],
        hoyos: [[-4.2, 24.4]],
        impulsos: [
          [-4.7, 8, 90, 2.2, 1.8],
          [4.7, 8, 90, 2.2, 1.8]
        ],
        moviles: [[0, 21.4, 2.6, 1.2, 1.2, 0, 4, 0, 5, 0, 15]],
        cajas: [
          [0, 11, 1.6, 1.6, 1.1, 20, 14],
          [-3.6, 14.6, 1.3, 1.3, 0.9, -12, 14],
          [5.6, 15, 1.4, 1.4, 1, 12, 14],
          [-5.2, 10.5, 1.4, 1.4, 1, 20, 14]
        ],
        bloques: [
          [0, 15.4],
          [4.4, 12],
          [4.6, 24]
        ]
      })
  ),
  // se cae desde el techo, como corresponde
  H('Por la chimenea', 3, trazo =>
    trazo
      .colores(MADERA, LADRILLO, '#7a5a86')
      .pintado(PIZARRA, t => t.losa(-5, 0, 5, 8, 2.4, [2, 2]))
      .losa(-8, 8, 8, 25, 0, [0, 0, 3, 3])
      .adorno('arbolito', 20.8, -5, 0, 0, 1.05, 1)
      .lote(3, -8.4, 5, 5, 2.2, 1, ['pinonevado', 0, 0], ['trineo', 0.4, 0, 90])
      .pon({
        hoyos: [[5, 21.6]],
        cajas: [
          [-5, 20.8, 1.7, 1.7, 1.2, 45, INVISIBLE],
          [4.6, 16.8, 3.4, 1.3, 1.1, 0, 1],
          [0, 23.8, 3.1, 1.14, 1.7, 180, 16],
          [-2.4, 14.4, 1.4, 1.4, 1, 20, 14],
          [2.1, 4.9, 1.36, 1.36, 2.3, 0, 17],
          [0.7, 14.7, 1.36, 1.36, 2.3, 0, 17]
        ],
        bumpers: [
          [2.2, 20.4],
          [-6, 12.6]
        ],
        bloques: [
          [0, 5],
          [-5.4, 16.6],
          [1.4, 12]
        ]
      })
  ),
  H('La pista de hielo', 3, trazo =>
    trazo
      .colores(PINO, '#7f97b8', LADRILLO)
      .losa(-2.4, 0, 2.4, 7)
      .helado(t => t.losa(-8.5, 7, 8.5, 24, 0, [4, 4, 4, 4]))
      .losa(-3.4, 24, 3.4, 30.6, 0, [0, 0, 2, 2])
      .pon({
        hoyos: [[0, 27.8]],
        aspas: [
          [-4.4, 14, 3, 2, 6, 0],
          [4.4, 17, 3, 2, -6, 0.5]
        ],
        cajas: [[0, 15.5, 1.5, 1.5, 2.4, 0, 17]],
        bumpers: [
          [-2.4, 21.4],
          [2.4, 21.4],
          [0, 25]
        ],
        bloques: [
          [0, 5],
          [-5.6, 19],
          [5.6, 12]
        ]
      })
  ),
  // cada techo sube y termina en el aire: con impulso se llega al que sigue
  H('De techo en techo', 4, trazo =>
    trazo
      .colores(PIZARRA, LADRILLO, '#7a4a44')
      .losa(-3.4, 0, 3.4, 4, 0, [1.6, 1.6])
      .cuesta(-3.4, 4, 3.4, 8, 0, 1.2)
      .losa(-4.6, 10, 4.6, 19, 0.2)
      .cuesta(-4.6, 19, 4.6, 23, 0.2, 1.4)
      .losa(-5, 25, 5, 34, 0.6, [0, 0, 2.6, 2.6])
      .lote(14, -8.4, 5, 6, 0.4, 0, ['trineo', 0, 0.4, 60, 1.1], ['pinonevado', -1.4, 2.2])
      .lote(13, 8.6, 5, 6, 0.4, 1, ['pinonevado', 1, 1.6, 0, 1.1, 1], ['muneco', -0.6, -0.6, -40, 1, 2])
      .pon({
        abiertos: [
          [-3.4, 8, 3.4, 8],
          [-4.6, 10, 4.6, 10],
          [-4.6, 23, 4.6, 23],
          [-5, 25, 5, 25]
        ],
        hoyos: [[-1.6, 31.6]],
        cajas: [
          [-2.8, 16.6, 1.5, 1.5, 1.2, 0],
          [2.8, 14.6, 1.5, 1.5, 1.2, 0],
          [-1.4, 28.8, 1.4, 1.4, 1, 20, 14]
        ],
        bumpers: [
          [1.2, 30.6],
          [-3.6, 30.4],
          [0.7, 27.9],
          [3.5, 29.7]
        ],
        bloques: [
          [0, 5.6],
          [-3, 12.6],
          [2.6, 17.6],
          [3.2, 31.4]
        ],
        enlaces: [
          [0, 7.6, 0, 12],
          [0, 22.6, 0, 27]
        ]
      })
  ),
  // el dibujo del hoyo es un árbol: tres pisos de ramas, cada uno más alto, y la copa en la estrella
  H('El árbol', 4, trazo =>
    trazo
      .colores(PINO, '#8a6242', LADRILLO)
      .pintado(MADERA, t => t.losa(-1.8, 0, 1.8, 6))
      .planta([-9, 6, 9, 6, 4.2, 12, -4.2, 12])
      .cuesta(-4.2, 12, 4.2, 13.6, 0, 0.5)
      .planta([-7.2, 13.6, 7.2, 13.6, 3, 19, -3, 19], 0.5)
      .cuesta(-3, 19, 3, 20.6, 0.5, 1)
      .planta([-5.4, 20.6, 5.4, 20.6, 1.8, 25.6, -1.8, 25.6], 1)
      .cuesta(-1.8, 25.6, 1.8, 27.2, 1, 1.5)
      .pintado(ESTRELLA, t =>
        t.planta(
          [-1.8, 27.2, 1.8, 27.2, 3.6, 29, 3.6, 31.4, 1.8, 33.2, -1.8, 33.2, -3.6, 31.4, -3.6, 29],
          1.5
        )
      )
      .lote(2.6, -5.2, 4.8, 4.6, -0.1, 0, ['regalitos', -0.6, 0.5, 20, 1.2], ['regalo', 1, -0.9, -15, 0.8, 1])
      .lote(2.6, 5.2, 4.8, 4.6, -0.1, 1, ['trencito', -0.2, -0.5, 200, 1], ['regalo', 1, 1.3, 25, 0.9, 2])
      .pon({
        hoyos: [[0, 30.6]],
        bumpers: [
          [-4.6, 8.8],
          [4.6, 8.8],
          [1.2, 10],
          [-1.9, 29.2]
        ],
        aspas: [
          [-2.7, 16, 3, 2.4, 4.6, 0],
          [2.7, 16, 3, 2.4, -4.6, 0.5]
        ],
        cajas: [[-0.9, 22.8, 1.3, 1.3, 1, 20, 14]],
        bloques: [
          [0, 12.8],
          [-5.2, 14.8],
          [3.4, 21.8]
        ]
      })
  )
];
